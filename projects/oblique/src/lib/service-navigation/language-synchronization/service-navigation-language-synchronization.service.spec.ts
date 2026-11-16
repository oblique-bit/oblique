import {TestBed} from '@angular/core/testing';
import {of} from 'rxjs';
import {TranslateService} from '@ngx-translate/core';
import type {Mock} from 'vitest';
import {ObServiceNavigationLanguageSynchronizationService} from './service-navigation-language-synchronization.service';
import {ObServiceNavigationLanguageSynchronizationApiService} from '../api/service-navigation-language-synchronization-api.service';
import {provideObliqueTestingConfiguration} from '../../utilities';
import {ObEQualityOfAuthentication} from '../service-navigation.model';

describe('ObServiceNavigationLanguageSynchronizationService', () => {
	let service: ObServiceNavigationLanguageSynchronizationService;
	let translateService: TranslateService;
	const fakeApiService = {
		synchronizeLanguage: vi.fn(() => of()),
	};

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [
				provideObliqueTestingConfiguration(),
				ObServiceNavigationLanguageSynchronizationService,
				{provide: ObServiceNavigationLanguageSynchronizationApiService, useValue: fakeApiService},
			],
		});

		service = TestBed.inject(ObServiceNavigationLanguageSynchronizationService);
		service.qualityOfAuthentication = ObEQualityOfAuthentication.STRONG;
		translateService = TestBed.inject(TranslateService);
		translateService.use(`de`);
		vi.spyOn(translateService, 'use');
		vi.clearAllMocks();
	});

	it('should have shouldSynchronize initially set to false', () => {
		expect(service.shouldSynchronize).toBe(false);
	});

	describe('initialize', () => {
		const rootUrl = 'test-root-url';

		it('should skip the first language change and not synchronize when shouldSynchronize is false', () => {
			service.initialize(rootUrl);

			translateService.use('en');
			translateService.use('fr');

			expect(fakeApiService.synchronizeLanguage).not.toHaveBeenCalled();
		});

		it.each([ObEQualityOfAuthentication.ANONYMOUS, ObEQualityOfAuthentication.WEAK])(
			'should skip language synchronization when quality of authentication is %s',
			qualityOfAuthentication => {
				service.shouldSynchronize = true;
				service.qualityOfAuthentication = qualityOfAuthentication;
				service.initialize(rootUrl);

				translateService.use('en');
				translateService.use('fr');

				expect(fakeApiService.synchronizeLanguage).not.toHaveBeenCalled();
			}
		);

		it.each([
			ObEQualityOfAuthentication.NORMAL,
			ObEQualityOfAuthentication.VERIFIED,
			ObEQualityOfAuthentication.STRONG,
			ObEQualityOfAuthentication.VERY_STRONG,
		])('should synchronize the language when quality of authentication is %s', qualityOfAuthentication => {
			service.shouldSynchronize = true;
			service.qualityOfAuthentication = qualityOfAuthentication;
			service.initialize(rootUrl);

			translateService.use('en');
			translateService.use('fr');

			expect(fakeApiService.synchronizeLanguage).toHaveBeenCalled();
		});

		it('should skip first language change synchronization when shouldSynchronize is true', () => {
			service.shouldSynchronize = true;

			service.initialize(rootUrl);
			translateService.use('en');
			translateService.use('fr');
			translateService.use('de');
			expect(fakeApiService.synchronizeLanguage).toHaveBeenNthCalledWith(2, rootUrl);
		});

		it('should not synchronize when shouldSynchronize is set to false after first real synchronization', () => {
			service.initialize(rootUrl);
			service.shouldSynchronize = true;

			translateService.use('en');
			translateService.use('fr');
			service.shouldSynchronize = false;
			translateService.use('de');

			expect(fakeApiService.synchronizeLanguage).toHaveBeenNthCalledWith(1, rootUrl);
		});
	});

	describe('setLanguage', () => {
		it('should call change the language when shouldSynchronize is true, language is provided and different of the current one', () => {
			const newLanguage = 'fr';
			service.shouldSynchronize = true;
			translateService.use('de');

			service.setLanguage(newLanguage);

			expect(translateService.use).toHaveBeenCalledWith(newLanguage);
		});

		it('should not call PAMS when language change', () => {
			const newLanguage = 'fr';
			service.initialize('test-root-url');
			translateService.use('en');
			service.shouldSynchronize = true;

			service.setLanguage(newLanguage);

			expect(fakeApiService.synchronizeLanguage).not.toHaveBeenCalled();
		});

		it('should not change the language when shouldSynchronize is false', () => {
			(translateService.use as Mock).mockClear();
			service.shouldSynchronize = false;

			service.setLanguage('fr');

			expect(translateService.use).not.toHaveBeenCalled();
		});

		it('should not change the language when language is undefined', () => {
			(translateService.use as Mock).mockClear();
			service.shouldSynchronize = true;

			service.setLanguage(undefined);

			expect(translateService.use).not.toHaveBeenCalled();
		});

		it('should not change the language when language is the same as current language', () => {
			service.setLanguage('de');
			(translateService.use as Mock).mockClear();
			service.shouldSynchronize = true;

			service.setLanguage('de');

			expect(translateService.use).not.toHaveBeenCalled();
		});

		it('should not change the language when language is not supported', () => {
			service.setLanguage('de');
			(translateService.use as Mock).mockClear();
			service.shouldSynchronize = true;

			service.setLanguage('ru');

			expect(translateService.use).not.toHaveBeenCalled();
		});
	});
});
