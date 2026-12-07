import {TestBed} from '@angular/core/testing';
import {Signal, signal} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {HttpClient, provideHttpClient} from '@angular/common/http';
import {MAT_FORM_FIELD_DEFAULT_OPTIONS} from '@angular/material/form-field';
import {MAT_CHECKBOX_DEFAULT_OPTIONS} from '@angular/material/checkbox';
import {MAT_RADIO_DEFAULT_OPTIONS} from '@angular/material/radio';
import {MAT_SLIDE_TOGGLE_DEFAULT_OPTIONS} from '@angular/material/slide-toggle';
import {STEPPER_GLOBAL_OPTIONS} from '@angular/cdk/stepper';
import {DateAdapter, MAT_DATE_FORMATS} from '@angular/material/core';
import {MatPaginatorIntl} from '@angular/material/paginator';
import {
	TranslateCompiler,
	TranslateLoader,
	TranslateNoOpCompiler,
	TranslateNoOpLoader,
	TranslateService,
} from '@ngx-translate/core';
import {ObMultiTranslateLoader} from './translation/multi-translate-loader';
import {
	getLocalesConfiguration,
	getRootRoute,
	isNotKeyboardEventOnButton,
	mergeDeep,
	obFocusWithOutline,
	provideObliqueConfiguration,
	provideObliqueTestingConfiguration,
} from './utilities';
import {MAT_TABS_CONFIG} from '@angular/material/tabs';
import {ObPaginatorService} from './material/ob-paginator.service';
import {ObIconService} from './icon/icon.service';
import {Observable, firstValueFrom, of} from 'rxjs';
import {ObLanguageService} from './language/language.service';
import {ObIObliqueConfiguration, ObIObliqueConfigurationWithDefaults} from './utilities.model';
import {ObIAccessibilityStatementConfiguration} from './accessibility-statement/accessibility-statement.model';
import {
	OB_ACCESSIBILITY_STATEMENT_CONFIGURATION,
	OB_HISTORY_STATE,
} from './accessibility-statement/accessibility-statement.provider';
import {WINDOW} from './window/window.provider';
import {OB_TRANSLATION_CONFIGURATION, provideObliqueTranslations} from './translation/translation.providers';
import {ObDateAdapter} from './language/date-adapter/date-adapter';
import {OB_CONSOLE_CONFIGURATION} from './console/ob-console.provider';
import {OB_HAS_LANGUAGE_IN_URL} from './language/language.provider';
import {ObTBanner} from './banner/banner.model';
import {OB_BANNER, OB_BANNER_CONFIG} from './banner/banner.provider';
import {getBanner} from './banner';
import {vi} from 'vitest';

const translations: any = {};
const accessibilityStatement: ObIAccessibilityStatementConfiguration = {
	applicationName: 'appName',
	createdOn: new Date('2025-01-31'),
	conformity: 'full',
	applicationOperator: 'Operator',
	contact: [{email: 'e@mail.com'}],
};
class FakeLoader implements TranslateLoader {
	// eslint-disable-next-line @typescript-eslint/naming-convention,@typescript-eslint/no-unused-vars
	getTranslation(_lang: string): Observable<any> {
		return of(translations);
	}
}

describe('utilities', () => {
	const getDefaultObliqueConfiguration = (): ObIObliqueConfigurationWithDefaults => ({
		accessibilityStatement,
		historyState: {initialLength: 0},
		banner: undefined,
		material: {
			OB_MAT_ERROR_PREFIX: null,
			MAT_FORM_FIELD_DEFAULT_OPTIONS: {appearance: 'outline'},
			STEPPER_GLOBAL_OPTIONS: {displayDefaultIndicatorType: false},
			MAT_CHECKBOX_OPTIONS: {color: 'primary'},
			MAT_RADIO_OPTIONS: {color: 'primary'},
			MAT_SLIDE_TOGGLE_OPTIONS: {color: 'primary'},
			MAT_TABS_CONFIG: {stretchTabs: false},
		},
		icon: {registerObliqueIcons: true},
		translate: {flatten: true},
		language: {hasLanguageInUrl: false},
		consoleConfiguration: {},
	});

	describe('mergeDeep', () => {
		it('should return the override when the base is not a plain object', () => {
			const override = {value: 'override'};

			expect(mergeDeep(new Date('2025-01-31'), override as never)).toBe(override);
		});

		it('should return the override when the override is not a plain object', () => {
			const override = new Date('2025-01-31');

			expect(mergeDeep({value: 'base'}, override as never)).toBe(override);
		});

		it('should merge nested plain objects', () => {
			const baseConfig = {
				outer: {
					base: true,
					keep: 'value',
					override: false,
				},
			};
			const configOverride = {
				outer: {
					override: true,
				},
			};
			expect(mergeDeep(baseConfig, configOverride)).toEqual({
				outer: {
					base: true,
					keep: 'value',
					override: true,
				},
			});
		});

		it('should ignore undefined values by default', () => {
			expect(mergeDeep({value: 'base'}, {value: undefined})).toEqual({value: 'base'});
		});

		it('should apply undefined values when configured', () => {
			const baseConfig = {outer: {value: 'base', keep: true}};
			const configOverride = {outer: {value: undefined}};

			expect(mergeDeep(baseConfig, configOverride, {ignoreUndefined: false})).toEqual({
				outer: {value: undefined, keep: true},
			});
		});
	});

	describe('provideObliqueConfiguration', () => {
		it('should pass a signal-valued banner config through the internal token', () => {
			const banner = signal<ObTBanner>(undefined);
			TestBed.configureTestingModule({
				providers: [
					{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
					{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
					provideHttpClient(),
					provideObliqueConfiguration({accessibilityStatement, banner}),
				],
			});

			const bannerConfig = TestBed.inject(OB_BANNER_CONFIG);
			expect(bannerConfig).toBe(banner);
			banner.set({text: 'DEV'});
			expect((bannerConfig as Signal<ObTBanner>)()).toEqual({text: 'DEV'});
		});

		it('should resolve a banner configured through the OB_BANNER token', () => {
			const legacyBanner: ObTBanner = {text: 'TOKEN'};
			TestBed.configureTestingModule({
				providers: [
					{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
					{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
					provideHttpClient(),
					provideObliqueConfiguration({accessibilityStatement}),
					{provide: OB_BANNER, useValue: legacyBanner},
				],
			});

			const banner = getBanner(TestBed.inject(OB_BANNER_CONFIG), TestBed.inject(OB_BANNER));

			expect(TestBed.inject(OB_BANNER)).toBe(legacyBanner);
			expect(banner()).toMatchObject({text: 'TOKEN'});
		});

		describe('with minimal required configuration', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({accessibilityStatement}),
					],
				});
			});

			it('should initialize language and apply default providers', () => {
				const obLanguageService = TestBed.inject(ObLanguageService);
				const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

				expect(obLanguageService.initialize).toHaveBeenCalled();
				expect(translationConfiguration).toEqual({flatten: true});
			});
		});

		describe('with default configuration', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement: {
								applicationName: 'appName',
								createdOn: new Date('2025-01-31'),
								conformity: 'none',
								applicationOperator: 'Operator',
								contact: [{email: 'e@mail.com'}],
							},
						}),
					],
				});
			});

			it('should create WINDOW injection token', () => {
				const currentWindow = TestBed.inject(WINDOW);

				expect(currentWindow).toEqual(window);
			});

			describe('Paginator configuration', () => {
				it('should provide MatPaginatorIntl as ObPaginatorService', () => {
					const paginatorIntl = TestBed.inject(MatPaginatorIntl);

					expect(paginatorIntl instanceof ObPaginatorService).toBe(true);
				});
			});

			describe('Icon configuration', () => {
				it('should call "registerOnAppInit" on "ObIconService"', () => {
					const iconService = TestBed.inject(ObIconService);

					expect(iconService.registerOnAppInit).toHaveBeenCalledWith({registerObliqueIcons: true});
				});
			});

			describe('Language configuration', () => {
				it('should call "initialize" on "ObLanguageService"', () => {
					const languageService = TestBed.inject(ObLanguageService);

					expect(languageService.initialize).toHaveBeenCalled();
				});
			});

			describe('Translate configuration', () => {
				it('should provide "TranslateService"', () => {
					const translateService = TestBed.inject(TranslateService);

					expect(translateService).toBeTruthy();
				});

				it('should use "ObMultiTranslateLoader" as "TranslateLoader"', () => {
					expect(TestBed.inject(TranslateLoader)).toBeInstanceOf(ObMultiTranslateLoader);
				});

				it('should provide "OB_TRANSLATION_CONFIGURATION"', () => {
					const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

					expect(translationConfiguration).toEqual({flatten: true});
				});
			});

			describe('Material configuration', () => {
				it.each([
					{token: MAT_FORM_FIELD_DEFAULT_OPTIONS, config: {appearance: 'outline'}},
					{token: STEPPER_GLOBAL_OPTIONS, config: {displayDefaultIndicatorType: false}},
					{token: MAT_CHECKBOX_DEFAULT_OPTIONS, config: {color: 'primary'}},
					{token: MAT_RADIO_DEFAULT_OPTIONS, config: {color: 'primary'}},
					{token: MAT_SLIDE_TOGGLE_DEFAULT_OPTIONS, config: {color: 'primary'}},
					{token: MAT_TABS_CONFIG, config: {stretchTabs: false}},
				])('should create $token injection token', ({token, config}) => {
					const actualToken = TestBed.inject(token);
					expect(actualToken).toEqual(config);
				});
			});

			describe('accessibility statement configuration', () => {
				it('should provide OB_ACCESSIBILITY_STATEMENT_CONFIGURATION', () => {
					const actualAccessibilityStatement = TestBed.inject(OB_ACCESSIBILITY_STATEMENT_CONFIGURATION);
					expect(actualAccessibilityStatement).toEqual({
						applicationName: 'appName',
						createdOn: new Date('2025-01-31'),
						conformity: 'none',
						applicationOperator: 'Operator',
						contact: [{email: 'e@mail.com'}],
					});
				});
			});

			describe('has language in URL', () => {
				it('should provide OB_HAS_LANGUAGE_IN_URL as false', () => {
					const hasLanguageInUrl = TestBed.inject(OB_HAS_LANGUAGE_IN_URL);

					expect(hasLanguageInUrl).toBe(false);
				});
			});

			describe('console configuration', () => {
				it('should provide OB_CONSOLE_CONFIGURATION', () => {
					const consoleConfiguration = TestBed.inject(OB_CONSOLE_CONFIGURATION);

					expect(consoleConfiguration).toEqual({silencedLabels: new Set()});
				});
			});

			describe('history state', () => {
				it('should capture the initial browser history length', () => {
					const historyState = TestBed.inject(OB_HISTORY_STATE);

					expect(historyState).toEqual({initialLength: window.history.length});
				});
			});

			describe('Date adapter', () => {
				it('should be an instance of DateAdapter', () => {
					expect(TestBed.inject(DateAdapter) instanceof ObDateAdapter).toBe(true);
				});
			});

			describe('MAT_DATE_FORMATS', () => {
				it('should create MAT_DATE_FORMATS', () => {
					expect(TestBed.inject(MAT_DATE_FORMATS)).toEqual({
						parse: {timeInput: 'shortTime'},
						display: {
							dateInput: 'shortDate',
							monthLabel: 'longMonth',
							monthYearLabel: 'mediumMonthYear',
							dateA11yLabel: 'longDate',
							monthYearA11yLabel: 'longMonthYear',
							timeInput: 'shortTime',
							timeOptionLabel: 'shortTime',
						},
					});
				});
			});
		});

		describe('with custom configuration', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: TranslateLoader, useClass: FakeLoader},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement: {
								applicationName: 'appName',
								createdOn: new Date('2025-01-31'),
								conformity: 'none',
								applicationOperator: 'Operator',
								contact: [{email: 'e@mail.com'}],
							},
							material: {
								MAT_FORM_FIELD_DEFAULT_OPTIONS: {floatLabel: 'always'},
								STEPPER_GLOBAL_OPTIONS: {showError: true},
								MAT_CHECKBOX_OPTIONS: {clickAction: 'check'},
								MAT_RADIO_OPTIONS: {color: 'accent'},
								MAT_SLIDE_TOGGLE_OPTIONS: {hideIcon: true},
								MAT_TABS_CONFIG: {fitInkBarToContent: true},
							},
							icon: {
								additionalIcons: [],
							},
							translate: {
								flatten: false,
								config: {compiler: TranslateNoOpCompiler},
								additionalFiles: [{prefix: 'prefix', suffix: 'suffix'}],
							},
							language: {hasLanguageInUrl: true},
							consoleConfiguration: {silencedLabels: new Set(['foo', 'bar'])},
						}),
					],
				});
			});

			it('should create WINDOW injection token', () => {
				const actualWindow = TestBed.inject(WINDOW);
				expect(actualWindow).toEqual(window);
			});

			describe('Icon configuration', () => {
				it('should call "registerOnAppInit" on "ObIconService"', () => {
					const obIconService = TestBed.inject(ObIconService);

					expect(obIconService.registerOnAppInit).toHaveBeenCalledWith({
						registerObliqueIcons: true,
						additionalIcons: [],
					});
				});
			});

			describe('Translate configuration', () => {
				it('should provide "OB_TRANSLATION_CONFIGURATION"', () => {
					const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

					expect(translationConfiguration).toEqual({
						additionalFiles: [{prefix: 'prefix', suffix: 'suffix'}],
						flatten: false,
					});
				});

				it('should use "TranslateNoOpCompiler" as "TranslateCompiler"', () => {
					expect(TestBed.inject(TranslateCompiler)).toBeInstanceOf(TranslateNoOpCompiler);
				});
			});

			describe('Material configuration', () => {
				it.each([
					{token: MAT_FORM_FIELD_DEFAULT_OPTIONS, config: {appearance: 'outline', floatLabel: 'always'}},
					{token: STEPPER_GLOBAL_OPTIONS, config: {displayDefaultIndicatorType: false, showError: true}},
					{token: MAT_CHECKBOX_DEFAULT_OPTIONS, config: {color: 'primary', clickAction: 'check'}},
					{token: MAT_RADIO_DEFAULT_OPTIONS, config: {color: 'accent'}},
					{token: MAT_SLIDE_TOGGLE_DEFAULT_OPTIONS, config: {color: 'primary', hideIcon: true}},
					{token: MAT_TABS_CONFIG, config: {stretchTabs: false, fitInkBarToContent: true}},
				])('should create $token injection token', ({token, config}) => {
					expect(TestBed.inject(token)).toEqual(config);
				});
			});

			describe('accessibility statement configuration', () => {
				it('should provide OB_ACCESSIBILITY_STATEMENT_CONFIGURATION', () => {
					expect(TestBed.inject(OB_ACCESSIBILITY_STATEMENT_CONFIGURATION)).toEqual({
						applicationName: 'appName',
						createdOn: new Date('2025-01-31'),
						conformity: 'none',
						applicationOperator: 'Operator',
						contact: [{email: 'e@mail.com'}],
					});
				});
			});

			describe('has language in URL', () => {
				it('should provide OB_HAS_LANGUAGE_IN_URL as true', () => {
					const hasLanguageInUrl = TestBed.inject(OB_HAS_LANGUAGE_IN_URL);

					expect(hasLanguageInUrl).toBe(true);
				});
			});

			describe('console configuration', () => {
				it('should provide OB_CONSOLE_CONFIGURATION as true', () => {
					const hasLanguageInUrl = TestBed.inject(OB_CONSOLE_CONFIGURATION);

					expect(hasLanguageInUrl).toEqual({silencedLabels: new Set(['foo', 'bar'])});
				});
			});

			describe('history state', () => {
				it('should capture the initial browser history length', () => {
					const historyState = TestBed.inject(OB_HISTORY_STATE);

					expect(historyState).toEqual({initialLength: window.history.length});
				});
			});
		});

		describe('with locales provided through translate configuration', () => {
			const locales = {
				locales: ['de-CH', 'fr-CH', 'it-CH'],
				defaultLanguage: 'de',
				disabled: false,
			};

			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement: {
								applicationName: 'appName',
								createdOn: new Date('2025-01-31'),
								conformity: 'none',
								applicationOperator: 'Operator',
								contact: [{email: 'e@mail.com'}],
							},
							translate: {locales},
						}),
					],
				});
			});

			it('should initialize language with locales from translate configuration', () => {
				const obLanguageService = TestBed.inject(ObLanguageService);

				expect(obLanguageService.initialize).toHaveBeenCalledWith(locales);
			});
		});

		describe('with override-only configuration', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement,
							translate: {flatten: false},
						}),
					],
				});
			});

			it('should keep provided accessibility statement while overriding translation options', () => {
				const accessibilityStatementConfiguration = TestBed.inject(OB_ACCESSIBILITY_STATEMENT_CONFIGURATION);
				const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

				expect(accessibilityStatementConfiguration).toEqual(accessibilityStatement);
				expect(translationConfiguration).toEqual({flatten: false});
			});
		});

		describe('with partial material override', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement,
							material: {
								MAT_FORM_FIELD_DEFAULT_OPTIONS: {floatLabel: 'always'},
							},
						}),
					],
				});
			});

			it('should merge overridden material option with defaults and keep untouched defaults', () => {
				const matFormFieldDefaults = TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS);
				const matCheckboxDefaults = TestBed.inject(MAT_CHECKBOX_DEFAULT_OPTIONS);

				expect(matFormFieldDefaults).toEqual({appearance: 'outline', floatLabel: 'always'});
				expect(matCheckboxDefaults).toEqual({color: 'primary'});
			});
		});

		describe('with explicit undefined in nested material override', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement,
							material: {
								MAT_FORM_FIELD_DEFAULT_OPTIONS: {
									appearance: undefined,
									floatLabel: 'always',
								},
							},
						}),
					],
				});
			});

			it('should ignore undefined nested overrides and keep default values', () => {
				const matFormFieldDefaults = TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS);
				expect(matFormFieldDefaults).toEqual({appearance: 'outline', floatLabel: 'always'});
			});
		});

		describe('with a non-plain configuration object', () => {
			beforeEach(() => {
				class NonPlainConfig {
					accessibilityStatement = accessibilityStatement;
					material = {
						MAT_FORM_FIELD_DEFAULT_OPTIONS: {floatLabel: 'always'},
					};
				}

				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration(
							new NonPlainConfig() as unknown as Parameters<typeof provideObliqueConfiguration>[0]
						),
					],
				});
			});

			it('should still apply nested material overrides', () => {
				const matFormFieldDefaults = TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS);
				expect(matFormFieldDefaults).toEqual({appearance: 'outline', floatLabel: 'always'});
			});
		});

		describe('with a null-prototype configuration object', () => {
			beforeEach(() => {
				const config = Object.assign(Object.create(null), {
					accessibilityStatement,
					material: {
						MAT_FORM_FIELD_DEFAULT_OPTIONS: {floatLabel: 'always'},
					},
				}) as ObIObliqueConfiguration;

				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration(config),
					],
				});
			});

			it('should merge defaults with null-prototype config objects', () => {
				expect(TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS)).toEqual({appearance: 'outline', floatLabel: 'always'});
			});
		});

		describe('with partial translate override', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement,
							translate: {
								config: {compiler: TranslateNoOpCompiler},
							},
						}),
					],
				});
			});

			it('should keep translate defaults while overriding provided options', () => {
				const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

				expect(translationConfiguration).toEqual({flatten: true});
				expect(TestBed.inject(TranslateCompiler)).toBeInstanceOf(TranslateNoOpCompiler);
			});
		});

		describe('with multiple-level partial override', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement,
							material: {
								MAT_TABS_CONFIG: {fitInkBarToContent: true},
							},
							translate: {
								config: {
									loader: {provide: TranslateLoader, useClass: TranslateNoOpLoader},
								},
							},
						}),
					],
				});
			});

			it('should keep defaults while applying deep partial overrides', () => {
				expect(TestBed.inject(MAT_TABS_CONFIG)).toEqual({stretchTabs: false, fitInkBarToContent: true});
				const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

				expect(translationConfiguration).toEqual({flatten: true});
				expect(TestBed.inject(TranslateLoader)).toBeInstanceOf(TranslateNoOpLoader);
			});

			describe('Date adapter', () => {
				it('should be an instance of DateAdapter', () => {
					expect(TestBed.inject(DateAdapter) instanceof ObDateAdapter).toBe(true);
				});
			});

			describe('MAT_DATE_FORMATS', () => {
				it('should create MAT_DATE_FORMATS', () => {
					expect(TestBed.inject(MAT_DATE_FORMATS)).toEqual({
						parse: {timeInput: 'shortTime'},
						display: {
							dateInput: 'shortDate',
							monthLabel: 'longMonth',
							monthYearLabel: 'mediumMonthYear',
							dateA11yLabel: 'longDate',
							monthYearA11yLabel: 'longMonthYear',
							timeInput: 'shortTime',
							timeOptionLabel: 'shortTime',
						},
					});
				});
			});
		});
	});

	describe('provideObliqueTranslations', () => {
		describe('with default locale fallback through provideObliqueConfiguration', () => {
			const defaultLocale = {
				locales: ['de-CH', 'fr-CH', 'it-CH'],
				defaultLanguage: 'de',
				disabled: false,
			};

			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
						{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
						provideHttpClient(),
						provideObliqueConfiguration({
							accessibilityStatement: {
								applicationName: 'appName',
								createdOn: new Date('2025-01-31'),
								conformity: 'none',
								applicationOperator: 'Operator',
								contact: [{email: 'e@mail.com'}],
							},
						}),
					],
				});
			});

			it('should initialize language with default locale when translate.locales is not provided', () => {
				expect(TestBed.inject(ObLanguageService).initialize).toHaveBeenCalledWith(defaultLocale);
			});
		});

		describe('with default configuration', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [provideHttpClient(), provideObliqueTranslations()],
				});
			});

			it('should provide "TranslateService"', () => {
				const translateService = TestBed.inject(TranslateService);
				expect(translateService).toBeTruthy();
			});

			it('should use "ObMultiTranslateLoader" as "TranslateLoader"', () => {
				expect(TestBed.inject(TranslateLoader)).toBeInstanceOf(ObMultiTranslateLoader);
			});

			it('should provide "TRANSLATION_FILES"', () => {
				const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

				expect(translationConfiguration).toEqual({additionalFiles: undefined, flatten: true});
			});

			describe('loader', () => {
				it('should be an instance of "ObMultiTranslateLoader"', () => {
					const translateLoader = TestBed.inject(TranslateLoader);
					expect(translateLoader).toBeInstanceOf(ObMultiTranslateLoader);
				});
			});

			describe('getTranslation', () => {
				let httpClient: HttpClient;
				beforeEach(() => {
					httpClient = TestBed.inject(HttpClient);
					vi.spyOn(httpClient, 'get');
					TestBed.inject(TranslateLoader).getTranslation('en');
				});

				afterEach(() => {
					vi.clearAllMocks();
				});

				it(`should do 2 http calls`, () => {
					expect(httpClient.get).toHaveBeenCalledTimes(2);
				});

				it.each([
					{index: 1, url: './assets/i18n/oblique-en.json'},
					{index: 2, url: './assets/i18n/en.json'},
				])('should request $url on $index call', ({index, url}) => {
					expect(httpClient.get).toHaveBeenNthCalledWith(index, url);
				});
			});
		});

		describe('with a custom configuration containing "additionalFiles"', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						provideHttpClient(),
						provideObliqueTranslations({
							flatten: false,
							additionalFiles: [
								{prefix: './path1/', suffix: '.json'},
								{prefix: './path2/', suffix: '.js'},
							],
						}),
					],
				});
			});

			it('should provide "OB_TRANSLATION_CONFIGURATION"', () => {
				const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

				expect(translationConfiguration).toEqual({
					additionalFiles: [
						{prefix: './path1/', suffix: '.json'},
						{prefix: './path2/', suffix: '.js'},
					],
					flatten: false,
				});
			});

			it('should use "TranslateNoOpCompiler" as "TranslateCompiler"', () => {
				expect(TestBed.inject(TranslateCompiler)).toBeInstanceOf(TranslateNoOpCompiler);
			});

			describe('loader', () => {
				it('should be an instance of "ObMultiTranslateLoader"', () => {
					const translateLoader = TestBed.inject(TranslateLoader);
					expect(translateLoader).toBeInstanceOf(ObMultiTranslateLoader);
				});
			});

			describe('getTranslation', () => {
				let httpClient: HttpClient;
				beforeEach(() => {
					httpClient = TestBed.inject(HttpClient);
					vi.spyOn(httpClient, 'get');
					TestBed.inject(TranslateLoader).getTranslation('en');
				});

				afterEach(() => {
					vi.clearAllMocks();
				});

				it(`should do 3 http calls`, () => {
					expect(httpClient.get).toHaveBeenCalledTimes(3);
				});

				it.each([
					{index: 1, url: './assets/i18n/oblique-en.json'},
					{index: 2, url: './path1/en.json'},
					{index: 3, url: './path2/en.js'},
				])('should request $url on $index call', ({index, url}) => {
					expect(httpClient.get).toHaveBeenNthCalledWith(index, url);
				});
			});
		});

		describe('with a custom configuration containing a config with its own loader', () => {
			beforeEach(() => {
				TestBed.configureTestingModule({
					providers: [
						{provide: TranslateCompiler, useClass: TranslateNoOpCompiler},
						provideHttpClient(),
						provideObliqueTranslations({
							flatten: false,
							config: {loader: {provide: TranslateLoader, useClass: TranslateNoOpLoader}},
						}),
					],
				});
			});

			it('should provide "OB_TRANSLATION_CONFIGURATION"', () => {
				const translationConfiguration = TestBed.inject(OB_TRANSLATION_CONFIGURATION);

				expect(translationConfiguration).toEqual({
					flatten: false,
				});
			});

			it('should use "TranslateNoOpCompiler" as "TranslateCompiler"', () => {
				expect(TestBed.inject(TranslateCompiler)).toBeInstanceOf(TranslateNoOpCompiler);
			});

			describe('loader', () => {
				it('should be an instance of "TranslateNoOpLoader "', () => {
					const translateLoader = TestBed.inject(TranslateLoader);
					expect(translateLoader instanceof TranslateNoOpLoader).toBe(true);
				});
			});

			describe('getTranslation', () => {
				let httpClient: HttpClient;
				beforeEach(() => {
					httpClient = TestBed.inject(HttpClient);
					vi.spyOn(httpClient, 'get');
					TestBed.inject(TranslateLoader).getTranslation('en');
				});

				afterEach(() => {
					vi.clearAllMocks();
				});

				it(`should do 0 http calls`, () => {
					expect(httpClient.get).toHaveBeenCalledTimes(0);
				});
			});
		});
	});

	describe('provideObliqueTestingConfiguration', () => {
		const localeFromTranslate = {
			locales: ['de-CH', 'fr-CH', 'it-CH'],
			defaultLanguage: 'de',
			disabled: false,
		};
		const defaultLocale = {
			locales: ['de-CH', 'fr-CH', 'it-CH'],
			defaultLanguage: 'de',
			disabled: false,
		};

		it('should initialize language with locales from translate configuration when provided', () => {
			TestBed.configureTestingModule({
				providers: [
					{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
					{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
					provideHttpClient(),
					provideObliqueTestingConfiguration({
						translate: {locales: localeFromTranslate},
					}),
				],
			});

			const obLanguageService = TestBed.inject(ObLanguageService);
			expect(obLanguageService.initialize).toHaveBeenCalledWith(localeFromTranslate);
		});

		it('should initialize language with default locale when translate locales are not provided', () => {
			TestBed.configureTestingModule({
				providers: [
					{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
					{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
					provideHttpClient(),
					provideObliqueTestingConfiguration(),
				],
			});

			expect(TestBed.inject(ObLanguageService).initialize).toHaveBeenCalledWith(defaultLocale);
		});

		it('should initialize language with default locale when translate is provided without locales', () => {
			TestBed.configureTestingModule({
				providers: [
					{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
					{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
					provideHttpClient(),
					provideObliqueTestingConfiguration({
						translate: {flatten: true},
					}),
				],
			});

			expect(TestBed.inject(ObLanguageService).initialize).toHaveBeenCalledWith(defaultLocale);
		});

		it('should provide a translate loader returning empty translations', async () => {
			TestBed.configureTestingModule({
				providers: [
					{provide: ObIconService, useValue: {registerOnAppInit: vi.fn()} as unknown as ObIconService},
					{provide: ObLanguageService, useValue: {initialize: vi.fn()} as unknown as ObLanguageService},
					provideHttpClient(),
					provideObliqueTestingConfiguration(),
				],
			});

			expect(await firstValueFrom(TestBed.inject(TranslateLoader).getTranslation('de'))).toEqual({});
		});
	});

	describe('getLocalesConfiguration', () => {
		const defaultLocale = {
			locales: ['de-CH', 'fr-CH', 'it-CH'],
			defaultLanguage: 'de',
			disabled: false,
		};

		it('should return translate locales when they are provided', () => {
			const localeFromTranslate = {
				locales: ['de-CH', 'fr-CH', 'it-CH'],
				defaultLanguage: 'de',
				disabled: false,
			};

			const locales = TestBed.runInInjectionContext(() =>
				getLocalesConfiguration({
					...getDefaultObliqueConfiguration(),
					translate: {flatten: true, locales: localeFromTranslate},
				})
			);

			expect(locales).toEqual(localeFromTranslate);
		});

		it('should fall back to default locale when translate is undefined', () => {
			const locales = TestBed.runInInjectionContext(() =>
				getLocalesConfiguration({
					...getDefaultObliqueConfiguration(),
					translate: undefined,
				})
			);

			expect(locales).toEqual(defaultLocale);
		});
	});

	describe('isNotKeyboardEventOnButton', () => {
		it('should return true if no event is provided', () => {
			expect(isNotKeyboardEventOnButton(null)).toBe(true);
		});

		it('should return true if a MouseEvent is provided', () => {
			expect(isNotKeyboardEventOnButton(new MouseEvent('click'))).toBe(true);
		});

		describe('keyboard event', () => {
			let event: KeyboardEvent;
			beforeEach(() => {
				event = new KeyboardEvent('keyup');
			});

			it('should return true if a target is not a button', () => {
				Object.defineProperty(event, 'target', {value: {nodeName: 'DIV'}});
				expect(isNotKeyboardEventOnButton(event)).toBe(true);
			});

			it('should return false if target is a button', () => {
				Object.defineProperty(event, 'target', {value: {nodeName: 'BUTTON'}});
				expect(isNotKeyboardEventOnButton(event)).toBe(false);
			});
		});
	});

	describe('getRootRoute', () => {
		it("should return the route's first child", () => {
			const route = {firstChild: {outlet: 'root'}} as ActivatedRoute;
			expect(getRootRoute(route)).toEqual({outlet: 'root'});
		});

		it('should return the route itself when there is no firstChild', () => {
			const route = {outlet: 'childLessRoot'} as ActivatedRoute;
			expect(getRootRoute(route)).toEqual({outlet: 'childLessRoot'});
		});
	});

	describe('obFocusWithOutline', () => {
		it('should set the focus on the HTML input element', () => {
			const htmlInputElement = document.createElement('input');
			document.body.appendChild(htmlInputElement);
			obFocusWithOutline(document, htmlInputElement);
			expect(document.activeElement).toBe(htmlInputElement);
		});
	});
});
