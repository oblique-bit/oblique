import {expect, test} from '@playwright/test';

const languageWidget = 'ob-service-navigation-languages';

const languages = {
	en: {label: 'Language selection: English', name: 'English'},
	fr: {label: 'Sélection de la langue : Français', name: 'Français'},
	de: {label: 'Sprachauswahl: Deutsch', name: 'Deutsch'},
	it: {label: 'Selezione della lingua: Italiano', name: 'Italiano'},
} as const;

type LanguageCode = keyof typeof languages;

const languageCodes = Object.keys(languages) as LanguageCode[];
const defaultLanguage: LanguageCode = 'en';

// the sample page renders the service navigation twice: once in the header, once in the content
test.describe('service navigation language selector', () => {
	for (const code of languageCodes) {
		const language = languages[code];

		test.describe(language.name, () => {
			test(`announces ${language.label} when the page is opened`, async ({page}) => {
				await page.goto(`/${code}/samples/service-navigation`);
				const banner = page.getByRole('banner');

				const combobox = banner.getByRole('combobox', {name: language.label});
				await expect(combobox).toHaveCount(1);
				await expect(combobox).toHaveAttribute('aria-label', language.label);

				const snapshot = await banner.locator(languageWidget).ariaSnapshot();
				expect(snapshot).toContain(`combobox "${language.label}"`);
				// a bare text node before the combobox is a screen reader only label the virtual cursor stops on
				expect(snapshot).not.toMatch(/^- text:/mu);
			});

			if (code !== defaultLanguage) {
				test(`announces ${language.label} after switching from ${languages[defaultLanguage].name}`, async ({page}) => {
					await page.goto(`/${defaultLanguage}/samples/service-navigation`);
					const banner = page.getByRole('banner');
					await banner.getByRole('combobox', {name: languages[defaultLanguage].label}).click();
					await page.getByRole('option', {name: language.name}).click();

					const combobox = banner.getByRole('combobox', {name: language.label});
					await expect(combobox).toHaveCount(1);
					await expect(combobox).toHaveAttribute('aria-label', language.label);
				});
			}
		});
	}
});
