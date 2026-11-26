import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {MatTooltip} from '@angular/material/tooltip';
import {RouterModule} from '@angular/router';
import {Subject} from 'rxjs';
import {ObMasterLayoutFooterComponent} from './master-layout-footer.component';
import {provideObliqueTestingConfiguration} from '../../utilities';
import {ObMasterLayoutService} from '../master-layout.service';
import {ObMasterLayoutConfig} from '../master-layout.config';
import {ObEMasterLayoutEventValues, ObIMasterLayoutEvent} from '../master-layout.model';
import {ObLocalizePipe} from '../../router/ob-localize.pipe';
import {TranslatePipe} from '@ngx-translate/core';
import {OB_HAS_LANGUAGE_IN_URL} from '../../language/language.provider';

describe('ObMasterLayoutFooterComponent', () => {
	let component: ObMasterLayoutFooterComponent;
	let fixture: ComponentFixture<ObMasterLayoutFooterComponent>;
	const mockMasterLayoutService = {
		footer: {configEvents$: new Subject<ObIMasterLayoutEvent>()},
	};

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [
				ObMasterLayoutFooterComponent,
				RouterModule.forRoot([{path: '**', component: ObMasterLayoutFooterComponent}]),
				ObLocalizePipe,
				TranslatePipe,
			],
			providers: [
				provideObliqueTestingConfiguration(),
				{provide: ObMasterLayoutService, useValue: mockMasterLayoutService},
				{
					provide: ObMasterLayoutConfig,
					useValue: {homePageRoute: 'home', footer: {isCustom: false}, locale: {locales: ['en']}},
				},
				{provide: OB_HAS_LANGUAGE_IN_URL, useValue: true},
			],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ObMasterLayoutFooterComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should have ob-master-layout-footer class', () => {
		expect(fixture.debugElement.nativeElement.classList.contains('ob-master-layout-footer')).toBe(true);
	});

	describe('version tooltip', () => {
		const getTooltipMessage = (): string => {
			const version = fixture.debugElement.query(By.css('.ob-footer-version'));
			return version.injector.get(MatTooltip).message;
		};

		beforeEach(() => {
			fixture.componentRef.setInput('version', '16.0.5');
		});

		it('should use the configured tooltip on the displayed version', () => {
			fixture.componentRef.setInput('versionTooltip', '11.11.11');
			fixture.detectChanges();
			expect(getTooltipMessage()).toBe('11.11.11');
		});

		it('should fall back to the default translation key when no tooltip is provided', () => {
			fixture.detectChanges();
			expect(getTooltipMessage()).toBe('i18n.oblique.footer.version');
		});

		it('should fall back to the default translation key when the tooltip is empty', () => {
			fixture.componentRef.setInput('versionTooltip', '');
			fixture.detectChanges();
			expect(getTooltipMessage()).toBe('i18n.oblique.footer.version');
		});
	});

	describe('isCustom', () => {
		it('should be defined', () => {
			expect(component.isCustom()).toBe(false);
		});

		it('should be updated with the service', () => {
			mockMasterLayoutService.footer.configEvents$.next({
				name: ObEMasterLayoutEventValues.FOOTER_IS_CUSTOM,
				value: true,
			});
			expect(component.isCustom()).toBe(true);
		});
	});
});
