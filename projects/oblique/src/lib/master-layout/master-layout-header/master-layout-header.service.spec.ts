import {TestBed} from '@angular/core/testing';
import {ObMasterLayoutHeaderService} from './master-layout-header.service';
import {ObEMasterLayoutEventValues, ObIMasterLayoutEvent} from '../master-layout.model';
import {Observable, firstValueFrom} from 'rxjs';
import {first} from 'rxjs/operators';
import {ObMasterLayoutConfig} from '../master-layout.config';
import {ObEQualityOfAuthentication} from '../../service-navigation/service-navigation.model';

describe('ObMasterLayoutHeaderService', () => {
	let service: ObMasterLayoutHeaderService;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [
				ObMasterLayoutHeaderService,
				{
					provide: ObMasterLayoutConfig,
					useValue: {
						header: {
							isCustom: false,
							isSmall: false,
							isSticky: false,
							serviceNavigation: {},
						},
					},
				},
			],
		});
		service = TestBed.inject(ObMasterLayoutHeaderService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});

	describe('configEvents$', () => {
		it('should expose a configEvents$ observable', () => {
			expect(service.configEvents$ instanceof Observable).toBe(true);
		});
	});

	describe('loginState$', () => {
		it('should expose a loginState$ observable', () => {
			expect(service.loginState$ instanceof Observable).toBe(true);
		});
	});

	describe('qualityOfAuthentication$', () => {
		it('should expose a qualityOfAuthentication$ observable', () => {
			expect(service.qualityOfAuthentication$ instanceof Observable).toBe(true);
		});
	});

	describe('logoutUrl$', () => {
		it('should expose a logoutUrl$ observable', () => {
			expect(service.logoutUrl$ instanceof Observable).toBe(true);
		});
	});

	describe('emitLoginState', () => {
		it('should emit the given state through loginState$', async () => {
			const loginState = firstValueFrom(service.loginState$);
			service.emitLoginState('SA');
			expect(await loginState).toBe('SA');
		});
	});

	describe('emitQualityOfAuthentication', () => {
		it('should emit the given quality through qualityOfAuthentication$', async () => {
			await new Promise<void>(done => {
				service.qualityOfAuthentication$.subscribe(qualityOfAuthentication => {
					expect(qualityOfAuthentication).toBe(ObEQualityOfAuthentication.NORMAL);
					done();
				});
				service.emitQualityOfAuthentication(ObEQualityOfAuthentication.NORMAL);
			});
		});
	});

	describe('emitLogoutUrl', () => {
		it('should emit the given URL through logoutUrl$', async () => {
			const logoutUrl = firstValueFrom(service.logoutUrl$);
			service.emitLogoutUrl('http://logout');
			expect(await logoutUrl).toBe('http://logout');
		});
	});

	testSetter('isCustom', 'HEADER_IS_CUSTOM');
	testSetter('isSmall', 'HEADER_IS_SMALL');
	testSetter('isSticky', 'HEADER_IS_STICKY');

	describe('serviceNavigationConfiguration', () => {
		it('should expose an empty signal', () => {
			expect(service.serviceNavigationConfiguration()).toEqual({});
		});

		it('should update top-level properties', () => {
			service.updateServiceNavigationConfiguration({displayInfo: true});
			expect(service.serviceNavigationConfiguration()).toEqual({displayInfo: true});
		});

		it('should update configuration properties', () => {
			service.updateServiceNavigationConfiguration({infoDescription: 'blabla'});
			expect(service.serviceNavigationConfiguration()).toEqual({infoDescription: 'blabla'});
		});

		it('should update nested contact properties without replacing the configuration', () => {
			service.updateServiceNavigationConfiguration({
				infoDescription: 'description',
				infoContact: {email: 'info@example.com', phone: '+41123456789'},
			});

			service.updateServiceNavigationConfiguration({infoContact: {email: undefined}});

			expect(service.serviceNavigationConfiguration()).toEqual({
				infoDescription: 'description',
				infoContact: {email: undefined, phone: '+41123456789'},
			});
		});

		it('should update top-level properties and merge nested contact properties', () => {
			service.updateServiceNavigationConfiguration({infoContact: {email: 'info@example.com'}});

			service.updateServiceNavigationConfiguration({
				displayInfo: true,
				infoContact: {phone: '+41123456789'},
			});

			expect(service.serviceNavigationConfiguration()).toEqual({
				displayInfo: true,
				infoContact: {email: 'info@example.com', phone: '+41123456789'},
			});
		});
	});

	function testSetter(property: string, enumValue: string): void {
		describe(property, () => {
			it('should return false', () => {
				expect(service[property]).toBe(false);
			});

			describe('when given a value', () => {
				let event: ObIMasterLayoutEvent;
				beforeEach(async () => {
					const configEvent = firstValueFrom(service.configEvents$.pipe(first()));
					service[property] = true;
					event = await configEvent;
				});

				it(`should emit a ${enumValue} event`, () => {
					expect(event.name).toBe(ObEMasterLayoutEventValues[enumValue]);
				});

				it('should emit a value', () => {
					expect(event.value).toBe(true);
				});
			});
		});
	}
});
