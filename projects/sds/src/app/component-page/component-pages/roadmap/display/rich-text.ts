import {Pipe, type PipeTransform} from '@angular/core';

@Pipe({
	name: 'richText',
})
export class RichText implements PipeTransform {
	/*
	 * AI GENERATED CODE: This snippet was produced or modified by AI. Review it carefully before relying on it.
	 * Model: GLM 5.3 Flash
	 * Prompt: escape html special characters before turning newlines and paired backticks into markup
	 */
	transform(value: string): string {
		const escaped = value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

		return escaped.replaceAll('\n', '<br>').replace(/`(?<code>.*?)`/gu, `<code>$<code></code>`);
	}
}
