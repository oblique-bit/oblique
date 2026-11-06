import {ChangeDetectionStrategy, Component} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {Subject} from 'rxjs';
import {ObGlobalEventsService} from '../global-events/global-events.service';
import {ObAriaMenuButtonDirective} from './aria-menu-button.directive';

@Component({
	imports: [ObAriaMenuButtonDirective],
	template: `<div obAriaMenuButton="test"></div>`,
	changeDetection: ChangeDetectionStrategy.Eager,
})
class TestComponent {}

describe(ObAriaMenuButtonDirective.name, () => {
	let component: TestComponent;
	let fixture: ComponentFixture<TestComponent>;
	let element: HTMLElement;
	let directive: ObAriaMenuButtonDirective;
	const mock = {
		click$: new Subject(),
	};

	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [TestComponent, ObAriaMenuButtonDirective],
			providers: [{provide: ObGlobalEventsService, useValue: mock}],
		});

		fixture = TestBed.createComponent(TestComponent);
		fixture.detectChanges();
		component = fixture.componentInstance;
		const debugElement = fixture.debugElement.query(By.directive(ObAriaMenuButtonDirective));
		element = debugElement.nativeElement;
		directive = debugElement.injector.get(ObAriaMenuButtonDirective);
	});

	describe('component', () => {
		it('should create an instance', () => {
			expect(component).toBeTruthy();
		});

		it('should have an aria-expanded property', () => {
			expect(element.getAttribute('aria-expanded')).toBe('false');
		});

		it('should have an aria-controls property', () => {
			expect(element.getAttribute('aria-controls')).toBe('test');
		});

		it('should expand on click', () => {
			element.click();
			fixture.detectChanges();
			expect(element.getAttribute('aria-expanded')).toBe('true');
		});

		it('should close on escape', () => {
			element.dispatchEvent(new KeyboardEvent('Escape'));
			fixture.detectChanges();
			expect(element.getAttribute('aria-expanded')).toBe('false');
		});
	});

	describe('directive', () => {
		it('should create an instance', () => {
			expect(directive).toBeTruthy();
		});

		it('should have a target property', () => {
			expect(directive.target()).toBe('test');
		});

		it('should have an active property', () => {
			expect(directive.active).toBe(false);
		});

		it('should close on escape', () => {
			directive.active = true;

			directive.onEscape();

			expect(directive.active).toBeUndefined();
		});

		describe('should toggle active on click', () => {
			beforeEach(() => {
				directive.active = false;
				directive.onClick();
			});

			it('should set active to true', () => {
				expect(directive.active).toBe(true);
			});

			it('should set active to undefined with another click', () => {
				directive.onClick();
				expect(directive.active).toBe(false);
			});

			it('should set active to undefined with an outside click', () => {
				mock.click$.next({});
				fixture.detectChanges();
				expect(directive.active).toBe(false);
			});

			it('should ignore keyboard events from a button', () => {
				const event = new KeyboardEvent('keyup', {key: 'Enter'});
				Object.defineProperty(event, 'target', {value: document.createElement('button')});
				directive.active = false;

				directive.onClick(event);

				expect(directive.active).toBe(false);
			});
		});
	});
});
