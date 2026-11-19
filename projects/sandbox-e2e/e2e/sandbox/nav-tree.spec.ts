import {type Locator, type Page, expect, test} from '@playwright/test';

const deepNavTreeUrl = '/en/samples/nav-tree/tree-item-2/tree-item-2-2';

function getTreeItem(page: Page, name: string): Locator {
	return page.getByRole('treeitem', {name, exact: true});
}

async function openNavTreeDeepLink(page: Page): Promise<void> {
	await page.goto(deepNavTreeUrl);
}

async function switchToGerman(page: Page): Promise<void> {
	await page.getByRole('combobox', {name: 'English'}).click();
	await page.getByRole('option', {name: 'Deutsch'}).click();
	await expect(page).toHaveURL(/\/de\/samples\/nav-tree\/tree-item-2\/tree-item-2-2$/u);
}

test.describe('navigation tree', () => {
	test('expands the ancestors of the active item when a deep link is loaded', async ({page}) => {
		await openNavTreeDeepLink(page);

		await expect(getTreeItem(page, 'Tree item 2.2')).toBeVisible();
		await expect(getTreeItem(page, 'Tree item 2')).toHaveAttribute('aria-expanded', 'true');
	});

	test('marks only the deepest active tree item as the current page', async ({page}) => {
		await openNavTreeDeepLink(page);

		// `getByRole` has no `current` option, so combine it with an attribute filter:
		const currentItem = page.getByRole('treeitem').and(page.locator('[aria-current="page"]'));
		await expect(currentItem).toHaveCount(1);
		await expect(currentItem).toHaveAccessibleName('Tree item 2.2');
	});

	test('keeps the active branch visible after switching the language', async ({page}) => {
		await openNavTreeDeepLink(page);
		await expect(getTreeItem(page, 'Tree item 2.2')).toBeVisible();

		await switchToGerman(page);

		await expect(getTreeItem(page, 'Tree item 2.2')).toBeVisible();
		await expect(getTreeItem(page, 'Tree item 2')).toHaveAttribute('aria-expanded', 'true');
	});

	test('keeps a disabled tree item disabled after switching the language', async ({page}) => {
		await openNavTreeDeepLink(page);
		const firstItem = getTreeItem(page, 'Tree item 1');
		await expect(firstItem).toHaveAttribute('href');

		await page.getByRole('switch', {name: 'Disable Tree Item 1'}).click();
		await expect(firstItem).not.toHaveAttribute('href');

		await switchToGerman(page);

		await expect(getTreeItem(page, 'Tree item 1')).not.toHaveAttribute('href');
	});

	test('reuses the tree DOM nodes when the language changes', async ({page}) => {
		await openNavTreeDeepLink(page);
		const activeItem = getTreeItem(page, 'Tree item 2.2');
		await expect(activeItem).toBeVisible();
		await activeItem.evaluate(element => {
			element.setAttribute('data-e2e-node', 'kept');
		});

		await switchToGerman(page);

		await expect(getTreeItem(page, 'Tree item 2.2')).toHaveAttribute('data-e2e-node', 'kept');
	});

	// Real-world pattern: BFS-IOP-UI (BFS_D4G, BFS_SIS, BFS-IOP-UI_OLD) expands a parent after an asynchronous level
	// load with `parent.collapsed = false` and collapses the other top-level nodes with
	// `nodes.filter(x => x.id !== found.id && !x.collapsed).forEach(x => (x.collapsed = true))` in
	// `src/app/datasets/content/content-data/content-data.component.ts`. EN5EMS/ems-frontend writes
	// `item.collapsed = false` in `_expandActivePath` (`side-navigation.component.ts`).
	test('expands a branch when the consumer writes collapsed on the model', async ({page}) => {
		await page.goto('/en/samples/nav-tree');
		await expect(getTreeItem(page, 'Tree item 2.1')).toBeHidden();

		await page.getByRole('button', {name: 'Expand Tree item 2 (model)'}).click();
		await expect(getTreeItem(page, 'Tree item 2.1')).toBeVisible();

		await page.getByRole('button', {name: 'Collapse Tree item 2 (model)'}).click();
		await expect(getTreeItem(page, 'Tree item 2.1')).toBeHidden();
	});

	// No external consumer uses this API yet: it is the supported replacement for the model writes above and for
	// consumers that only know an item id, exposed through the `obNavTree` template ref and `ObNavTreeComponent`.
	test('expands a branch through the setCollapsed API', async ({page}) => {
		await page.goto('/en/samples/nav-tree');
		await expect(getTreeItem(page, 'Tree item 2.1')).toBeHidden();

		await page.getByRole('button', {name: 'Expand Tree item 2 (API)'}).click();

		await expect(getTreeItem(page, 'Tree item 2.1')).toBeVisible();
	});

	// Real-world pattern: BFS-IOP-UI loads hierarchy levels lazily and attaches them after the tree was rendered
	// (`parent.items = nodes; parent.collapsed = false` in `loadDescendants`, `content-data.component.ts`).
	test('reveals children assigned to a branch after it was rendered', async ({page}) => {
		await page.goto('/en/samples/nav-tree');
		await expect(getTreeItem(page, 'Tree item 1')).toBeVisible();

		await page.getByRole('button', {name: 'Load children for Tree item 1'}).click();

		await expect(getTreeItem(page, 'Tree item 1.1')).toBeVisible();
	});

	// Real-world pattern: the BFS_SIS shared `TreeNavigationService` (`lib-shared-ui/.../tree-navigation.service.ts`)
	// builds items with `path`, `label`, `items`, `collapsed` and `parent` but no `id`. SIS-Portal, SIS-SMS-UI,
	// SIS-DPS-UI and SIS-KMS-UI use it, and the multiannual-program pages render those models with `<ob-nav-tree>`.
	test('renders and expands items without an id', async ({page}) => {
		await page.goto('/en/samples/nav-tree');

		await page.getByRole('switch', {name: 'Items without ids'}).click();
		await expect(getTreeItem(page, 'Id-less branch')).toBeVisible();

		await page.getByRole('button', {name: 'Expand first branch (model)'}).click();

		await expect(getTreeItem(page, 'Id-less leaf')).toBeVisible();
	});
});
