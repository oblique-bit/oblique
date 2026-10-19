import {appRoutes} from './app.routes';

describe('appRoutes', () => {
	const textPageCategories = ['introductions', 'guidelines', 'toolchain'];

	it('maps text-page category paths to the text-page routes', () => {
		for (const category of textPageCategories) {
			const route = appRoutes.find(candidate => candidate.path === `${category}/:selectedSlug`);
			expect(route).toBeDefined();
			expect(route?.loadChildren).toBeDefined();
		}
	});

	it('resolves the toolchain route to the text-page routes', async () => {
		const route = appRoutes.find(candidate => candidate.path === 'toolchain/:selectedSlug');
		const routes = await route?.loadChildren?.();
		expect(routes).toBeDefined();
	});
});
