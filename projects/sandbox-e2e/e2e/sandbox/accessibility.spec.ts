/*eslint-disable no-await-in-loop*/

import {type Page, expect, test} from '@playwright/test';
// eslint-disable-next-line @typescript-eslint/naming-convention
import AxeBuilder from '@axe-core/playwright';

async function findAllUrls(page: Page): Promise<Set<string>> {
	const allUrls = new Set<string>();

	const origin = new URL(page.url()).origin;

	const navSections = ['Samples', 'Styles', 'Material', 'Starterkit pages'];

	for (const button of navSections) {
		const clickButton = page.getByRole('button', {
			name: button,
			exact: true,
		});
		if ((await clickButton.getAttribute('aria-expanded')) !== 'true') {
			await clickButton.click();
		}

		await expect(clickButton).toHaveAttribute('aria-expanded', 'true');

		const menu = page.getByRole('list', {name: 'Main navigation menu'});

		const sampleLinks = await menu.getByRole('link').evaluateAll((anchors: {readonly href: string}[]) =>
			anchors.map(anchor => ({
				href: anchor.href,
			}))
		);
		for (const link of sampleLinks) {
			const url = new URL(link.href);

			if (url.origin === origin) {
				url.hash = '';
				allUrls.add(url.href);
			}
		}
	}
	allUrls.add(new URL('/en/home', origin).href);
	allUrls.add(new URL('/en/accessibility-statement', origin).href);
	return allUrls;
}
test.describe(`Accessibility check for all pages`, () => {
	test('reports no axe violations on any sandbox page', async ({page}) => {
		test.setTimeout(600_000);
		await page.goto('/en/home');
		const allUrls = await findAllUrls(page);
		const allViolations = [];
		const checkedUrls = new Set<string>();
		const excludedPages = [
			'/en/accessibility-statement',
			'/en/home',
			'/en/material/badge',
			'/en/material/button',
			'/en/material/card',
			'/en/material/chips',
			'/en/material/datepicker',
			'/en/material/dialog',
			'/en/material/expansion-panel',
			'/en/material/form',
			'/en/material/icon',
			'/en/material/list',
			'/en/material/mandatory',
			'/en/material/menu',
			'/en/material/progress-bar',
			'/en/material/slide-toggle',
			'/en/material/slider',
			'/en/material/spinner',
			'/en/material/stepper-horizontal',
			'/en/material/stepper-vertical',
			'/en/material/table',
			'/en/material/tabs',
			'/en/material/tooltip',
			'/en/samples',
			'/en/samples/alert',
			'/en/samples/autocomplete',
			'/en/samples/autocomplete-validator',
			'/en/samples/breadcrumb',
			'/en/samples/button',
			'/en/samples/collapse',
			'/en/samples/column-layout',
			'/en/samples/column-layout-full-height',
			'/en/samples/error-messages',
			'/en/samples/external-link',
			'/en/samples/file-upload',
			'/en/samples/focus-invalid',
			'/en/samples/focus-with-outline',
			'/en/samples/form',
			'/en/samples/form-combinations',
			'/en/samples/global-events',
			'/en/samples/horizontal-forms',
			'/en/samples/http-interceptor',
			'/en/samples/input-clear',
			'/en/samples/language',
			'/en/samples/master-layout',
			'/en/samples/nav-tree',
			'/en/samples/nested-form',
			'/en/samples/notification',
			'/en/samples/number-format',
			'/en/samples/popover',
			'/en/samples/rxjs-operators',
			'/en/samples/schema-validation',
			'/en/samples/selectable',
			'/en/samples/selectable-form',
			'/en/samples/service-navigation',
			'/en/samples/spinner',
			'/en/samples/unknown-route-sample',
			'/en/samples/unsaved-changes',
			'/en/starterkit/nav-page',
			'/en/starterkit/table-page',
			'/en/starterkit/title-page',
			'/en/styles/alert',
			'/en/styles/block',
			'/en/styles/grid',
			'/en/styles/icon',
			'/en/styles/inline',
			'/en/styles/lists',
			'/en/styles/palette',
			'/en/styles/screen-reader-only',
			'/en/styles/table',
			'/en/styles/typography',
		];

		for (const currentUrl of allUrls) {
			if (!checkedUrls.has(currentUrl)) {
				checkedUrls.add(currentUrl);

				await page.goto(currentUrl);

				const pathname = new URL(currentUrl).pathname;

				if (!excludedPages.includes(pathname)) {
					const results = await new AxeBuilder({page}).analyze();

					for (const violation of results.violations) {
						allViolations.push({
							page: currentUrl,
							id: violation.id,
							impact: violation.impact,
							description: violation.description,
							affectedElements: violation.nodes.map(node => ({
								target: node.target,
								html: node.html,
							})),
						});
					}
				}
			}
		}

		expect(allViolations).toEqual([]);
	});
});
