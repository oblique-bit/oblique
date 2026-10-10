import {AfterViewInit, Directive, ElementRef, OnInit, Renderer2, inject} from '@angular/core';
import {FormControlName, NgControl, NgModel} from '@angular/forms';
import {ObSchemaValidationDirective} from './schema-validation.directive';

@Directive({
	selector: '[obSchemaValidate][ngModel],[obSchemaValidate][formControlName]',
	host: {
		'[attr.aria-required]': 'required',
		class: 'ob-schema-required-validation',
	},
	exportAs: 'obSchemaRequiredValidation',
})
export class ObSchemaRequiredDirective implements AfterViewInit, OnInit {
	required: boolean;

	private readonly host = inject(ElementRef);
	private readonly renderer = inject(Renderer2);
	private readonly control = inject(NgControl, {self: true});
	private readonly schemaValidation = inject(ObSchemaValidationDirective);

	ngOnInit(): void {
		const control = this.control as NgModel | FormControlName;
		// control.path includes the control's name which is passed separately
		const path = control.path.slice(0, -1);
		this.required =
			typeof this.control.name === 'string' ? this.schemaValidation.isRequired(this.control.name, path) : false;
	}

	ngAfterViewInit(): void {
		if (this.required) {
			this.insertRequiredMarkerInLabel();
		}
	}

	// mimics the behavior of Material for required fields
	private insertRequiredMarkerInLabel(): void {
		const matFormField = this.host.nativeElement.closest('.mat-mdc-form-field');
		if (matFormField) {
			const label = matFormField.querySelector('label');
			if (label) {
				const span = this.renderer.createElement('span');
				span.setAttribute('class', 'mat-mdc-form-field-required-marker mdc-floating-label--required');
				span.setAttribute('aria-hidden', 'true');
				this.renderer.appendChild(label, span);
			}
		}
	}
}
