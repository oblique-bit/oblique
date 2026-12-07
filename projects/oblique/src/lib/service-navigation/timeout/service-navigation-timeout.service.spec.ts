import {TestBed} from '@angular/core/testing';
import {BrowserModule} from '@angular/platform-browser';
import {ObServiceNavigationTimeoutService} from './service-navigation-timeout.service';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {ObServiceNavigationService} from '../service-navigation.service';
import {WINDOW} from '../../window/window.provider';
import {BehaviorSubject, of} from 'rxjs';
import Cookies from 'js-cookie';
import {ObServiceNavigationTimeoutCookieActivityService} from './service-navigation-timeout-cookie-activity.service';
import {ObServiceNavigationTimeoutRedirectorService} from './service-navigation-timeout-redirector.service';
import {ObServiceNavigationTimeoutCookieService} from './service-navigation-timeout-cookie.service';
import {ObEPamsEnvironment, ObEQualityOfAuthentication} from '../service-navigation.model';
import {ObServiceNavigationTimeoutApiService} from '../api/service-navigation-timeout-api.service';
import {ObServiceNavigationTimeoutReturnUrlService} from './service-navigation-timeout-return-url.service';

vi.useFakeTimers();
describe('ServiceNavigationTimeout', () => {
	let service: ObServiceNavigationTimeoutService;
	const fakeLogoutUrl = 'http://fakeLogoutUrl.com';
	const fakeRootUrl = 'https://eportal.admin.ch';
	const fakeWindow = {location: {href: fakeRootUrl}, setInterval: window.setInterval};
	const getLoginStateEmitter = new BehaviorSubject<string>('');
	const fakeHeaderService = {
		getLogoutUrl$: vi.fn(() => of(fakeLogoutUrl)),
		getLoginState$: () => getLoginStateEmitter.asObservable(),
	};
	const validCookieTime = '999999999999999';
	const expiredCookieTime = '0';

	const logoutCookieName = 'eportal-logout';
	const timeoutCookieName = 'eportal-timeout';
	const pamsLastRefreshCookieName = 'pams-last-refresh';
	const eportalLastUserActivityCookieName = 'eportal-last-user-activity';
	const logoutReminderCookieName = 'eportal-logout-reminder';

	const fakeRedirectorService = {
		redirectOrEmit: vi.fn(),
		shouldRedirect: vi.fn(() => true),
		logoutCookieName,
	};
	const fakeApiService = {
		refreshPamsToken: vi.fn(() => of()),
	};
	const fakeCookieService = {
		deleteCookie: vi.fn(() => of()),
		setShortCookie: vi.fn(() => of()),
		setCookie: vi.fn(() => of()),
	};

	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [BrowserModule],
			providers: [
				provideHttpClientTesting(),
				ObServiceNavigationTimeoutService,
				{provide: ObServiceNavigationService, useValue: fakeHeaderService},
				{
					provide: ObServiceNavigationTimeoutCookieActivityService,
					useValue: {activityCookieName: eportalLastUserActivityCookieName, initialize: vi.fn()},
				},
				{provide: ObServiceNavigationTimeoutRedirectorService, useValue: fakeRedirectorService},
				{provide: ObServiceNavigationTimeoutApiService, useValue: fakeApiService},
				ObServiceNavigationTimeoutReturnUrlService,
				ObServiceNavigationTimeoutCookieService,
				{provide: WINDOW, useValue: fakeWindow},
			],
		});
		TestBed.overrideProvider(ObServiceNavigationTimeoutCookieService, {useValue: fakeCookieService});

		fakeCookieService.deleteCookie.mockClear();
		fakeRedirectorService.redirectOrEmit.mockClear();
		fakeWindow.location.href = fakeRootUrl;

		Cookies.remove(logoutCookieName);
		Cookies.remove(timeoutCookieName);
		Cookies.remove(pamsLastRefreshCookieName);
		Cookies.remove(eportalLastUserActivityCookieName);
		Cookies.remove(logoutReminderCookieName);
		vi.clearAllTimers();
	});

	describe('With service initialised in the beforeEach', () => {
		beforeEach(() => {
			service = TestBed.inject(ObServiceNavigationTimeoutService);
			service.qualityOfAuthentication = ObEQualityOfAuthentication.STRONG;
			service.logoutUrl = fakeLogoutUrl;
			service.rootUrl = fakeRootUrl;
			service.initialize(ObEPamsEnvironment.DEV);
			getLoginStateEmitter.next('OK');
		});

		it('create an instance', () => {
			expect(service).toBeTruthy();
		});

		it('should initialize only once', () => {
			const activityCookieService = TestBed.inject(ObServiceNavigationTimeoutCookieActivityService);

			service.initialize(ObEPamsEnvironment.DEV);

			expect(activityCookieService.initialize).toHaveBeenCalledTimes(1);
		});

		describe('User not logged in', () => {
			beforeEach(() => {
				service.qualityOfAuthentication = ObEQualityOfAuthentication.ANONYMOUS;
			});

			it('should not be redirected', () => {
				Cookies.set(pamsLastRefreshCookieName, expiredCookieTime);
				Cookies.set(eportalLastUserActivityCookieName, expiredCookieTime);
				vi.advanceTimersByTime(5000);
				expect(fakeRedirectorService.redirectOrEmit).not.toHaveBeenCalled();
			});
		});

		describe('Inactive User', () => {
			describe('PAMS cookie is expired', () => {
				it('should logout with timeout', () => {
					Cookies.set(pamsLastRefreshCookieName, expiredCookieTime);
					Cookies.set(eportalLastUserActivityCookieName, expiredCookieTime);
					vi.advanceTimersByTime(5000);
					expect(fakeRedirectorService.redirectOrEmit).toHaveBeenCalledWith(fakeLogoutUrl);
				});
			});

			describe('PAMS cookie is valid', () => {
				it('should do nothing', () => {
					Cookies.set(pamsLastRefreshCookieName, validCookieTime);
					Cookies.set(eportalLastUserActivityCookieName, expiredCookieTime);
					vi.advanceTimersByTime(5000);
					expect(fakeApiService.refreshPamsToken).not.toHaveBeenCalled();
				});
			});
		});

		describe('Active User', () => {
			describe('PAMS cookie is expired', () => {
				it('should logout refresh cookie', () => {
					Cookies.set(pamsLastRefreshCookieName, expiredCookieTime);
					Cookies.set(eportalLastUserActivityCookieName, validCookieTime);
					vi.advanceTimersByTime(5000);
					expect(fakeApiService.refreshPamsToken).toHaveBeenCalledWith(fakeRootUrl);
				});
			});
		});

		describe('setCookieDetector()', () => {
			describe('logout cookie appear', () => {
				beforeEach(() => {
					vi.advanceTimersByTime(1000);
					Cookies.set(logoutCookieName, '');
					vi.advanceTimersByTime(1000);
				});

				it('should redirect only once', () => {
					expect(fakeRedirectorService.redirectOrEmit).toHaveBeenCalledTimes(1);
				});
				it('should redirect with timeout', () => {
					expect(fakeRedirectorService.redirectOrEmit.mock.calls[0][0]).toContain('logout=true');
				});
			});

			describe('logout cookie appear but checkCookie is false', () => {
				it('should not redirect', () => {
					fakeRedirectorService.shouldRedirect.mockReturnValue(false);
					vi.advanceTimersByTime(1000);
					Cookies.set(logoutCookieName, '');
					vi.advanceTimersByTime(1000);

					expect(fakeRedirectorService.redirectOrEmit).toHaveBeenCalledTimes(0);
				});
			});

			describe('timeout cookie appear', () => {
				beforeEach(() => {
					vi.advanceTimersByTime(1000);
					Cookies.set(timeoutCookieName, '');
					vi.advanceTimersByTime(1000);
				});

				it('should redirect only once', () => {
					expect(fakeRedirectorService.redirectOrEmit).toHaveBeenCalledTimes(1);
				});
				it('should redirect with timeout', () => {
					expect(fakeRedirectorService.redirectOrEmit.mock.calls[0][0]).toContain('timeout=true');
				});
			});
		});
	});

	// Cookies.get works only if we set the cookies before the service instantiation.
	describe('redirectAfterLogout', () => {
		const newUrl = 'https://eportal.admin.ch';
		beforeEach(() => {
			Cookies.set(logoutReminderCookieName, newUrl);
			service = TestBed.inject(ObServiceNavigationTimeoutService);
			service.initialize(ObEPamsEnvironment.DEV);
			service.qualityOfAuthentication = ObEQualityOfAuthentication.STRONG;
			vi.advanceTimersByTime(10000);
		});

		it('should redirect when the eportal-logout-reminder cookie exist', () => {
			expect(fakeWindow.location.href).toBe(newUrl);
		});

		it('should remove the cookie eportal-logout-reminder before the redirection', () => {
			expect(fakeCookieService.deleteCookie).toHaveBeenCalledTimes(1);
		});
	});

	describe('redirectAfterLogout with unsafe url', () => {
		// eslint-disable-next-line no-script-url
		const unsafeUrl = 'javascript:alert("XSS")';
		beforeEach(() => {
			Cookies.set(logoutReminderCookieName, unsafeUrl);
			service = TestBed.inject(ObServiceNavigationTimeoutService);
			service.initialize(ObEPamsEnvironment.DEV);
			service.qualityOfAuthentication = ObEQualityOfAuthentication.STRONG;
			vi.advanceTimersByTime(10000);
		});

		it('should sanitize the url', () => {
			expect(fakeWindow.location.href).toBe(`unsafe:${unsafeUrl}`);
		});
	});
});
