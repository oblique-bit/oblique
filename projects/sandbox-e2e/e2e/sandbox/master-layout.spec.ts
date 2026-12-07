import {type Locator, type Page, expect, test} from '@playwright/test';

const masterLayoutRoute = '/en/samples/master-layout';

async function toggleHasDefaultLayout(page: Page): Promise<void> {
	await page.getByRole('switch', {name: 'has default layout'}).click();
}
async function toggleHasMainNav(page: Page): Promise<void> {
	await page.getByRole('switch', {name: 'has main navigation'}).click();
}
async function toggleHasOffCanvas(page: Page): Promise<void> {
	await page.getByRole('switch', {name: 'has off-canvas'}).click();
}
async function toggleHeaderIsSticky(page: Page): Promise<void> {
	await page.locator('[data-test="header-is-sticky"]').getByRole('switch', {name: 'is sticky'}).click();
}
async function toggleFooterIsSticky(page: Page): Promise<void> {
	await page.locator('[data-test="footer-is-sticky"]').getByRole('switch', {name: 'is sticky'}).click();
}
async function toggleHasCover(page: Page): Promise<void> {
	await page.getByRole('switch', {name: 'has cover'}).click();
}
async function toggleHeaderIsSmall(page: Page): Promise<void> {
	await page.locator('[data-test="header-is-small"]').getByRole('switch', {name: 'is small'}).click();
}
async function toggleHeaderIsCustom(page: Page): Promise<void> {
	await page.locator('[data-test="header-is-custom"]').getByRole('switch', {name: 'is custom'}).click();
}
async function toggleHeaderHasCustomContent(page: Page): Promise<void> {
	await page
		.locator('[data-test="sample-has-custom-header"]')
		.getByRole('switch', {name: 'has custom header content'})
		.click();
}
async function toggleHeaderHasCustomLogo(page: Page): Promise<void> {
	await page
		.locator('[data-test="sample-has-custom-header-logo"]')
		.getByRole('switch', {name: 'has custom header logo'})
		.click();
}
async function toggleFooterIsCustom(page: Page): Promise<void> {
	await page.locator('[data-test="footer-is-custom"]').getByRole('switch', {name: 'is custom'}).click();
}

async function toggleHasMaxWidth(page: Page): Promise<void> {
	await page.getByRole('switch', {name: 'has max width'}).click();
}
function getHeader(page: Page): Locator {
	return page.locator('ob-master-layout-header');
}
function getMasterLayout(page: Page): Locator {
	return page.locator('ob-master-layout');
}
function getFooter(page: Page): Locator {
	return page.locator('ob-master-layout-footer');
}
function getViewportElement(page: Page): Locator {
	return page.locator('.ob-viewport');
}
function getMainElement(page: Page): Locator {
	return page.locator('main');
}

test.beforeEach(async ({page}) => {
	await page.goto(masterLayoutRoute);
	await expect(page.getByRole('heading', {name: 'Master Layout'})).toBeVisible();
	// turn off all options for testing that are active at the beginning
	await toggleHasDefaultLayout(page);
	await toggleHasMainNav(page);
	await toggleHasOffCanvas(page);
	await toggleHeaderIsSticky(page);
});

test('shows the cover layout when enabled', async ({page}) => {
	await toggleHasCover(page);
	await expect(page.locator('.ob-cover-layout')).toBeVisible();
	await toggleHasCover(page);
});

test('default layout applies the layout class when enabled', async ({page}) => {
	const masterLayout = getMasterLayout(page);
	await expect(masterLayout).not.toContainClass('ob-has-layout');
	await toggleHasDefaultLayout(page);
	await expect(masterLayout).toContainClass('ob-has-layout');
	await toggleHasDefaultLayout(page);
	await expect(masterLayout).not.toContainClass('ob-has-layout');
});

test('limits the main content width when max width is enabled', async ({page}) => {
	await page.setViewportSize({width: 1600, height: 600});
	const mainWidth = async (): Promise<number> => (await getMainElement(page).boundingBox())?.width ?? 0;
	const fullWidth = await mainWidth();
	expect(fullWidth, 'main content has a width').toBeGreaterThan(0);
	await toggleHasMaxWidth(page);
	await expect(getMasterLayout(page)).toContainClass('ob-has-max-width');
	await expect.poll(mainWidth).toBeLessThan(fullWidth);
	await expect(getMainElement(page)).toBeVisible();
	await toggleHasMaxWidth(page);
});

test('adds off canvas', async ({page}) => {
	await toggleHasOffCanvas(page);
	await page.locator('[data-test="off-canvas-toggle"]').click();
	await expect(page.locator('[data-test="off-canvas-title"]')).toBeInViewport();
	await page.locator('.ob-off-canvas-sidebar .ob-off-canvas-toggle').click();
	await toggleHasCover(page);
	await expect(page.locator('.ob-off-canvas-sidebar')).not.toBeInViewport();
});

test.describe('makes header or footer sticky when enabled', () => {
	let footerElement: Locator;
	let headerElement: Locator;
	let viewportElement: Locator;
	let toggleAtTheBottom: Locator;

	test.beforeEach(async ({page}) => {
		await page.setViewportSize({width: 1000, height: 600});
		footerElement = getFooter(page);
		headerElement = getHeader(page);
		viewportElement = getViewportElement(page);
		toggleAtTheBottom = page.getByRole('switch', {name: 'has profile links'});
	});

	test('header sticky true & footer sticky false keeps header in viewport', async ({page}) => {
		await toggleHeaderIsSticky(page);
		await expect(headerElement).toBeInViewport();
		await expect(footerElement).not.toBeInViewport();
		await expect(viewportElement).toHaveClass('ob-viewport');
		await toggleAtTheBottom.scrollIntoViewIfNeeded();
		await expect(headerElement).toBeInViewport();
		await expect(footerElement).toBeInViewport();
		await toggleHeaderIsSticky(page);
	});

	test('header sticky true & footer sticky true keeps both in viewport', async ({page}) => {
		await toggleHeaderIsSticky(page);
		await toggleFooterIsSticky(page);
		await expect(viewportElement).toHaveClass('ob-viewport ob-fixed-layout');
		await expect(headerElement).toBeInViewport();
		await expect(footerElement).toBeInViewport();
		await toggleHeaderIsSticky(page);
		await toggleFooterIsSticky(page);
	});

	test('main element uses full available height when header sticky true & footer sticky true', async ({page}) => {
		await page.setViewportSize({width: 1000, height: 800});
		await toggleHeaderIsSticky(page);
		await toggleFooterIsSticky(page);
		// Testing the height on home because it doesn't have enough content causing the scrollbar to appear
		await page.goto('/en/home');
		const mainElement = page.locator('main');
		await expect(mainElement).toBeInViewport();
		const mainElementHeight = (await mainElement.boundingBox()).height;
		const footerHeight = (await footerElement.boundingBox()).height;
		const headerHeight = (await headerElement.boundingBox()).height;
		// If the main element uses the full height then it's height + footer & header height should equal the page's height
		expect(mainElementHeight + footerHeight + headerHeight).toEqual(800);
		await page.goto(masterLayoutRoute);
		await toggleHeaderIsSticky(page);
		await toggleFooterIsSticky(page);
		await page.setViewportSize({width: 1000, height: 600});
	});

	test('header sticky false & footer sticky true keeps footer in viewport', async ({page}) => {
		await toggleFooterIsSticky(page);
		await expect(viewportElement).not.toContainClass('ob-continuous-layout');
		await expect(viewportElement).not.toContainClass('ob-fixed-layout');
		await expect(headerElement).toBeInViewport();
		await expect(footerElement).toBeInViewport();
		await toggleAtTheBottom.scrollIntoViewIfNeeded();
		await expect(headerElement).not.toBeInViewport();
		await expect(footerElement).toBeInViewport();
		await toggleFooterIsSticky(page);
	});

	test('header sticky false & footer sticky false uses continuous layout', async () => {
		await expect(viewportElement).toContainClass('ob-continuous-layout');
		await expect(headerElement).toBeInViewport();
		await expect(footerElement).not.toBeInViewport();
		await footerElement.scrollIntoViewIfNeeded();
		await expect(headerElement).not.toBeInViewport();
		await expect(footerElement).toBeInViewport();
	});
});

test.describe('header options change header behavior and content', () => {
	test('header is small option adds ob-master-layout-header-small', async ({page}) => {
		const headerElement = getHeader(page);
		await toggleHeaderIsSmall(page);
		await expect(headerElement).toBeInViewport();
		await expect(headerElement).toContainClass('ob-master-layout-header-small');
		await toggleHeaderIsSmall(page);
	});

	test('header is custom removes header content provided by oblique', async ({page}) => {
		const brandLink = getHeader(page).locator('.ob-master-layout-brand-link');
		await toggleHeaderIsCustom(page);
		await expect(brandLink).not.toBeAttached();
		await toggleHeaderIsCustom(page);
	});

	test('header has custom header removes header content provided by oblique and renders custom content', async ({
		page,
	}) => {
		const brandLink = getHeader(page).locator('.ob-master-layout-brand-link');
		const customContent = page.locator('[data-test="custom-header-content"]');
		await toggleHeaderIsCustom(page);
		await toggleHeaderHasCustomContent(page);
		await expect(brandLink).not.toBeAttached();
		await expect(customContent).toBeVisible();
		await toggleHeaderIsCustom(page);
		await toggleHeaderHasCustomContent(page);
	});

	test('header has custom logo renders a custom logo not provided by oblique', async ({page}) => {
		const customLogo = page.locator('[data-test="custom-header-logo"]');
		await toggleHeaderHasCustomLogo(page);
		await expect(customLogo).toBeVisible();
		await toggleHeaderHasCustomLogo(page);
	});

	test('header brand link contains custom home page route', async ({page}) => {
		await page
			.locator('[data-test="layout-home-route"]')
			.getByRole('textbox', {name: 'home page route'})
			.fill('/home2');
		expect(await page.locator('.ob-master-layout-brand-link').getAttribute('href')).toContain('home2');
	});
});

test.describe('footer contains links, version and info', () => {
	test('is custom removes footer provided by oblique and renders custom content', async ({page}) => {
		const customFooterElement = page.locator('[data-test="custom-footer-content"]');
		await toggleFooterIsCustom(page);
		await expect(customFooterElement).toBeVisible();
		await toggleFooterIsCustom(page);
	});

	test('has the three footer links', async ({page}) => {
		const footer = getFooter(page);
		await expect(footer.locator('.ob-footer-item-links a')).toHaveCount(3);
		await expect(footer.getByRole('link', {name: 'Google'})).toBeVisible();
		await expect(footer.getByRole('link', {name: 'Blick'})).toBeVisible();
		await expect(footer.getByRole('link', {name: 'Accessibility'})).toHaveAttribute('href', /accessibility-statement/u);
	});

	test('has version showing the current application version', async ({page}) => {
		await expect(getFooter(page).locator('.ob-footer-version')).toHaveText(/^\d+\.\d+\.\d+/u);
	});

	test('has the copyright', async ({page}) => {
		await expect(getFooter(page).locator('.ob-footer-item-info')).toContainText(/© \d{4}/u);
	});
});

test('scrolls back to the top when clicking back to top', async ({page}) => {
	await page.setViewportSize({width: 1000, height: 600});
	const masterLayoutSampleTitle = page.getByRole('heading', {name: 'Master Layout'});
	const toggleAtTheBottom = page.getByRole('switch', {name: 'has profile links'});
	const backToTopButton = page.getByRole('button', {name: 'Back to top'});
	await expect(masterLayoutSampleTitle).toBeInViewport();
	await toggleAtTheBottom.scrollIntoViewIfNeeded();
	await expect(masterLayoutSampleTitle).not.toBeInViewport();
	await expect(backToTopButton).toBeInViewport();
	await backToTopButton.click();
	await expect(masterLayoutSampleTitle).toBeInViewport();
});

test.describe('has skip links leading to content and navigation', () => {
	test.beforeEach(async ({page}) => {
		await toggleHasMainNav(page);
	});

	test.afterEach(async ({page}) => {
		await toggleHasMainNav(page);
	});

	test('first link focuses main content', async ({page}) => {
		await page.getByRole('link', {name: 'Skip to main content [0]'}).press('Enter');
		await expect(page.locator('#content')).toBeFocused();
	});

	test('second link focuses the main navigation', async ({page}) => {
		await page.getByRole('link', {name: 'Skip to navigation [1]'}).press('Enter');
		await expect(page.locator('#navigation')).toBeFocused();
	});

	test('first link focuses main content again when the URL already contains the fragment', async ({page}) => {
		const skipLink = page.getByRole('link', {name: 'Skip to main content [0]'});
		await skipLink.press('Enter');
		await expect(page.locator('#content')).toBeFocused();

		// pressing the link focuses it again, so the second activation has to move the focus back to the target
		await skipLink.press('Enter');
		await expect(page.locator('#content')).toBeFocused();
	});
});

test.describe('breakpoints determine when layout collapses', () => {
	test.beforeEach(async ({page}) => {
		await page.setViewportSize({width: 1600, height: 600});
		await page.getByRole('combobox', {name: 'Collapse breakpoint'}).click();
	});

	test('xs breakpoint always collapses layout', async ({page}) => {
		await page.getByRole('option', {name: 'xs'}).click();
		await page.setViewportSize({width: 300, height: 600});
		await expect(getMasterLayout(page)).not.toContainClass('ob-layout-collapsed');
	});

	test('sm breakpoint collapses layout when width is smaller than 600px', async ({page}) => {
		await page.getByRole('option', {name: 'sm'}).click();
		const masterLayout = getMasterLayout(page);
		await expect(masterLayout).not.toContainClass('ob-layout-collapsed');
		await page.setViewportSize({width: 599, height: 600});
		await expect(masterLayout).toContainClass('ob-layout-collapsed');
	});

	test('md breakpoint collapses layout when width is smaller than 905px', async ({page}) => {
		await page.getByRole('option', {name: 'md'}).click();
		const masterLayout = getMasterLayout(page);
		await expect(masterLayout).not.toContainClass('ob-layout-collapsed');
		await page.setViewportSize({width: 904, height: 600});
		await expect(masterLayout).toContainClass('ob-layout-collapsed');
	});

	test('lg breakpoint collapses layout when width is smaller than 1240px', async ({page}) => {
		await page.getByRole('option', {name: 'lg'}).click();
		const masterLayout = getMasterLayout(page);
		await expect(masterLayout).not.toContainClass('ob-layout-collapsed');
		await page.setViewportSize({width: 1239, height: 600});
		await expect(masterLayout).toContainClass('ob-layout-collapsed');
	});

	test('xl breakpoint collapses layout when width is smaller than 1440px', async ({page}) => {
		await page.getByRole('option', {name: 'xl'}).click();
		const masterLayout = getMasterLayout(page);
		await expect(masterLayout).not.toContainClass('ob-layout-collapsed');
		await page.setViewportSize({width: 1439, height: 600});
		await expect(masterLayout).toContainClass('ob-layout-collapsed');
	});
});
