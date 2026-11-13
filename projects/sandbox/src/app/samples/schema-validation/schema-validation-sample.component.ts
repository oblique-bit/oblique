import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {type AbstractControl, FormControl, FormGroup, type ValidationErrors, type ValidatorFn} from '@angular/forms';
import {ObSchemaValidationService} from '@oblique/oblique/schema-validation';
import {of} from 'rxjs';

@Component({
	selector: 'sb-schema-validation',
	standalone: false,
	templateUrl: './schema-validation-sample.component.html',
	styleUrl: './schema-validation-sample.component.scss',
	changeDetection: ChangeDetectionStrategy.Eager,
})
export class SchemaValidationSampleComponent {
	text: string | undefined;
	number: number | undefined;
	firstName: string | undefined;
	lastName: string | undefined;

	materialTestForm = new FormGroup({
		dateField: new FormControl<Date | string | number | null>(null),
		textField: new FormControl<string | null>(''),
	});

	formData = new FormGroup({
		text: new FormControl<string | null>(null),
		number: new FormControl<number | null>(null),
		name: new FormGroup({
			firstName: new FormControl<string | null>(null),
			lastName: new FormControl<string | null>(null),
		}),
	});

	schema$ = of({
		title: 'SampleSchemaSampleValidation',
		type: 'object',
		required: ['text', 'number', 'date'],
		properties: {
			text: {
				type: 'string',
				minLength: 3,
				maxLength: 64,
			},
			number: {
				type: 'number',
				minimum: 1,
				maximum: 10000000,
			},
			date: {
				type: ['object', 'string', 'number'],
				format: 'date-time',
			},
			name: {
				type: 'object',
				required: ['firstName', 'lastName'],
				properties: {
					firstName: {
						type: 'string',
						minLength: 2,
					},
					lastName: {
						type: 'string',
						minLength: 2,
					},
				},
			},
		},
	});
	private readonly schemaValidation = inject(ObSchemaValidationService);

	constructor() {
		this.initMaterialForm();
	}

	private initMaterialForm(): void {
		this.schema$.subscribe(schema => {
			const schemaValidatorInstance = this.schemaValidation.compileSchema(schema);

			this.materialTestForm.controls.dateField.setValidators([
				schemaValidatorInstance.getValidator('date'),
				this.dateBeforeNowValidator(),
			]);

			this.materialTestForm.controls.textField.setValidators([schemaValidatorInstance.getValidator('text')]);
		});
	}

	private dateBeforeNowValidator(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null =>
			new Date(control.value).getTime() < Date.now() ? {invalidDateMin: {value: new Date().toDateString()}} : null;
	}
}
