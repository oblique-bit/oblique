import {Pipe, type PipeTransform} from '@angular/core';

@Pipe({
	name: 'toBeDefined',
})
export class ToBeDefined implements PipeTransform {
	transform(value: string | null): string {
		return value === null ? `<abbr title="To Be Defined">TBD</abbr>` : value;
	}
}
