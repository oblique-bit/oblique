import {ChangeDetectionStrategy, Component} from '@angular/core';
import {type CodeExample, CodeExamples} from '../../code-examples.model';
import {IdPipe} from '../../../shared/id/id.pipe';

import {CodeExampleComponent} from '../../code-example/code-example.component';
import {LocalizeExamplePreviewComponent} from '../localize/previews/default/localize-pipe-example-preview.component';

@Component({
	selector: 'app-code-example-localize',
	imports: [IdPipe, CodeExampleComponent],
	templateUrl: '../../code-examples.component.html',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocalizeCodeExamplesComponent extends CodeExamples {
	readonly componentId = 'localize-examples';
	readonly previews: CodeExample[] = [
		{
			component: LocalizeExamplePreviewComponent,
			idParts: ['default', 'localize'],
			title: 'Link to Stackblitz Example',
		},
	];
}
