import {ChangeDetectionStrategy, Component, type OnInit, inject} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {ObErrorMessagesModule} from '@oblique/oblique';
// Since Oblique 16.0.0, schema validation is a secondary entry point because AJV requires `unsafe-eval`.
import {ObSchemaValidationModule} from '@oblique/oblique/schema-validation';

@Component({
	selector: 'app-schema-validation-example-reactive-form-preview',
	imports: [MatInputModule, ReactiveFormsModule, ObSchemaValidationModule, ObErrorMessagesModule],
	templateUrl: './schema-validation-example-reactive-form-preview.component.html',
	changeDetection: ChangeDetectionStrategy.Eager,
})
export class SchemaValidationExampleReactiveFormPreviewComponent implements OnInit {
	schema = {
		title: 'SampleSchemaValidation',
		type: 'object',
		required: [],
		properties: {
			name: {
				type: 'object',
				required: ['firstName', 'lastName'],
				properties: {
					firstName: {
						type: 'string',
						minLength: 2,
						maxLength: 30,
					},
					lastName: {
						type: 'string',
						minLength: 2,
						maxLength: 30,
					},
				},
			},
			age: {
				type: 'number',
				minimum: 18, // 18 is included, 17 is the first invalid value
				exclusiveMaximum: 120, // 120 is not included, max is 119
			},
		},
	};
	nameFormGroup: FormGroup;

	private readonly formBuilder: FormBuilder = inject(FormBuilder);

	ngOnInit(): void {
		this.nameFormGroup = this.formBuilder.group({
			name: new FormGroup({
				firstName: new FormControl(''),
				lastName: new FormControl(''),
			}),
			age: new FormControl(18),
		});
	}
}
