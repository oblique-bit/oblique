import {isDevMode} from '@angular/core';
import {ObNavTreeItemModel} from './nav-tree-item.model';

/** Visits branches only: expansion state does not exist for leaves. */
export function walkBranches(items: ObNavTreeItemModel[], action: (item: ObNavTreeItemModel) => void): void {
	items.forEach(item => {
		if (item.items) {
			action(item);
			walkBranches(item.items, action);
		}
	});
}

export function findItemById(items: ObNavTreeItemModel[], id: string): ObNavTreeItemModel | undefined {
	for (const item of items) {
		if (item.id === id) {
			return item;
		}
		const nested = item.items ? findItemById(item.items, id) : undefined;
		if (nested) {
			return nested;
		}
	}
	return undefined;
}

export interface ObNavTreeActiveIds {
	current: Set<ObNavTreeItemModel>;
	ancestors: Set<ObNavTreeItemModel>;
}

export function collectActiveIds(
	items: ObNavTreeItemModel[],
	isActive: (item: ObNavTreeItemModel) => boolean
): ObNavTreeActiveIds {
	const current = new Set<ObNavTreeItemModel>();
	const ancestors = new Set<ObNavTreeItemModel>();
	const visit = (list: ObNavTreeItemModel[], trail: ObNavTreeItemModel[]): void => {
		list.forEach(item => {
			if (isActive(item)) {
				current.add(item);
				trail.forEach(ancestor => void ancestors.add(ancestor));
			}
			if (item.items) {
				visit(item.items, [...trail, item]);
			}
		});
	};
	visit(items, []);
	return {current, ancestors};
}

/** Collects the ancestors of the matches, not the matches themselves. */
export function collectFilterAncestors(
	items: ObNavTreeItemModel[],
	matches: (item: ObNavTreeItemModel) => boolean
): Set<ObNavTreeItemModel> {
	const ancestors = new Set<ObNavTreeItemModel>();
	const visit = (list: ObNavTreeItemModel[]): boolean =>
		list.reduce((anyVisible, item) => {
			const childVisible = item.items ? visit(item.items) : false;
			if (childVisible) {
				ancestors.add(item);
			}
			return anyVisible || childVisible || matches(item);
		}, false);
	visit(items);
	return ancestors;
}

/** Rejects duplicate ids in development; skipped in production because it walks the whole tree on every change. */
export function validateItemIds(items: ObNavTreeItemModel[]): void {
	if (isDevMode()) {
		const ids = new Set<string>();
		const duplicates = new Set<string>();
		const visit = (list: ObNavTreeItemModel[]): void => {
			list.forEach(item => {
				if (item.id) {
					if (ids.has(item.id)) {
						duplicates.add(item.id);
					} else {
						ids.add(item.id);
					}
				}
				if (item.items) {
					visit(item.items);
				}
			});
		};
		visit(items);
		if (duplicates.size > 0) {
			throw new Error(`ObNavTreeComponent: item ids must be unique (duplicates: ${[...duplicates].join(', ')})`);
		}
	}
}

/** Adopts `collapsed` writes on known instances; replacement instances with the same id are only recorded. */
export function adoptMirroredCollapsed(
	items: ObNavTreeItemModel[],
	mirrored: WeakMap<ObNavTreeItemModel, boolean>,
	onChange: (id: string, collapsed: boolean) => void
): void {
	walkBranches(items, item => {
		if (item.id) {
			const collapsed = item.collapsed ?? true;
			const known = mirrored.get(item);
			if (known === undefined) {
				mirrored.set(item, collapsed);
			} else if (known !== collapsed) {
				mirrored.set(item, collapsed);
				onChange(item.id, collapsed);
			}
		}
	});
}
