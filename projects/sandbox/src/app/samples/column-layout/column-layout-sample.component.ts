import {ChangeDetectionStrategy, Component} from '@angular/core';
import type {ObTColumnState} from '@oblique/oblique';

@Component({
	selector: 'sb-column-layout-sample',
	standalone: false,
	templateUrl: './column-layout-sample.component.html',
	changeDetection: ChangeDetectionStrategy.Eager,
})
export class ColumnLayoutSampleComponent {
	left: ObTColumnState = 'OPENED';
	right: ObTColumnState = 'OPENED';
	noLayout = false;
	wider = false;
	overflow = false;

	protected isDisabled(optionValue: ObTColumnState, controlValue: ObTColumnState): boolean {
		return optionValue !== 'NONE' && controlValue !== 'NONE' && optionValue !== controlValue;
	}
}
