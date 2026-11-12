import {type Locator, type Page, expect, test} from '@playwright/test';

const spinnerRoute = '/en/samples/spinner';

/**
 * Returns the overlay of the sample's own spinner, which sits in the ".spinner-channel" section.
 *
 * Every spinner renders its overlay unconditionally, and the master layout adds a second, shell-wide
 * spinner, so scoping by section is what tells the two apart.
 */
function getScopedOverlay(page: Page): Locator {
	return page.locator('.spinner-channel .ob-overlay');
}

/** Returns the shell-wide overlay of the master layout's spinner, which listens to the "default" channel. */
function getShellOverlay(page: Page): Locator {
	return page.locator('ob-master-layout > ob-spinner > .ob-overlay');
}

/**
 * Returns the overlays that are currently displayed. Only the active state adds "ob-spinner-fade-in";
 * the overlay markup itself is unconditional, so counting ".ob-overlay" would always match both spinners.
 */
function getVisibleOverlays(page: Page): Locator {
	return page.locator('.ob-spinner-fade-in');
}

test.beforeEach(async ({page}) => {
	await page.goto(spinnerRoute);
	await expect(page.getByRole('heading', {name: 'Spinner'})).toBeVisible();
});

test('toggles the section-scoped spinner for the demo channel', async ({page}) => {
	const demoChannelButton = page.getByRole('button', {name: 'Demo channel'});

	await demoChannelButton.click();
	await expect(getScopedOverlay(page)).toHaveClass(/ob-spinner-fade-in/u);

	// The button lies outside the ".spinner-channel" section, which the spinner sets inert while active.
	await demoChannelButton.click();
	await expect(getScopedOverlay(page)).not.toHaveClass(/ob-spinner-fade-in/u);
});

test('shows the fixed overlay for the default channel and dismisses it after five seconds', async ({page}) => {
	const clickedAt = Date.now();

	await page.getByRole('button', {name: 'Default channel'}).click();

	await expect(getVisibleOverlays(page)).toHaveCount(1);
	await expect(getShellOverlay(page)).toHaveClass(/ob-spinner-fade-in/u);

	/*
	 * Two-sided timing check:
	 * - The poll timeout (5.5s) leaves room for the sample's 5s dismissal, while staying short enough
	 *   to fail fast when the spinner never dismisses instead of waiting for the default expect timeout.
	 * - The tight poll interval (100ms) keeps the measured elapsed time close to the true removal
	 *   moment, so the lower-bound assertion catches a premature dismissal (e.g. a timeout that fires
	 *   immediately instead of after 5s).
	 * The poll can only resolve once the overlay left the active state, so the measured elapsed time
	 * can overshoot but never undershoot the true removal time.
	 */
	await expect
		.poll(async () => getVisibleOverlays(page).count(), {
			timeout: 5_500,
			intervals: [100],
			message: 'the default channel spinner should auto-dismiss after five seconds',
		})
		.toBe(0);
	expect(Date.now() - clickedAt).toBeGreaterThanOrEqual(5_000);
});

test('shows no overlay for a non-existent channel', async ({page}) => {
	await page.getByRole('button', {name: 'Non existent channel'}).click();

	// No spinner listens to that channel, so the only way to prove nothing happens is to let the
	// activation and animation pass, then assert that no overlay became active.
	await page.waitForTimeout(500);
	await expect(getVisibleOverlays(page)).toHaveCount(0);
});

test('covers the whole viewport when the demo overlay is fixed', async ({page}) => {
	const scopedOverlay = getScopedOverlay(page);
	const {width, height} = page.viewportSize() ?? {width: 0, height: 0};

	await expect(scopedOverlay).not.toHaveClass(/ob-overlay-fixed/u);

	await page.getByRole('checkbox', {name: 'Fixed overlay'}).check();
	await page.getByRole('button', {name: 'Demo channel'}).click();

	await expect(scopedOverlay).toHaveClass(/ob-overlay-fixed/u);
	await expect(scopedOverlay).toHaveCSS('position', 'fixed');

	const box = await scopedOverlay.boundingBox();
	expect(box).not.toBeNull();
	expect(box?.width ?? 0).toBeCloseTo(width, 0);
	expect(box?.height ?? 0).toBeCloseTo(height, 0);
});

test('keeps the channel content inert while the demo spinner is active', async ({page}) => {
	const insideButton = page.getByRole('button', {name: 'Action inside the channel'});
	const channel = page.locator('.spinner-channel');

	await insideButton.click();
	await expect(page.getByText('Clicks: 1')).toBeVisible();

	await page.getByRole('button', {name: 'Demo channel'}).click();
	await expect(getScopedOverlay(page)).toHaveClass(/ob-spinner-fade-in/u);
	await expect(channel).toHaveAttribute('inert', '');

	// A raw mouse click bypasses Playwright's actionability checks, so only "inert" can stop it.
	const box = await insideButton.boundingBox();
	expect(box).not.toBeNull();
	await page.mouse.click((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) / 2);
	await expect(page.getByText('Clicks: 1')).toBeVisible();

	await page.getByRole('button', {name: 'Demo channel'}).click();
	await expect(channel).not.toHaveAttribute('inert', '');
	await insideButton.click();
	await expect(page.getByText('Clicks: 2')).toBeVisible();
});

test('keeps two channels independent when both are active', async ({page}) => {
	await page.getByRole('button', {name: 'Demo channel'}).click();
	await expect(getVisibleOverlays(page)).toHaveCount(1);

	await page.getByRole('button', {name: 'Default channel'}).click();
	await expect(getVisibleOverlays(page)).toHaveCount(2);

	// Only the default channel dismisses itself; the demo channel must stay active.
	await expect
		.poll(async () => getVisibleOverlays(page).count(), {
			timeout: 5_500,
			intervals: [100],
			message: 'only the default channel should dismiss itself',
		})
		.toBe(1);
	await expect(getScopedOverlay(page)).toHaveClass(/ob-spinner-fade-in/u);

	await page.getByRole('button', {name: 'Demo channel'}).click();
	await expect(getVisibleOverlays(page)).toHaveCount(0);
});
