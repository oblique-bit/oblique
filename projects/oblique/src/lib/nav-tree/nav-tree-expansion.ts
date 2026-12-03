import {Signal, WritableSignal, linkedSignal, signal} from '@angular/core';
import {ObNavTreeItemModel} from './nav-tree-item.model';
import {adoptMirroredCollapsed, findItemById, validateItemIds, walkBranches} from './nav-tree-items';

/** Branches that have to stay open because they lead to the active route or to a filter match. */
export interface ObNavTreeOpenBranches {
	/** Ancestors of the items matching the current route. */
	activeAncestors: Set<ObNavTreeItemModel>;
	/** Ancestors of the items matching the filter; the matches themselves are handled by `visible`. */
	filterAncestors: Set<ObNavTreeItemModel>;
}

/**
 * Owns the expansion state of a nav tree, independently of routing and filtering.
 *
 * Precedence, highest first:
 * 1. a filter match force-opens its ancestors;
 * 2. an explicit user decision (toggle, `changeCollapsed`, `setCollapsed`);
 * 3. the route opens the branches leading to the active item;
 * 4. the `collapsed` value of the first model instance seen for an id.
 *
 * `collapsed` is still written back to the models for subclasses and own templates that read it. The component reads
 * it back only when seeding the first value for an id, when `adopt` picks up writes made on known instances, and as
 * the fallback for items without an id; for id-bearing items the maps above are authoritative.
 */
export class ObNavTreeExpansion {
	/** Seed per id, captured the first time that id is seen. Replacement instances do not update it. */
	private readonly initialCollapsed: WritableSignal<Map<string, boolean>>;
	/** User decisions, by id. Outlives `items` replacements and unknown ids. */
	private readonly explicitCollapsed = signal<ReadonlyMap<string, boolean>>(new Map());
	/** Last `collapsed` value seen on each known model instance, used to detect external writes. */
	private readonly mirroredCollapsed = new WeakMap<ObNavTreeItemModel, boolean>();

	constructor(
		private readonly items: Signal<ObNavTreeItemModel[]>,
		private readonly openBranches: () => ObNavTreeOpenBranches
	) {
		// `linkedSignal` keeps the previous seed map, so only ids seen for the first time are recorded. This is what
		// makes recreating `items` (as the docs require) preserve the expansion state.
		this.initialCollapsed = linkedSignal({
			source: this.items,
			computation: (currentItems, previous) => this.seedInitial(currentItems, previous?.value),
		});
	}

	isCollapsed(item: ObNavTreeItemModel): boolean {
		// Filtering is the one transient exception to "explicit wins": a match force-opens its ancestors while the
		// pattern is active. The explicit map is not touched, so clearing the filter restores the user's choice.
		if (this.openBranches().filterAncestors.has(item)) {
			return false;
		}
		const explicit = item.id ? this.explicitCollapsed().get(item.id) : undefined;
		if (explicit !== undefined) {
			return explicit;
		}
		// Auto-open is not sticky: a branch that no longer leads to the active item falls back to the initial value.
		if (this.openBranches().activeAncestors.has(item)) {
			return false;
		}
		// Items without an id cannot be keyed, so they keep the model-driven behaviour: they are only as stable as
		// the instances they live in.
		return (item.id ? this.initialCollapsed().get(item.id) : undefined) ?? item.collapsed ?? true;
	}

	toggle(item: ObNavTreeItemModel): void {
		// Leaves have no expansion state. Without this guard every navigation click would write a meaningless entry
		// into the explicit map, which would then preempt route-derived expansion if the item ever gains children.
		if (!item.items) {
			return;
		}
		this.store(item, !this.isCollapsed(item));
	}

	set(id: string, collapsed: boolean): void {
		this.explicitCollapsed.update(state => new Map(state).set(id, collapsed));
		const item = findItemById(this.items(), id);
		if (item) {
			this.mirror(item, collapsed);
		}
	}

	/** Applies a decision to every branch of the given list, recursively when `all` is set. */
	change(items: ObNavTreeItemModel[], collapsed: boolean, all = false): void {
		const updates = new Map<string, boolean>();
		const collect = (list: ObNavTreeItemModel[]): void => {
			list
				.filter(item => item.items)
				.forEach(item => {
					if (item.id) {
						updates.set(item.id, collapsed);
					}
					this.mirror(item, collapsed);
					if (all && item.items) {
						collect(item.items);
					}
				});
		};
		collect(items);
		if (updates.size > 0) {
			this.explicitCollapsed.update(state => new Map([...state, ...updates]));
		}
	}

	/** Picks up `collapsed` writes made directly on known model instances (see {@link adoptMirroredCollapsed}). */
	adopt(): void {
		adoptMirroredCollapsed(this.items(), this.mirroredCollapsed, (id, collapsed) =>
			this.explicitCollapsed.update(state => new Map(state).set(id, collapsed))
		);
	}

	private seedInitial(items: ObNavTreeItemModel[], previous?: Map<string, boolean>): Map<string, boolean> {
		validateItemIds(items);
		const collapsed = new Map(previous ?? []);
		walkBranches(items, item => {
			if (item.id && !collapsed.has(item.id)) {
				collapsed.set(item.id, item.collapsed ?? true);
			}
		});
		return collapsed;
	}

	private store(item: ObNavTreeItemModel, collapsed: boolean): void {
		if (item.id) {
			this.explicitCollapsed.update(state => new Map(state).set(item.id, collapsed));
		}
		this.mirror(item, collapsed);
	}

	/** Mirrors the state into the model for subclasses and own templates; see the class doc for when it is read back. */
	private mirror(item: ObNavTreeItemModel, collapsed: boolean): void {
		item.collapsed = collapsed;
		this.mirroredCollapsed.set(item, collapsed);
	}
}
