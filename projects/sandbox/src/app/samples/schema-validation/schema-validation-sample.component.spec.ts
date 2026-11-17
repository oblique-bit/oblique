import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {TranslatePipe} from '@ngx-translate/core';
import {provideObliqueTestingConfiguration} from '@oblique/oblique';
import {SchemaValidationSampleComponent} from './schema-validation-sample.component';

describe(SchemaValidationSampleComponent.name, () => {
	let component: SchemaValidationSampleComponent;
	let fixture: ComponentFixture<SchemaValidationSampleComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [TranslatePipe, FormsModule, ReactiveFormsModule],
			declarations: [SchemaValidationSampleComponent],
			providers: [provideObliqueTestingConfiguration()],
			schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SchemaValidationSampleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should reject dates before today', () => {
		const dateField = component.materialTestForm.get('dateField');

		dateField.setValue(new Date(Date.now() - 86_400_000).toISOString());

		expect(dateField.errors.invalidDateMin).toBeDefined();
	});

	it('should accept dates after today', () => {
		const dateField = component.materialTestForm.get('dateField');

		dateField.setValue(new Date(Date.now() + 86_400_000).toISOString());

		expect(dateField.errors).toBeNull();
	});
});
