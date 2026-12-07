import {HarnessLoader, TestElement} from '@angular/cdk/testing';
import {TestbedHarnessEnvironment} from '@angular/cdk/testing/testbed';
import {Component, NO_ERRORS_SCHEMA, NgModule} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {TranslatePipe, TranslateService, provideTranslateService} from '@ngx-translate/core';
import obliqueEn from '../../../assets/i18n/oblique-en.json';
import {ObServiceNavigationLanguagesHarness} from './service-navigation-languages.harness';
import {ObServiceNavigationLanguagesComponent} from './service-navigation-languages.component';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {MatOptionHarness} from '@angular/material/core/testing';
import {MatSelectHarness} from '@angular/material/select/testing';
import {MatIcon} from '@angular/material/icon';

@Component({
	standalone: false,
	template: '<ob-service-navigation-languages (languageChange)="languageChanges.push($event)" />',
})
class TestHostComponent {
	languageChanges: string[] = [];
}

// TODO remove once Master Layout have been migrated to standalone
// with Angular 22.2+, non standalone components with dependencies have to be part of a Module to satisfy the AOT compiler
@NgModule({
	declarations: [TestHostComponent],
	schemas: [NO_ERRORS_SCHEMA],
})
export class TestHostModule {}

describe('ObServiceNavigationLanguagesComponent', () => {
	let component: ObServiceNavigationLanguagesComponent;
	let fixture: ComponentFixture<ObServiceNavigationLanguagesComponent>;
	let harness: ObServiceNavigationLanguagesHarness;
	let loader: HarnessLoader;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ObServiceNavigationLanguagesComponent, TestHostComponent],
			imports: [TranslatePipe, MatFormFieldModule, MatSelectModule, MatIcon],
			providers: [provideTranslateService()],
		}).compileComponents();
		const translate = TestBed.inject(TranslateService);
		translate.setTranslation('en', obliqueEn, true);
		translate.use('en');

		fixture = TestBed.createComponent(ObServiceNavigationLanguagesComponent);
		component = fixture.componentInstance;
		harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, ObServiceNavigationLanguagesHarness);
		loader = TestbedHarnessEnvironment.loader(fixture);
	});

	test('that creation works', () => {
		expect(component).toBeTruthy();
	});

	test.each<{chevronBefore: 'chevron_down' | 'chevron_up'; chevronAfter: 'chevron_down' | 'chevron_up'}>([
		{chevronBefore: 'chevron_down', chevronAfter: 'chevron_up'},
		{chevronBefore: 'chevron_up', chevronAfter: 'chevron_down'},
	])(
		`that chevron is changed from: $chevronBefore, to: $chevronAfter after calling ${ObServiceNavigationLanguagesComponent.prototype.changeChevron.name}`,
		({chevronBefore, chevronAfter}) => {
			component.chevron.set(chevronBefore);
			component.changeChevron();
			expect(component.chevron()).toBe(chevronAfter);
		}
	);

	test('that it has "ob-service-navigation-languages" class', async () => {
		const host = await harness.host();
		expect(await host.hasClass('ob-service-navigation-languages')).toBe(true);
	});

	test('that it has no screen reader only label', () => {
		expect(fixture.debugElement.query(By.css('.ob-screen-reader-only'))).toBeNull();
	});

	describe('languageChange', () => {
		beforeEach(() => {
			fixture.componentRef.setInput('languages', [
				{code: 'de', label: 'Deutsch'},
				{code: 'fr', label: 'Français'},
				{code: 'it', label: 'Italiano'},
				{code: 'en', label: 'English'},
			]);
			fixture.componentRef.changeDetectorRef.detectChanges();
		});
		test('that it emits', () => {
			const hostFixture = TestBed.createComponent(TestHostComponent);
			const hostComponent = hostFixture.componentInstance;
			const languagesComponent = hostFixture.debugElement.query(By.directive(ObServiceNavigationLanguagesComponent))
				.componentInstance as ObServiceNavigationLanguagesComponent;
			languagesComponent.changeLanguage('de');
			expect(hostComponent.languageChanges).toEqual(['de']);
		});

		test('that it announces the purpose and the selected language', () => {
			fixture.componentRef.setInput('language', 'de');
			fixture.componentRef.changeDetectorRef.detectChanges();

			const ariaLabel = fixture.debugElement.query(By.css('mat-select')).nativeElement.getAttribute('aria-label');
			expect(ariaLabel).toEqual('Language selection: Deutsch');
		});
	});

	describe('languages', () => {
		let buttons: TestElement[];
		let select: MatSelectHarness;
		let selectOptions: MatOptionHarness[];

		beforeEach(async () => {
			buttons = await harness.getLanguageButtons();
			select = await harness.getSelect(loader);
			selectOptions = await select.getOptions();
		});

		test('that it is initialized to an empty array', () => {
			expect(component.languages()).toEqual([]);
		});

		test('that it has 0 buttons', () => {
			expect(buttons.length).toBe(0);
		});

		test('that it has 0 select options', () => {
			expect(selectOptions.length).toBe(0);
		});

		describe('With some languages', () => {
			beforeEach(() => {
				fixture.componentRef.setInput('languages', [
					{code: 'de', label: 'Deutsch'},
					{code: 'fr', label: 'Français'},
					{code: 'it', label: 'Italiano'},
					{code: 'en', label: 'English'},
				]);
				fixture.componentRef.changeDetectorRef.detectChanges();
			});

			beforeEach(async () => {
				select = await harness.getSelect(loader);
				await select.open();
				selectOptions = await select.getOptions();
			});

			test('that it has 4 options', () => {
				expect(selectOptions.length).toBe(4);
			});

			describe.each(['', 'de', 'fr', 'it', 'en'])('with "%s" as language', language => {
				beforeEach(() => {
					if (language) {
						fixture.componentRef.setInput('language', language);
						fixture.componentRef.changeDetectorRef.detectChanges();
					}
				});

				describe.each([
					{index: 0, id: 'ob-language-de-option', label: 'Deutsch', active: language === 'de', text: 'DE', lang: 'de'},
					{index: 1, id: 'ob-language-fr-option', label: 'Français', active: language === 'fr', text: 'FR', lang: 'fr'},
					{index: 2, id: 'ob-language-it-option', label: 'Italiano', active: language === 'it', text: 'IT', lang: 'it'},
					{index: 3, id: 'ob-language-en-option', label: 'English', active: language === 'en', text: 'EN', lang: 'en'},
				])('select option index: $index', ({index, id, label, active, text, lang}) => {
					let selectOption: MatOptionHarness;
					let selectOptionTestElement: TestElement;
					beforeEach(async () => {
						select = await harness.getSelect(loader);
						await select.open();
						selectOptions = await select.getOptions();
						selectOption = selectOptions[index];
						selectOptionTestElement = await selectOption.host();
					});

					test.each([{className: 'ob-active', value: active}])(
						'that it has "$className" class: $value',
						async ({className, value}) => {
							expect(await selectOptionTestElement.hasClass(className)).toBe(value);
						}
					);

					test.each([
						{attribute: 'id', value: id},
						{attribute: 'aria-label', value: label},
						{attribute: 'aria-current', value: active ? 'true' : null},
						{attribute: 'lang', value: lang},
					])('that it has "$value" as "$attribute" attribute', async ({attribute, value}) => {
						expect(await selectOptionTestElement.getAttribute(attribute)).toBe(value);
					});

					test(`that it has $text as text`, async () => {
						expect(await selectOptionTestElement.text()).toEqual(text);
					});
				});
			});
		});
	});
});
