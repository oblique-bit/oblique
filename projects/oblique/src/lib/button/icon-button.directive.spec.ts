import {ChangeDetectionStrategy, Component, DebugElement, Directive} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatButtonModule} from '@angular/material/button';
import {By} from '@angular/platform-browser';
import {MatIcon, MatIconModule} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {ObIconButtonDirective} from './icon-button.directive';
import {ObConsoleService} from '../console/ob-console.service';

@Directive({
	selector: '[obButton]',
	hostDirectives: [ObIconButtonDirective],
})
export class ButtonTestDirective {}
@Component({
	selector: 'ob-test-icon-button',
	imports: [MatButtonModule, ButtonTestDirective, MatIcon, MatTooltip],
	template: '<button type="button" obButton mat-icon-button matTooltip="tooltip"><mat-icon svgIcon="help" /></button>',
	changeDetection: ChangeDetectionStrategy.Eager,
})
class ButtonTestComponent {}

@Component({
	selector: 'ob-test-icon-button-disabled-tooltip',
	imports: [MatButtonModule, ButtonTestDirective, MatIcon, MatTooltip],
	template:
		'<button type="button" obButton mat-icon-button matTooltip="tooltip" [matTooltipDisabled]="true"><mat-icon svgIcon="help" /></button>',
	changeDetection: ChangeDetectionStrategy.Eager,
})
class ButtonWithDisabledTooltipComponent {}

const {state} = vi.hoisted(() => ({state: {isDevModeEnabled: true}}));

vi.mock('@angular/core', async () => {
	const angularCore = await vi.importActual<typeof import('@angular/core')>('@angular/core');
	// eslint-disable-next-line prefer-object-spread
	return Object.assign({}, angularCore, {
		isDevMode: vi.fn().mockImplementation(() => state.isDevModeEnabled),
	});
});

describe(ObIconButtonDirective.name, () => {
	let directive: ObIconButtonDirective;
	let fixture: ComponentFixture<ButtonTestComponent>;
	let button: DebugElement;
	let obConsoleService: ObConsoleService;

	describe.each([
		{mode: 'dev', isDevMode: true, warning: 'presence'},
		{mode: 'prod', isDevMode: false, warning: 'absence'},
	])('$mode mode', ({isDevMode, warning}) => {
		beforeEach(async () => {
			state.isDevModeEnabled = isDevMode;
			TestBed.resetTestingModule();
			await TestBed.configureTestingModule({
				imports: [MatButtonModule, ButtonTestComponent, MatIconModule],
			}).compileComponents();
		});

		afterEach(() => {
			vi.clearAllMocks();
		});

		describe('without tooltip', () => {
			beforeEach(() => {
				fixture = TestBed.overrideComponent(ButtonTestComponent, {
					set: {template: '<button type="button" obButton mat-icon-button><mat-icon svgIcon="help" /></button>'},
				}).createComponent(ButtonTestComponent);
				button = fixture.debugElement.query(By.directive(ObIconButtonDirective));
				directive = button.injector.get(ObIconButtonDirective);
				obConsoleService = TestBed.inject(ObConsoleService);
				vi.spyOn(obConsoleService, 'warn');
				fixture.detectChanges();
			});

			test('directive creation', () => {
				expect(directive).toBeDefined();
			});

			test(`missing tooltip warning ${warning}`, () => {
				if (isDevMode) {
					expect(obConsoleService.warn).toHaveBeenCalledWith(
						'ObIconButtonDirective ensureVisibleText()',
						'The following button lacks visible text. For improved usability and accessibility, consider adding a tooltip to clarify its purpose.',
						'components/button/api#ob-icon-button-ensure-visible-text',
						button.nativeElement
					);
				} else {
					expect(obConsoleService.warn).not.toHaveBeenCalled();
				}
			});
		});

		describe('with tooltip', () => {
			beforeEach(() => {
				fixture = TestBed.createComponent(ButtonTestComponent);
				button = fixture.debugElement.query(By.directive(ObIconButtonDirective));
				directive = button.injector.get(ObIconButtonDirective);
				fixture.detectChanges();
			});

			test('directive creation', () => {
				expect(directive).toBeDefined();
			});

			test('no missing tooltip warning', () => {
				expect(obConsoleService.warn).not.toHaveBeenCalled();
			});

			test('aria-labelledby value', () => {
				expect(button.attributes['aria-labelledby'].startsWith('cdk-describedby-message')).toBe(true);
			});

			test('aria-describedby absence', () => {
				expect(button.attributes['aria-describedby']).toBeUndefined();
			});
		});

		describe('with tooltip and aria-describedby', () => {
			beforeEach(() => {
				fixture = TestBed.overrideComponent(ButtonTestComponent, {
					set: {
						template:
							'<button type="button" obButton mat-icon-button aria-describedby="my-id" matTooltip="tooltip"><mat-icon svgIcon="help" /></button>',
					},
				}).createComponent(ButtonTestComponent);
				button = fixture.debugElement.query(By.directive(ObIconButtonDirective));
				directive = button.injector.get(ObIconButtonDirective);
				fixture.detectChanges();
			});

			test('directive creation', () => {
				expect(directive).toBeDefined();
			});

			test('no missing tooltip warning', () => {
				expect(obConsoleService.warn).not.toHaveBeenCalled();
			});

			test('aria-labelledby value', () => {
				expect(button.attributes['aria-labelledby'].startsWith('cdk-describedby-message')).toBe(true);
			});

			test('aria-describedby value', () => {
				expect(button.attributes['aria-describedby']).toBe('my-id');
			});
		});

		describe('with disabled tooltip and a custom aria-describedby', () => {
			beforeEach(() => {
				fixture = TestBed.createComponent(ButtonWithDisabledTooltipComponent);
				button = fixture.debugElement.query(By.directive(ObIconButtonDirective));
				directive = button.injector.get(ObIconButtonDirective);
				fixture.detectChanges();
			});

			test('directive creation', () => {
				expect(directive).toBeDefined();
			});

			test('keeps a custom aria-labelledby when no tooltip id is created', async () => {
				button.nativeElement.setAttribute('aria-describedby', 'my-id');
				await fixture.whenStable();
				fixture.detectChanges();

				expect(button.nativeElement.getAttribute('aria-labelledby')).toBeNull();
			});

			test('keeps a custom aria-describedby when no tooltip id is created', async () => {
				button.nativeElement.setAttribute('aria-describedby', 'my-id');
				await fixture.whenStable();
				fixture.detectChanges();

				expect(button.nativeElement.getAttribute('aria-describedby')).toBe('my-id');
			});
		});
	});
});
