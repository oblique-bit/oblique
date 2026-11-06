import {type Locator, type Page, expect, test} from '@playwright/test';

const columnLayoutRoute = '/en/samples/column-layout-full-height';

/** The side options offered by both column radio groups. */
type ColumnOption = 'Opened' | 'Closed' | 'None';

/** The sides of the sample, in DOM order, used to parameterize the left/right test pairs. */
const sides: string[] = ['left', 'right'];
/** The programmatic toggle cases: side plus its toggle API name. */
const toggleCases = [
	{side: 'left', method: 'toggleLeft()'},
	{side: 'right', method: 'toggleRight()'},
];

/**
 * Returns the given column panel rendered by the column layout.
 *
 * A collapsed column carries `aria-hidden="true"` and a removed column leaves the
 * DOM entirely. Both are excluded from the accessibility tree, so this role query finds nothing while the column is not shown.
 * @param page The Page instance of the test
 * @param side The column side to address
 */
function getColumn(page: Page, side: string): Locator {
	return page.getByRole('complementary', {name: side === 'left' ? 'Left column' : 'Right column'});
}

/**
 * Returns the master layout's skip link to the main content, the first focusable element on the page.
 * @param page The Page instance of the test
 * */
function getSkipToContentLink(page: Page): Locator {
	return page.getByRole('link', {name: 'Skip to main content [0]'});
}

/**
 * Returns the column state radio group of the given side.
 *
 * Both groups carry the same accessible name, so the side comes from the
 * fieldset legend that groups them.
 * @param page The Page instance of the test
 * @param side The column side to address
 */
function getRadioGroup(page: Page, side: string): Locator {
	return page
		.getByRole('group', {name: side === 'left' ? 'Left column controls' : 'Right column controls'})
		.getByRole('radiogroup', {name: 'State:'});
}

/**
 * Selects the given option in the column radio group of the given side.
 * @param page The Page instance of the test
 * @param side The radio group to address
 * @param option The option to select
 */
async function selectOption(page: Page, side: string, option: ColumnOption): Promise<void> {
	await getRadioGroup(page, side).getByRole('radio', {name: option}).check();
}

/**
 * Tabs until the given element receives focus.
 * @param page The Page instance of the test
 * @param target The element to reach with Tab presses
 */
async function tabTo(page: Page, target: Locator): Promise<void> {
	await expect(async () => {
		await page.keyboard.press('Tab');
		// A short timeout keeps the retry pressing the next Tab promptly; the default
		// expect timeout would block the press-check rhythm until the outer timeout.
		await expect(target).toBeFocused({timeout: 50});
	}).toPass({timeout: 10_000, intervals: [50]});
}

/**
 * Moves the focus into the main content through the skip link.
 * @param page The Page instance of the test
 */
async function skipToMainContent(page: Page): Promise<void> {
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('main')).toBeFocused();
}

test.beforeEach(async ({page}) => {
	await page.goto(columnLayoutRoute);
	await expect(page.getByRole('heading', {name: 'Column Layout', exact: true})).toBeVisible();
});

test.describe('column state', () => {
	test('shows both columns with the default Opened state', async ({page}) => {
		await expect(getColumn(page, 'left')).toBeVisible();
		await expect(getColumn(page, 'right')).toBeVisible();
	});

	toggleCases.forEach(({side, method}) => {
		test(`removes the ${side} column when None is selected and restores it with Opened`, async ({page}) => {
			const toggleButton = page.getByRole('button', {name: `Toggle with ${method}`});

			await selectOption(page, side, 'None');
			await expect(getColumn(page, side)).toHaveCount(0);
			// The sample hides its own toggle button while the column is removed (state NONE).
			await expect(toggleButton).toHaveCount(0);

			await selectOption(page, side, 'Opened');
			await expect(getColumn(page, side)).toBeVisible();
			await expect(toggleButton).toBeVisible();
		});
	});
});

test.describe('toggle buttons', () => {
	toggleCases.forEach(({side, method}) => {
		test(`closes and reopens the ${side} column with ${method}`, async ({page}) => {
			const toggleButton = page.getByRole('button', {name: `Toggle with ${method}`});

			await toggleButton.click();
			await expect(getColumn(page, side)).toHaveCount(0);

			await toggleButton.click();
			await expect(getColumn(page, side)).toBeVisible();
		});

		test(`opens a closed ${side} column with ${method}`, async ({page}) => {
			//The column state options only apply when the column panel is created, so route
			// through None first: selecting Closed directly while the panel already exists leaves the panel state untouched
			const toggleButton = page.getByRole('button', {name: `Toggle with ${method}`});

			await selectOption(page, side, 'None');
			await selectOption(page, side, 'Closed');

			// A closed column is collapsed and hidden from the accessibility tree, while the
			// sample's toggle button stays reachable
			await expect(getColumn(page, side)).toHaveCount(0);
			await expect(toggleButton).toBeVisible();

			await toggleButton.click();
			await expect(getColumn(page, side)).toBeVisible();
		});
	});
});

test.describe('built-in toggle', () => {
	sides.forEach(side => {
		test(`closes and reopens the ${side} column with the built-in toggle`, async ({page}) => {
			//The built-in chevron button is the primary way
			const builtInToggle = page.getByRole('button', {name: `Toggle ${side} column`});

			// The expanded state is part of the oblique's a11y contract.
			await expect(builtInToggle).toHaveAttribute('aria-expanded', 'true');

			await builtInToggle.click();
			await expect(getColumn(page, side)).toHaveCount(0);
			const collapsedToggle = page.getByRole('button', {name: `Toggle ${side} column`, includeHidden: true});
			await expect(collapsedToggle).toBeVisible();
			await collapsedToggle.click();

			// After reopening, the column is exposed again, including its toggle.
			await expect(getColumn(page, side)).toBeVisible();
			await expect(builtInToggle).toHaveAttribute('aria-expanded', 'true');
		});
	});
});

test.describe('slide toggles', () => {
	test('doubles the column width when wider columns is enabled', async ({page}) => {
		const column = getColumn(page, 'left');
		const widthBefore = (await column.boundingBox())?.width ?? 0;

		await page.getByRole('switch', {name: 'Wider columns'}).click();

		const widthAfter = (await column.boundingBox())?.width ?? 0;
		expect(widthAfter).toBeGreaterThan(widthBefore);
		// Allow a small tolerance for rounding and box model differences.
		expect(Math.abs(widthAfter - widthBefore * 2)).toBeLessThan(2);
	});

	test('adds the no-layout class when the layout is removed', async ({page}) => {
		const columnLayout = page.locator('ob-column-layout');
		await page.getByRole('switch', {name: 'Remove layout'}).click();
		await expect(columnLayout).toHaveClass(/ob-no-layout/u);

		await page.getByRole('switch', {name: 'Remove layout'}).click();
		await expect(columnLayout).not.toHaveClass(/ob-no-layout/u);
	});
});

test.describe('keyboard navigation', () => {
	test('moves the focus to the main content through the skip link', async ({page}) => {
		// The access-keys nav holds the first focusable elements of the page.
		await page.keyboard.press('Tab');
		await expect(getSkipToContentLink(page)).toBeFocused();

		// Activating the skip link navigates to the #content fragment; the master
		// layout focuses the fragment target after the navigation.
		await page.keyboard.press('Enter');
		await expect(page.getByRole('main')).toBeFocused();
	});

	sides.forEach(side => {
		test(`navigates the ${side} column options with the arrow keys in both directions`, async ({page}) => {
			const radioGroup = getRadioGroup(page, side);
			await skipToMainContent(page);
			await tabTo(page, radioGroup.getByRole('radio', {name: 'Opened'}));

			// ArrowRight walks Opened -> None, skips disabled Closed.
			await page.keyboard.press('ArrowRight');
			await expect(radioGroup.getByRole('radio', {name: 'None'})).toBeChecked();

			// ArrowLeft walks None -> Closed.
			await page.keyboard.press('ArrowLeft');
			await expect(radioGroup.getByRole('radio', {name: 'Closed'})).toBeChecked();

			// ArrowLeft walks Opened -> None.
			await page.keyboard.press('ArrowLeft');
			await expect(radioGroup.getByRole('radio', {name: 'None'})).toBeChecked();

			// ArrowRight walks None -> Opened.
			await page.keyboard.press('ArrowRight');
			await expect(radioGroup.getByRole('radio', {name: 'Opened'})).toBeChecked();
		});
	});

	test('removes the column when the arrow keys reach None', async ({page}) => {
		const leftRadioGroup = getRadioGroup(page, 'left');
		await skipToMainContent(page);
		await tabTo(page, leftRadioGroup.getByRole('radio', {name: 'Opened'}));

		// Two ArrowRight presses walk through all enabled states: Opened, None.
		await page.keyboard.press('ArrowRight');
		await expect(leftRadioGroup.getByRole('radio', {name: 'None'})).toBeChecked();
		await expect(getColumn(page, 'left')).toHaveCount(0);
	});
});
