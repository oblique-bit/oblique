import {TestBed} from '@angular/core/testing';
import type {MockInstance} from 'vitest';
import {ObConsoleService} from '../../../console/ob-console.service';
import {ObMasterLayoutFocusService} from './master-layout-focus.service';

const INFO_LABEL = 'ObMasterLayoutComponent focusElementById() (document.activeElement !== element)';

const createElement = (html: string): HTMLElement => {
	document.body.innerHTML = html;
	return document.body.firstElementChild as HTMLElement;
};
const mockScrollMethods = (element: HTMLElement): void => {
	// scrollTo is not implemented in jsdom and scrollIntoView is globally mocked in the test setup
	Object.defineProperty(element, 'scrollIntoView', {value: vi.fn(), writable: true});
	Object.defineProperty(element, 'scrollTo', {value: vi.fn(), writable: true});
};
const mockFocus = (element: HTMLElement): void => {
	Object.defineProperty(element, 'focus', {value: vi.fn(), writable: true});
};

describe(ObMasterLayoutFocusService.name, () => {
	let service: ObMasterLayoutFocusService;
	let obConsole: ObConsoleService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(ObMasterLayoutFocusService);
		obConsole = TestBed.inject(ObConsoleService);
		vi.spyOn(obConsole, 'error');
		vi.spyOn(obConsole, 'info');
	});

	afterEach(() => {
		document.body.innerHTML = '';
		vi.clearAllMocks();
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});

	describe('determineFocus', () => {
		describe.each(['smooth', 'instant'] as const)('with the "%s" behavior', behavior => {
			let element: HTMLElement;

			beforeEach(() => {
				element = createElement('<div id="target"></div>');
				mockScrollMethods(element);
				mockFocus(element);
			});

			describe('when the main container is focused in a sticky layout', () => {
				beforeEach(() => {
					service.determineFocus('target', behavior, true);
				});

				it('should scroll the element to its top', () => {
					expect(element.scrollTo).toHaveBeenCalledWith({top: 0, behavior});
				});

				it('should not scroll the page', () => {
					expect(element.scrollIntoView).not.toHaveBeenCalled();
				});

				it('should focus the element without scrolling', () => {
					expect(element.focus).toHaveBeenCalledWith({preventScroll: true});
				});
			});

			describe('when the page is scrolled to the element', () => {
				beforeEach(() => {
					service.determineFocus('target', behavior, false);
				});

				it('should scroll the element into view', () => {
					expect(element.scrollIntoView).toHaveBeenCalledWith({behavior});
				});

				it('should not scroll within the element', () => {
					expect(element.scrollTo).not.toHaveBeenCalled();
				});

				it('should focus the element without scrolling', () => {
					expect(element.focus).toHaveBeenCalledWith({preventScroll: true});
				});
			});
		});

		describe('when the element is not focusable', () => {
			let element: HTMLElement;

			beforeEach(() => {
				element = createElement('<div id="target" class="foo bar"></div>');
				mockScrollMethods(element);
				mockFocus(element);
				service.determineFocus('target', 'smooth', false);
			});

			it('should add a tabindex of -1', () => {
				expect(element.getAttribute('tabindex')).toBe('-1');
			});

			it('should focus the element a second time', () => {
				expect(element.focus).toHaveBeenCalledTimes(2);
			});
		});

		describe('when the element is focusable', () => {
			let element: HTMLElement;

			beforeEach(() => {
				element = createElement('<input id="target" />');
				mockScrollMethods(element);
				service.determineFocus('target', 'smooth', false);
			});

			it('should focus the element', () => {
				expect(document.activeElement).toBe(element);
			});

			it('should not add a tabindex', () => {
				expect(element.hasAttribute('tabindex')).toBe(false);
			});

			it('should not log an info', () => {
				expect(obConsole.info).not.toHaveBeenCalled();
			});
		});

		describe.each([
			{html: '<div id="target" class="foo bar"></div>', description: 'div#target.foo.bar'},
			{html: '<div id="target"></div>', description: 'div#target'},
			{html: '<div class="foo bar"></div>', description: 'div.foo.bar'},
			{html: '<div></div>', description: 'div'},
		])('with the element $html', ({html, description}) => {
			let getElementByIdSpy: MockInstance;

			beforeEach(() => {
				const element = createElement(html);
				mockScrollMethods(element);
				mockFocus(element);
				getElementByIdSpy = vi.spyOn(document, 'getElementById').mockReturnValue(element);
			});

			afterEach(() => {
				getElementByIdSpy.mockRestore();
			});

			it('should describe the element in the info message', () => {
				service.determineFocus('target', 'smooth', false);

				expect(obConsole.info).toHaveBeenCalledWith(
					INFO_LABEL,
					`The element: ${description} is not focusable. Oblique added a tabindex in order to make it focusable.`,
					'components/master-layout/api#ob-master-layout-focus-element-by-id-not-focusable'
				);
			});
		});
	});
});
