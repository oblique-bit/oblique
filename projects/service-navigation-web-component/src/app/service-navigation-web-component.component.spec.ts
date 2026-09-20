import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {ObServiceNavigationWebComponentComponent} from './service-navigation-web-component.component';
import {DOCUMENT, SimpleChange, type SimpleChanges} from '@angular/core';
import {By} from '@angular/platform-browser';
import {
	type ObIServiceNavigationContact,
	ObServiceNavigationComponent,
	provideObliqueTestingConfiguration,
} from '@oblique/oblique';
import {appVersion} from './version';
import {HttpClient} from '@angular/common/http';
import {TranslationsService} from './translations.service';

function defaultChangesValues(): SimpleChanges {
	return {environment: new SimpleChange(undefined, 'DEV', undefined)};
}

describe(ObServiceNavigationWebComponentComponent.name, () => {
	let fixture: ComponentFixture<ObServiceNavigationWebComponentComponent>;
	let component: ObServiceNavigationWebComponentComponent;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ObServiceNavigationWebComponentComponent],
			providers: [provideObliqueTestingConfiguration(), {provide: HttpClient, useValue: {}}],
		}).compileComponents();

		fixture = TestBed.createComponent(ObServiceNavigationWebComponentComponent);
		component = fixture.componentInstance;
	});

	it('should have an ob-version attribute whose value is the current Oblique version number', () => {
		expect(fixture.debugElement.nativeElement.getAttribute('ob-version')).toBe(appVersion);
	});

	describe('environment', () => {
		describe('invalid', () => {
			it("should fail when we give a value that doesn't exist in ObEPamsEnvironment", () => {
				fixture.componentRef.setInput('environment', 'invalid');
				fixture.componentRef.setInput('languageList', 'en');
				const func = (): void => component.ngOnInit();
				expect(func).toThrow('An environment has to be provided');
			});
		});

		describe('parsing', () => {
			it.each([
				{environmentName: 'DEV', environmentCode: '-d'},
				{environmentName: 'TEST', environmentCode: '-t'},
				{environmentName: 'REF', environmentCode: '-r'},
				{environmentName: 'ABN', environmentCode: '-a'},
				{environmentName: 'PROD', environmentCode: ''},
			])(
				'should return $environmentCode according to the key $environmentName from the enum ObEPamsEnvironment',
				({environmentName, environmentCode}) => {
					fixture.componentRef.setInput('environment', environmentName);
					fixture.componentRef.setInput('languageList', 'en');
					component.ngOnInit();
					fixture.detectChanges();
					expect(component.environmentParsed).toBe(environmentCode);
				}
			);
		});

		describe('replace url inputs', () => {
			beforeEach(() => {
				fixture.componentRef.setInput('environment', 'DEV');
				fixture.componentRef.setInput('languageList', 'en');
			});

			it('should send replaceLoginUrl to ob-service-navigation', () => {
				fixture.componentRef.setInput('replaceLoginUrl', 'https://login.example.ch');
				fixture.detectChanges();

				const serviceNavigation = fixture.debugElement.query(By.directive(ObServiceNavigationComponent));

				expect(serviceNavigation.componentInstance.replaceLoginUrl()).toBe('https://login.example.ch');
			});

			it('should send replaceLogoutUrl to ob-service-navigation', () => {
				fixture.componentRef.setInput('replaceLogoutUrl', 'https://logout.example.ch');
				fixture.detectChanges();

				const serviceNavigation = fixture.debugElement.query(By.directive(ObServiceNavigationComponent));

				expect(serviceNavigation.componentInstance.replaceLogoutUrl()).toBe('https://logout.example.ch');
			});
		});

		it.each(['DEV', 'TEST', 'REF', 'ABN', 'PROD'])('should embed service-navigation', environment => {
			fixture.componentRef.setInput('environment', environment);
			fixture.componentRef.setInput('languageList', 'en');
			fixture.detectChanges();
			const serviceNavigation = fixture.debugElement.query(By.directive(ObServiceNavigationComponent));
			expect(serviceNavigation).toBeTruthy();
		});
	});

	describe('switch language', () => {
		let translationService: TranslationsService;
		beforeEach(() => {
			translationService = fixture.debugElement.injector.get(TranslationsService);
		});

		it('should change language if language input is a string', () => {
			const setLangSpy = vi.spyOn(translationService, 'setLang');

			component.ngOnChanges({
				...defaultChangesValues(),
				language: new SimpleChange(undefined, 'de-CH', true),
			});

			expect(setLangSpy).toHaveBeenCalledWith('de-CH');
		});

		it('should not change language if language input is nullish', () => {
			const setLangSpy = vi.spyOn(translationService, 'setLang');

			component.ngOnChanges({
				...defaultChangesValues(),
				language: new SimpleChange(undefined, undefined, true),
			});

			expect(setLangSpy).not.toHaveBeenCalled();
		});
	});

	describe('languageList', () => {
		it("should throw an error when it's empty", () => {
			fixture.componentRef.setInput('environment', 'DEV');
			const func = (): void => component.ngOnInit();
			expect(func).toThrow(
				'"language-list" expects a comma separated list of ISO 639-1 languages (e.g. en,fr,de) but received "undefined"'
			);
		});

		it("should throw an error when it's empty", () => {
			fixture.componentRef.setInput('environment', 'DEV');
			fixture.componentRef.setInput('languageList', 'en, fr');
			const func = (): void => component.ngOnInit();
			expect(func).toThrow(
				'"language-list" expects a comma separated list of ISO 639-1 languages (e.g. en,fr,de) but received "en, fr"'
			);
		});
	});

	describe('contact parsing', () => {
		describe('stringify object', () => {
			it('should return the object as a real object', () => {
				const contact = {phone: '+41 99 999 99 99', phoneText: 'some text'} as ObIServiceNavigationContact;
				component.ngOnChanges({
					...defaultChangesValues(),
					infoContact: new SimpleChange(null, JSON.stringify(contact), true),
				});
				expect(component.infoContactParsed).toEqual(contact);
			});
		});
	});

	describe('profile links parsing', () => {
		describe('undefined', () => {
			it('should return empty array []', () => {
				component.ngOnChanges({
					...defaultChangesValues(),
					profileLinks: new SimpleChange(null, undefined, true),
				});
				expect(component.profileLinksParsed).toEqual([]);
			});
		});

		describe('empty string', () => {
			it('should return empty array []', () => {
				component.ngOnChanges({
					...defaultChangesValues(),
					profileLinks: new SimpleChange(null, '', true),
				});
				expect(component.profileLinksParsed).toEqual([]);
			});
		});

		describe('stringify object', () => {
			it('should return the object as a real object', () => {
				const links = [
					{
						fr: 'Lien de profile 1',
						en: 'Profile link 1',
						links: {fr: 'https://fr.profile.com', en: 'https://en.profile.com'},
					},
					{fr: 'Lien de profile 2', en: 'Profile link 2', link: 'https://profile.com'},
				];
				const expectedParsedLinks = [
					{
						label: 'profile-link.0.label',
						url: 'profile-link.0.url',
					},
					{
						label: 'profile-link.1.label',
						url: 'profile-link.1.url',
					},
				];
				component.ngOnChanges({
					...defaultChangesValues(),
					profileLinks: new SimpleChange(null, JSON.stringify(links), true),
				});
				expect(component.profileLinksParsed).toEqual(expectedParsedLinks);
			});
		});
	});

	describe('links parsing', () => {
		describe('undefined', () => {
			it('should return empty array []', () => {
				component.ngOnChanges({
					...defaultChangesValues(),
					infoLinks: new SimpleChange(null, undefined, true),
				});
				expect(component.infoLinksParsed).toEqual([]);
			});
		});

		describe('non-array json', () => {
			it('should return empty array []', () => {
				component.ngOnChanges({
					...defaultChangesValues(),
					infoLinks: new SimpleChange(null, '{"en":"Contact link"}', true),
				});
				expect(component.infoLinksParsed).toEqual([]);
			});
		});

		describe('stringify object', () => {
			it('should return the object as a real object', () => {
				const links = [
					{
						fr: 'Lien de contact',
						en: 'Contact link',
						links: {fr: 'https://fr.contact.com', en: 'https://en.contact.com'},
					},
				];

				const expectedParsedLinks = [
					{
						label: 'info-link.0.label',
						url: 'info-link.0.url',
					},
				];
				component.ngOnChanges({
					...defaultChangesValues(),
					infoLinks: new SimpleChange(null, JSON.stringify(links), true),
				});
				expect(component.infoLinksParsed).toEqual(expectedParsedLinks);
			});
		});
	});

	describe('custom buttons ', () => {
		describe('parse', () => {
			describe('undefined', () => {
				it('should return empty array []', () => {
					component.ngOnChanges({...defaultChangesValues(), customButtons: new SimpleChange(null, undefined, true)});
					expect(component.customButtonsParsed).toEqual([]);
				});
			});

			describe('non-array json', () => {
				it('should return empty array []', () => {
					component.ngOnChanges({
						...defaultChangesValues(),
						customButtons: new SimpleChange(null, '{"obliqueIconName":"happy"}', true),
					});
					expect(component.customButtonsParsed).toEqual([]);
				});
			});

			describe('stringify object', () => {
				let buttons: HTMLElement[];
				beforeEach(() => {
					const customButtonsObject = [{obliqueIconName: 'happy', badge: '1'}, {obliqueIconName: 'calendar'}];
					fixture.componentRef.setInput('environment', 'DEV');
					fixture.componentRef.setInput('languageList', 'en');
					component.ngOnChanges({
						...defaultChangesValues(),
						customButtons: new SimpleChange(null, JSON.stringify(customButtonsObject), true),
					});
					fixture.detectChanges();
					buttons = fixture.nativeElement.querySelectorAll(
						'.ob-service-navigation-custom-control > button'
					) as HTMLElement[];
				});

				it('should make two buttons visible in the dom', () => {
					expect(buttons).toHaveLength(2);
				});

				describe('first button', () => {
					it('should have happy icon', () => {
						expect(buttons[0].innerHTML).toContain('happy');
					});

					it('should have badge set to 1', () => {
						const badge = buttons[0].querySelector('.mat-badge-content');
						expect(badge.innerHTML).toContain('1');
					});

					describe('clicked event', () => {
						it('should emit happy with the buttonClickedEmitter', () => {
							let clickEvent: string;
							component.buttonClickedEmitter.subscribe(event => {
								clickEvent = event;
							});
							buttons[0].click();
							expect(clickEvent).toBe('happy');
						});
					});
				});

				describe('second button', () => {
					it('should have calendar icon', () => {
						expect(buttons[1].innerHTML).toContain('calendar');
					});

					it('should have badge set to 1', () => {
						const badge = buttons[1].querySelector('.mat-badge-content');
						expect(badge).toBeNull();
					});

					describe('clicked event', () => {
						it('should emit smile with the buttonClickedEmitter', () => {
							let clickEvent: string;
							component.buttonClickedEmitter.subscribe(event => {
								clickEvent = event;
							});
							buttons[1].click();
							expect(clickEvent).toBe('calendar');
						});
					});
				});
			});
		});
	});

	describe('parsing error', () => {
		it.each([
			{inputName: 'infoContact', attributeName: 'info-contact'},
			{inputName: 'customButtons', attributeName: 'custom-buttons'},
			{inputName: 'profileLinks', attributeName: 'profile-links'},
			{inputName: 'infoLinks', attributeName: 'info-links'},
		])('should throw an error for the invalid $attributeName attribute value', ({inputName, attributeName}) => {
			expect(() => {
				component.ngOnChanges({
					...defaultChangesValues(),
					[inputName]: new SimpleChange(null, 'not-a-valid-json', true),
				});
			}).toThrow(
				`The value for the attribute ${attributeName} is invalid. Check the documentation at https://oblique.bit.admin.ch/guidelines/service-navigation-web-component for the expected format.`
			);
		});
	});

	describe('outline handling', () => {
		let hostElement: HTMLElement;

		beforeEach(() => {
			hostElement = document.createElement('ob-service-navigation-web-component');
			vi.spyOn(TestBed.inject(DOCUMENT), 'querySelector').mockReturnValue(hostElement);
		});

		afterEach(() => {
			vi.restoreAllMocks();
		});

		it('should have no outline initially', () => {
			expect(hostElement.classList).not.toContain('ob-outline');
		});

		it('should add outline', () => {
			component.addOutline();

			expect(hostElement.classList).toContain('ob-outline');
		});

		it('should remove outline', () => {
			hostElement.classList.add('ob-outline');

			component.removeOutline();

			expect(hostElement.classList).not.toContain('ob-outline');
		});

		it('should remove outline when a generic key is pressed', () => {
			window.dispatchEvent(new KeyboardEvent('keydown'));

			expect(hostElement.classList).not.toContain('ob-outline');
		});

		it('should add outline when an arrow key is pressed', () => {
			window.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown'}));

			expect(hostElement.classList).toContain('ob-outline');
		});
	});
});
