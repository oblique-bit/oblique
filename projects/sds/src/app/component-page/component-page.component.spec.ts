import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {RouterModule, provideRouter} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {ComponentPageComponent} from './component-page.component';

describe(ComponentPageComponent.name, () => {
	let component: ComponentPageComponent;
	let fixture: ComponentFixture<ComponentPageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [RouterModule, ComponentPageComponent],
			providers: [
				provideRouter([{path: 'components/:slug', component: ComponentPageComponent}]),
				provideHttpClient(),
				provideHttpClientTesting(),
			],
		}).compileComponents();

		fixture = TestBed.createComponent(ComponentPageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	/*
	 * AI GENERATED CODE: This snippet was produced or modified by AI. Review it carefully before relying on it.
	 * Model: GLM 5.3 Flash
	 * Prompt: make the fragment scrolling specs own their target element so they do not depend on the roadmap page
	 */
	describe('fragment scrolling', () => {
		beforeEach(() => {
			document.body.insertAdjacentHTML('beforeend', '<div id="fragment-target"></div>');
		});

		afterEach(() => {
			document.getElementById('fragment-target')?.remove();
		});

		test('scroll to the fragment target when the page is loaded with a fragment', async () => {
			const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');

			await RouterTestingHarness.create('/components/fragment-only#fragment-target');

			expect((scrollIntoView.mock.contexts.at(-1) as HTMLElement)?.id).toBe('fragment-target');
		});

		test('scroll on each fragment navigation', async () => {
			const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');

			const harness = await RouterTestingHarness.create('/components/fragment-only');
			scrollIntoView.mockClear();

			await harness.navigateByUrl('/components/fragment-only#fragment-target');
			await harness.navigateByUrl('/components/fragment-only#fragment-target');

			expect(scrollIntoView).toHaveBeenCalledTimes(2);
		});
	});
});
