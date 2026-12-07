import {ComponentFixture, TestBed} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA, DebugElement, WritableSignal, signal} from '@angular/core';
import {outputToObservable} from '@angular/core/rxjs-interop';
import {EMPTY, Observable, Subject, firstValueFrom} from 'rxjs';
import {ObMockTranslatePipe} from '../../_mocks/mock-translate.pipe';
import {provideObliqueTestingConfiguration} from '../../utilities';
import {OB_PAMS_CONFIGURATION} from '../../service-navigation/service-navigation.provider';
import {OB_BANNER, ObEEnvironment} from '../../banner';
import {OB_BANNER_CONFIG} from '../../banner/banner.provider';
import {ObMasterLayoutHeaderComponent} from './master-layout-header.component';
import {ObMasterLayoutConfig} from '../master-layout.config';
import {ObMockMasterLayoutConfig} from '../_mocks/mock-master-layout.config';
import {ObMasterLayoutService} from '../master-layout.service';
import {
	ObEMasterLayoutEventValues,
	ObIMasterLayoutEvent,
	ObINavigationLink,
	ObIServiceNavigationConfig,
} from '../master-layout.model';
import {By} from '@angular/platform-browser';
import {ObLocalizePipe} from '../../router/ob-localize.pipe';
import {TranslatePipe} from '@ngx-translate/core';
import {ObMasterLayoutComponentService} from '../master-layout/master-layout.component.service';
import {ObMasterLayoutNavigationComponent} from '../master-layout-navigation/master-layout-navigation.component';
import {ObServiceNavigationModule} from '../../service-navigation/service-navigation.module';
import {RouterModule} from '@angular/router';
import {OB_HAS_LANGUAGE_IN_URL} from '../../language/language.provider';
import {ObEPamsEnvironment, ObEQualityOfAuthentication} from '../../service-navigation/service-navigation.model';

describe('ObMasterLayoutHeaderComponent', () => {
	let component: ObMasterLayoutHeaderComponent;
	let fixture: ComponentFixture<ObMasterLayoutHeaderComponent>;
	const mockMasterLayoutService = {
		homePageRouteChange$: EMPTY,
		header: {
			configEvents$: new Subject<ObIMasterLayoutEvent>(),
			isCustom: false,
			isSmall: false,
			serviceNavigationConfiguration: signal<ObIServiceNavigationConfig>({}),
			updateServiceNavigationConfiguration(configuration: Partial<ObIServiceNavigationConfig>): void {
				this.serviceNavigationConfiguration.update(current => ({...current, ...configuration}));
			},
			emitLoginState: vi.fn(),
			emitQualityOfAuthentication: vi.fn(),
			emitLogoutUrl: vi.fn(),
		},
		layout: {configEvents$: new Subject<ObIMasterLayoutEvent>(), isMenuOpened: false},
	};

	beforeEach(async () => {
		TestBed.overrideComponent(ObMasterLayoutHeaderComponent, {
			add: {schemas: [CUSTOM_ELEMENTS_SCHEMA]},
			remove: {imports: [ObMasterLayoutNavigationComponent, ObServiceNavigationModule]},
		});
		await TestBed.configureTestingModule({
			imports: [
				ObMasterLayoutHeaderComponent,
				ObMockTranslatePipe,
				RouterModule.forRoot([{path: '**', component: ObMasterLayoutHeaderComponent}]),
				ObLocalizePipe,
				TranslatePipe,
			],
			providers: [
				provideObliqueTestingConfiguration(),
				{provide: ObMasterLayoutService, useValue: mockMasterLayoutService},
				{provide: ObMasterLayoutConfig, useClass: ObMockMasterLayoutConfig},
				{provide: OB_HAS_LANGUAGE_IN_URL, useValue: true},
			],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();
	});

	describe('Without OB_BANNER injectionToken', () => {
		beforeEach(() => {
			globalSetup();
		});

		it('should create', () => {
			expect(component).toBeTruthy();
		});

		it('should have ob-master-layout-header class', () => {
			expect(fixture.debugElement.nativeElement.classList.contains('ob-master-layout-header')).toBe(true);
		});

		describe('properties', () => {
			it('should have hasMainNavigation enabled by default', () => {
				expect(component.hasMainNavigation()).toBe(true);
			});

			it('should have a home$ property', () => {
				expect(component.home$ instanceof Observable).toBe(true);
			});

			describe('banner', () => {
				it('should expose a plain ObIBanner value rather than a signal', () => {
					expect(typeof component.banner).toBe('object');
				});
			});

			describe('isCustom', () => {
				it('should be defined', () => {
					expect(component.isCustom()).toBe(mockMasterLayoutService.header.isCustom);
				});

				it('should be updated with the service', () => {
					mockMasterLayoutService.header.configEvents$.next({
						name: ObEMasterLayoutEventValues.HEADER_IS_CUSTOM,
						value: true,
					});
					expect(component.isCustom()).toBe(true);
				});
			});

			describe('isSmall', () => {
				it('should be defined', () => {
					expect(component.isSmall()).toBe(mockMasterLayoutService.header.isSmall);
				});

				it('should be updated with the service', () => {
					mockMasterLayoutService.header.configEvents$.next({
						name: ObEMasterLayoutEventValues.HEADER_IS_SMALL,
						value: true,
					});
					expect(component.isSmall()).toBe(true);
				});
			});

			describe('serviceNavigationConfig', () => {
				it('should be defined', () => {
					expect(component.serviceNavigationConfig()).toEqual({environment: '', rootUrl: ''});
				});

				it('should be set to the value held by the ObMasterLayoutService', () => {
					mockMasterLayoutService.header.updateServiceNavigationConfiguration({displayApplications: true});
					expect(component.serviceNavigationConfig()).toEqual({
						displayApplications: true,
						environment: ObEPamsEnvironment.PROD,
						rootUrl: '',
					});
				});

				it('should preserve configured service navigation values', () => {
					const config = {
						profileLinks: [{url: '/profile', label: 'Profile'}],
						infoHelpText: 'Help',
						infoLinks: [{url: '/info', label: 'Info'}],
						infoContactText: 'Contact',
						infoDescription: 'Description',
						infoContact: {email: 'info@example.com'},
						useInfoBackend: true,
						maxFavoriteApplications: 3,
						returnUrl: '/return',
						pamsAppId: 'pams-app',
						displayApplications: true,
						displayAuthentication: true,
						displayInfo: true,
						displayLanguages: false,
						displayMessage: true,
						displayProfile: true,
						eportalLanguageSynchronization: true,
						handleLogout: false,
					};
					mockMasterLayoutService.header.updateServiceNavigationConfiguration(config);

					expect(component.serviceNavigationConfig()).toMatchObject(config);
				});

				it('should keep the current configuration when another config event is emitted', () => {
					const currentConfig = component.serviceNavigationConfig();
					mockMasterLayoutService.header.configEvents$.next({
						name: ObEMasterLayoutEventValues.SERVICE_NAVIGATION_CONFIGURATION,
						config: undefined,
					});

					expect(component.serviceNavigationConfig()).toStrictEqual(currentConfig);
				});
			});
		});

		describe('main navigation', () => {
			it('should render the main navigation by default', () => {
				expect(fixture.nativeElement.querySelector('ob-master-layout-navigation')).toBeTruthy();
			});

			it('should use the main navigation flag from the config', () => {
				expect(component.hasMainNavigation()).toBe(true);
			});

			it('should react to a change of config via ObMasterLayoutService', () => {
				TestBed.inject(ObMasterLayoutComponentService).hasMainNavigation = false;

				expect(component.hasMainNavigation()).toBe(false);
			});
		});

		describe('service navigation replace login/logout urls', () => {
			const parameters = ['replaceLoginUrl', 'replaceLogoutUrl'] as const;

			it.each(parameters)('should send %s to ob-service-navigation', (replaceUrlParameter: string) => {
				const exempleUrl = 'https://example.ch';
				mockMasterLayoutService.header.updateServiceNavigationConfiguration({
					[replaceUrlParameter]: exempleUrl,
				});
				fixture.detectChanges();

				const serviceNavigation = fixture.nativeElement.querySelector('ob-service-navigation');

				expect(serviceNavigation[replaceUrlParameter]).toBe(exempleUrl);
			});
		});

		describe('emitLoginState', () => {
			beforeEach(() => {
				vi.spyOn(mockMasterLayoutService.header, 'emitLoginState');
				component.emitLoginState('S2OK');
			});

			it('should call emitLoginState on master layout service once', () => {
				expect(mockMasterLayoutService.header.emitLoginState).toHaveBeenCalledTimes(1);
			});

			it('should call emitLoginState on master layout service with the same parameter', () => {
				expect(mockMasterLayoutService.header.emitLoginState).toHaveBeenCalledWith('S2OK');
			});
		});

		describe('emitQualityOfAuthentication', () => {
			beforeEach(() => {
				vi.spyOn(mockMasterLayoutService.header, 'emitQualityOfAuthentication');
				component.emitQualityOfAuthentication(ObEQualityOfAuthentication.NORMAL);
			});

			it('should call emitQualityOfAuthentication on master layout service once', () => {
				expect(mockMasterLayoutService.header.emitQualityOfAuthentication).toHaveBeenCalledTimes(1);
			});

			it('should call emitQualityOfAuthentication on master layout service with the same parameter', () => {
				expect(mockMasterLayoutService.header.emitQualityOfAuthentication).toHaveBeenCalledWith(
					ObEQualityOfAuthentication.NORMAL
				);
			});
		});

		describe('emitLogoutUrl', () => {
			beforeEach(() => {
				vi.spyOn(mockMasterLayoutService.header, 'emitLogoutUrl');
				component.emitLogoutUrl('http://logout');
			});

			it('should call emitLogoutUrl on master layout service once', () => {
				expect(mockMasterLayoutService.header.emitLogoutUrl).toHaveBeenCalledTimes(1);
			});

			it('should call emitLogoutUrl on master layout service with the same parameter', () => {
				expect(mockMasterLayoutService.header.emitLogoutUrl).toHaveBeenCalledWith('http://logout');
			});
		});
	});

	describe('With OB_BANNER injectionToken', () => {
		const backgroundColors: Record<ObEEnvironment, string> = {
			LOCAL: 'var(--ob-env-local)',
			DEV: 'var(--ob-env-dev)',
			REF: 'var(--ob-env-ref)',
			TEST: 'var(--ob-env-test)',
			ABN: 'var(--ob-env-abn)',
		};
		const colors: Record<ObEEnvironment, string> = {
			LOCAL: 'rgb(255, 255, 255)',
			DEV: 'rgb(28, 40, 52)',
			REF: 'rgb(28, 40, 52)',
			TEST: 'rgb(255, 255, 255)',
			ABN: 'rgb(255, 255, 255)',
		};
		let banner: DebugElement;
		describe.each(Object.values(ObEEnvironment))('Environment %s', environment => {
			beforeEach(() => {
				TestBed.overrideProvider(OB_BANNER, {useValue: {text: environment}});
				globalSetup();
				banner = fixture.debugElement.query(By.css('aside'));
			});

			it('should have the correct text', () => {
				expect(banner.nativeElement.textContent.trim()).toBe(environment);
			});

			it('should have the correct background-color', () => {
				expect(banner.styles['background-color']).toBe(backgroundColors[environment]);
			});

			it('should have the correct color', () => {
				expect(banner.styles.color).toBe(colors[environment]);
			});
		});

		describe('With a signal banner configuration', () => {
			beforeEach(() => {
				TestBed.overrideProvider(OB_BANNER, {useValue: signal({text: 'DEV'})});
				globalSetup();
				banner = fixture.debugElement.query(By.css('aside'));
			});

			it('should have the correct text', () => {
				expect(banner.nativeElement.textContent.trim()).toBe('DEV');
			});

			it('should have the correct background-color', () => {
				expect(banner.styles['background-color']).toBe(backgroundColors.DEV);
			});

			it('should have the correct color', () => {
				expect(banner.styles.color).toBe(colors.DEV);
			});
		});

		describe('With an unknown environment', () => {
			beforeEach(() => {
				TestBed.overrideProvider(OB_BANNER, {useValue: {text: 'unknownBanner'}});

				globalSetup();
				banner = fixture.debugElement.query(By.css('aside'));
			});

			it('should have the correct text', () => {
				expect(banner.nativeElement.textContent.trim()).toBe('unknownBanner');
			});

			it('should have correct background-color', () => {
				expect(banner.styles['background-color']).toBe('var(--ob-env-local)');
			});

			it('should have correct color', () => {
				expect(banner.styles.color).toBe('rgb(255, 255, 255)');
			});
		});

		describe.each(Object.values(ObEEnvironment))('With manually set values on %s environment', environment => {
			beforeEach(() => {
				TestBed.overrideProvider(OB_BANNER, {useValue: {text: environment, color: '#123', bgColor: '#FF99CC'}});

				globalSetup();
				banner = fixture.debugElement.query(By.css('aside'));
			});

			it('should have the correct text', () => {
				expect(banner.nativeElement.textContent.trim()).toBe(environment);
			});

			it('should have correct background-color', () => {
				expect(banner.styles['background-color']).toBe('rgb(255, 153, 204)');
			});

			it('should have correct color', () => {
				expect(banner.styles.color).toBe('rgb(17, 34, 51)');
			});
		});
		describe('banner property', () => {
			beforeEach(() => {
				TestBed.overrideProvider(OB_BANNER, {
					useValue: {text: 'BANNERTEXT', color: 'chartreuse', bgColor: 'cornflowerblue'},
				});
				globalSetup();
			});

			it('should match the banner rendered in the template', () => {
				expect(component.banner.text).toEqual('BANNERTEXT');
				expect(fixture.debugElement.query(By.css('aside')).nativeElement.textContent.trim()).toBe('BANNERTEXT');
			});
		});

		describe('With OB_BANNER as string', () => {
			beforeEach(() => {
				TestBed.overrideProvider(OB_BANNER, {useValue: 'DEV'});
				globalSetup();
				banner = fixture.debugElement.query(By.css('aside'));
			});

			it('should handle string bannerToken correctly (text)', () => {
				expect(banner.nativeElement.textContent.trim()).toBe('DEV');
			});

			it('should handle string bannerToken correctly (background-color)', () => {
				expect(banner.styles['background-color']).toBe(backgroundColors.DEV);
			});

			it('should handle string bannerToken correctly (color)', () => {
				expect(banner.styles.color).toBe(colors.DEV);
			});
		});
	});

	describe('With an asynchronously loaded banner config', () => {
		let bannerConfiguration: WritableSignal<{text: string} | undefined>;
		beforeEach(() => {
			bannerConfiguration = signal<{text: string} | undefined>(undefined);
			TestBed.overrideProvider(OB_BANNER_CONFIG, {useValue: bannerConfiguration});
			globalSetup();
		});

		it('should capture the banner when it becomes available asynchronously', async () => {
			bannerConfiguration.set({text: 'ASYNC BANNER'});
			await fixture.whenStable();
			fixture.detectChanges();

			const banner = fixture.debugElement.query(By.css('aside'));
			expect(banner.nativeElement.textContent.trim()).toBe('ASYNC BANNER');
		});

		it('should synchronise component.banner with the banner signal', async () => {
			bannerConfiguration.set({text: 'ASYNC BANNER'});
			await fixture.whenStable();
			fixture.detectChanges();
			expect(component.banner.text).toBe(bannerConfiguration().text);
		});

		it('should update the banner when the configuration changes', async () => {
			bannerConfiguration.set({text: 'ASYNC BANNER'});
			await fixture.whenStable();
			fixture.detectChanges();
			bannerConfiguration.set({text: 'LATER UPDATE'});
			await fixture.whenStable();
			fixture.detectChanges();

			expect(fixture.debugElement.query(By.css('aside')).nativeElement.textContent.trim()).toBe('LATER UPDATE');
		});
	});

	describe('emitNavigation (legacy)', () => {
		beforeEach(() => {
			globalSetup();
		});

		let emittedValue: ObINavigationLink[];
		beforeEach(async () => {
			const emit = firstValueFrom(outputToObservable(component.navigationChanged));
			component.emitNavigation([{id: 'id', url: 'url', label: 'label'}]);
			emittedValue = await emit;
		});

		test('navigationChanged emits the given parameter', () => {
			expect(emittedValue).toEqual([{id: 'id', url: 'url', label: 'label'}]);
		});
	});

	describe('emitNavigation', () => {
		beforeEach(() => {
			globalSetup();
		});

		let emittedValue: ObINavigationLink[];
		beforeEach(async () => {
			const emit = firstValueFrom(outputToObservable(component.navigation));
			component.navigation.set([{id: 'id', url: 'url', label: 'label'}]);
			emittedValue = await emit;
		});

		test('navigationChange emits the given parameter', () => {
			expect(emittedValue).toEqual([{id: 'id', url: 'url', label: 'label'}]);
		});
	});

	describe('With OB_PAMS_CONFIGURATION injectionToken', () => {
		beforeEach(() => {
			TestBed.overrideProvider(OB_PAMS_CONFIGURATION, {
				useValue: {environment: ObEPamsEnvironment.DEV, rootUrl: '/pams'},
			});
			globalSetup();
		});

		it('should use the configured PAMS environment and root URL', () => {
			expect(component.serviceNavigationConfig()).toMatchObject({
				environment: ObEPamsEnvironment.DEV,
				rootUrl: '/pams',
			});
		});
	});

	describe('with main navigation disabled in the config', () => {
		beforeEach(() => {
			const masterLayoutConfig = new ObMockMasterLayoutConfig();
			masterLayoutConfig.layout.hasMainNavigation = false;
			TestBed.overrideProvider(ObMasterLayoutConfig, {useValue: masterLayoutConfig});
			globalSetup();
		});

		it('should remove the main navigation from the DOM', () => {
			expect(component.hasMainNavigation()).toBe(false);
			expect(fixture.nativeElement.querySelector('ob-master-layout-navigation')).toBeFalsy();
		});
	});

	function globalSetup(): void {
		fixture = TestBed.createComponent(ObMasterLayoutHeaderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}
});
