import {TranslateService} from '@ngx-translate/core';
import {ObNavTreeItemModel} from './nav-tree-item.model';

/** CSS class wrapping the text matched by the filter, exposed through `ObNavTreeComponent.DEFAULTS.HIGHLIGHT`. */
export const NAV_TREE_HIGHLIGHT = 'ob-pattern-highlight';

/** Escapes the characters that are significant to `RegExp` so a user filter is always matched literally. */
const ESCAPE_PATTERN = /[.*+?^@${}()|[\]\\]/g;

export function defaultPatternMatcherFactory(
	translate: TranslateService
): (item: ObNavTreeItemModel, pattern?: string) => boolean {
	const matcher = (item: ObNavTreeItemModel, pattern = ''): boolean => {
		const text = pattern.replace(ESCAPE_PATTERN, '\\$&');
		const label = translate.instant(item.label, item.labelParams);
		const match = new RegExp(text, 'gi').test(label);
		// A branch matches when one of its descendants matches, so filtering reveals whole subtrees.
		const childMatch = (item.items || []).some(subItem => matcher(subItem, text.replace(/\\/g, '')));
		return match || childMatch;
	};
	return matcher;
}

export function defaultLabelFormatterFactory(
	translate: TranslateService
): (item: ObNavTreeItemModel, filterPattern?: string) => string {
	// noinspection UnnecessaryLocalVariableJS because this will result in a build error
	const formatter = (item: ObNavTreeItemModel, filterPattern?: string): string => {
		const pattern = (filterPattern || '').replace(ESCAPE_PATTERN, '\\$&');
		const label: string = translate.instant(item.label, item.labelParams);
		// The label is rendered with `innerHTML`, so the match is wrapped in a class instead of being sanitized away.
		return pattern
			? label.replace(new RegExp(pattern, 'ig'), text => `<span class="${NAV_TREE_HIGHLIGHT}">${text}</span>`)
			: label;
	};

	return formatter;
}
