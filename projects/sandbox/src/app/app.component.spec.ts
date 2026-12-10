import {TestBed} from '@angular/core/testing';
import {NavigationEnd, Router} from '@angular/router';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {AppComponent} from './app.component';
import {provideNativeDateAdapter} from '@angular/material/core';
import {
	type ObINavigationLink,
	ObMasterLayoutHeaderService,
	WINDOW,
	provideObliqueTestingConfiguration,
} from '@oblique/oblique';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {Subject, firstValueFrom} from 'rxjs';
import type {Mock} from 'vitest';
import {AppModule} from './app.module';

describe('AppComponent', () => {
	let routerEvents: Subject<NavigationEnd>;
	let router: {config: unknown[]; events: Subject<NavigationEnd>; navigateByUrl: Mock; routerState: {root: unknown}};

	beforeEach(async () => {
		routerEvents = new Subject<NavigationEnd>();
		router = {
			config: [],
			events: routerEvents,
			navigateByUrl: vi.fn().mockResolvedValue(true),
			routerState: {root: {}},
		};
		await TestBed.configureTestingModule({
			declarations: [AppComponent],
			imports: [TranslatePipe, AppModule],
			providers: [
				provideNativeDateAdapter(),
				provideObliqueTestingConfiguration(),
				{provide: Router, useValue: router},
				{provide: WINDOW, useValue: window},
			],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();
	});

	it('should create the app', () => {
		const fixture = TestBed.createComponent(AppComponent);
		const app = fixture.debugElement.componentInstance;
		expect(app).toBeTruthy();
	});

	it('should update navigation from the dynamic navigation service', () => {
		const fixture = TestBed.createComponent(AppComponent);
		const app = fixture.debugElement.componentInstance as AppComponent;
		const navigation: ObINavigationLink[] = [{label: 'Additional link'}];

		app.nav.addLink(navigation[0]);

		expect(app.navigation).toContainEqual({label: 'Additional link', removable: true});
	});

	it('should delegate navigation updates to the dynamic navigation service', () => {
		const fixture = TestBed.createComponent(AppComponent);
		const app = fixture.debugElement.componentInstance as AppComponent;
		const navigation: ObINavigationLink[] = [{label: 'Updated link'}];
		vi.spyOn(app.nav, 'setNavigation');

		app.updateNavigation(navigation);

		expect(app.nav.setNavigation).toHaveBeenCalledWith(navigation);
	});

	it('should update the service navigation return url after navigation ends', () => {
		TestBed.createComponent(AppComponent);
		const header = TestBed.inject(ObMasterLayoutHeaderService);

		routerEvents.next(new NavigationEnd(1, '/current', '/current'));

		expect(header.serviceNavigationConfiguration().returnUrl).toBe(window.location.href);
	});

	it('should expose translated autocomplete items', async () => {
		const fixture = TestBed.createComponent(AppComponent);
		const app = fixture.debugElement.componentInstance as AppComponent;

		const items = await firstValueFrom(app.autocompleteItems$);
		expect(items).toContainEqual({label: 'Autocomplete', disabled: false});
	});

	it('should navigate to the selected autocomplete item', () => {
		vi.useFakeTimers();
		const translate = TestBed.inject(TranslateService);
		vi.spyOn(translate, 'getCurrentLang').mockReturnValue('en');
		const fixture = TestBed.createComponent(AppComponent);
		const app = fixture.debugElement.componentInstance as AppComponent;

		app.search.setValue('Autocomplete');
		vi.advanceTimersByTime(1);

		expect(router.navigateByUrl).toHaveBeenCalledWith('/en/samples/autocomplete');
		vi.useRealTimers();
	});

	it('should stop reacting to search changes after destruction', () => {
		vi.useFakeTimers();
		const fixture = TestBed.createComponent(AppComponent);
		const app = fixture.debugElement.componentInstance as AppComponent;

		app.ngOnDestroy();
		app.search.setValue('Autocomplete');
		vi.advanceTimersByTime(1);

		expect(router.navigateByUrl).not.toHaveBeenCalled();
		vi.useRealTimers();
	});

	describe('color scheme', () => {
		const storageKey = 'ob-color-scheme';
		const getAppliedColorScheme = (): string => document.documentElement.style.getPropertyValue('color-scheme');

		afterEach(() => {
			window.localStorage.removeItem(storageKey);
			document.documentElement.style.removeProperty('color-scheme');
		});

		it('should start with the light color scheme', () => {
			const app = TestBed.createComponent(AppComponent).componentInstance;

			expect(app.colorScheme()).toBe('light');
			expect(getAppliedColorScheme()).toBe('light');
		});

		it('should start with the color scheme that has been chosen last', () => {
			window.localStorage.setItem(storageKey, 'dark');

			const app = TestBed.createComponent(AppComponent).componentInstance;

			expect(app.colorScheme()).toBe('dark');
			expect(getAppliedColorScheme()).toBe('dark');
		});

		it('should switch to the dark color scheme and remember it', () => {
			const app = TestBed.createComponent(AppComponent).componentInstance;

			app.toggleColorScheme();

			expect(app.colorScheme()).toBe('dark');
			expect(getAppliedColorScheme()).toBe('dark');
			expect(window.localStorage.getItem(storageKey)).toBe('dark');
		});

		it('should switch back to the light color scheme and remember it', () => {
			const app = TestBed.createComponent(AppComponent).componentInstance;

			app.toggleColorScheme();
			app.toggleColorScheme();

			expect(app.colorScheme()).toBe('light');
			expect(getAppliedColorScheme()).toBe('light');
			expect(window.localStorage.getItem(storageKey)).toBe('light');
		});
	});
});
