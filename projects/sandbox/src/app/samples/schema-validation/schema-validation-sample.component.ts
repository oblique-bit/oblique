import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {
	type AbstractControl,
	FormControl,
	FormGroup,
	type NgForm,
	type ValidationErrors,
	type ValidatorFn,
} from '@angular/forms';
import {ObNotificationService} from '@oblique/oblique';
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
	number: string | undefined;
	firstName: string | undefined;
	lastName: string | undefined;

	materialTestForm = new FormGroup({
		dateField: new FormControl<Date | string | number | null>(null),
		textField: new FormControl<string | null>(''),
	});

	selectOptions = [
		{label: 'Aaa', value: 'aaa'},
		{label: 'Bbb', value: 'bbb'},
		{label: 'Ccc', value: 'ccc'},
		{label: 'Ddd', value: 'ddd'},
		{label: 'Eee', value: 'eee'},
		{label: 'Invalid-1', value: 'invalid-1'},
		{label: 'Invalid-2', value: 'invalid-2'},
		{label: 'Invalid-3', value: 'invalid-3'},
	];

	formData = new FormGroup({
		text: new FormControl<string | null>(null),
		number: new FormControl<number | null>(null),
		integer: new FormControl<number | null>(null),
		date: new FormControl<Date | string | number | null>(null),
		select: new FormControl<string | null>(null),
		textarea: new FormControl<string | null>(null),
		name: new FormGroup({
			firstName: new FormControl<string | null>(null),
			lastName: new FormControl<string | null>(null),
			address: new FormGroup({
				street: new FormControl<string | null>(null),
				number: new FormControl<number | null>(null),
			}),
		}),
	});

	schema$ = of({
		title: 'SampleSchemaSampleValidation',
		type: 'object',
		required: ['text', 'number', 'date', 'select', 'time'],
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
			integer: {
				type: 'integer',
				minimum: 1,
				maximum: 100,
			},
			date: {
				type: ['object', 'string', 'number'],
				format: 'date-time',
			},
			time: {
				format: 'date-time',
				type: ['object', 'string'],
			},
			select: {
				type: 'string',
				enum: ['aaa', 'bbb', 'ccc', 'ddd', 'eee'],
			},
			textarea: {
				type: 'string',
				minLength: 5,
				maxLength: 140,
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
					address: {
						type: 'object',
						required: ['street', 'number'],
						properties: {
							street: {type: 'string'},
							number: {type: 'integer'},
						},
					},
				},
			},
		},
	});
	private readonly schemaValidation = inject(ObSchemaValidationService);
	private readonly notification = inject(ObNotificationService);

	constructor() {
		this.initMaterialForm();
	}

	check(form?: NgForm): void {
		if ((form || this.formData).valid) {
			this.notification.success('Congratulations, your data is valid!');
		} else {
			this.notification.warning('Oops, your data does not look to be valid!');
		}
	}

	reset(form?: NgForm): void {
		(form || this.formData).reset();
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
		return (control: AbstractControl): ValidationErrors =>
			new Date(control.value).getTime() < Date.now() ? {invalidDateMin: {value: new Date().toDateString()}} : null;
	}
}
