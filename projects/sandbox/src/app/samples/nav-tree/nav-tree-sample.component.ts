import {ChangeDetectionStrategy, Component, type Signal, computed, inject, signal} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {toSignal} from '@angular/core/rxjs-interop';
import {ObNavTreeItemModel} from '@oblique/oblique';
import {map} from 'rxjs';

@Component({
	selector: 'sb-nav-tree-sample',
	standalone: false,
	templateUrl: './nav-tree-sample.component.html',
	styleUrl: './nav-tree-sample.component.scss',
	changeDetection: ChangeDetectionStrategy.Eager,
})
export class NavTreeSampleComponent {
	public readonly items: Signal<ObNavTreeItemModel[]>;
	public readonly idless = signal(false);

	public filter = {
		pattern: null,
		clear: (): void => {
			this.filter.pattern = null;
		},
	};
	public hasEmbeddedFilter = false;
	private readonly revision = signal(0);
	private readonly idlessItems = signal<ObNavTreeItemModel[] | null>(null);
	private readonly route = inject(ActivatedRoute);
	private readonly disabledOverrides = signal<ReadonlyMap<string, boolean>>(new Map());
	private readonly routeItems = toSignal(
		this.route.data.pipe(map(data => data.sample.navTree.items.map((item: object) => new ObNavTreeItemModel(item)))),
		{initialValue: []}
	);

	constructor() {
		this.items = computed(() => {
			this.revision(); // a model mutation alone does not reach the OnPush tree, so revisions refresh the array
			return this.idless() ? [...(this.idlessItems() ?? [])] : this.applyDisabledOverrides(this.routeItems());
		});
	}

	setDisabled(index: number): void {
		const item = this.items()[index];
		this.disabledOverrides.update(overrides => new Map(overrides).set(item.id, !item.disabled));
	}

	setIdless(idless: boolean): void {
		if (idless && !this.idlessItems()) {
			this.idlessItems.set(createIdlessItems());
		}
		this.idless.set(idless);
	}

	/** Mirrors consumers that expand a branch by writing to the model instance (BFS-IOP, EMS). */
	setTreeItem2Collapsed(collapsed: boolean): void {
		const item = findNavItem(this.items(), 'tree-item-2');
		if (item) {
			item.collapsed = collapsed;
			this.revision.update(revision => revision + 1);
		}
	}

	/** Mirrors consumers that load children lazily and reveal them by writing to the parent model. */
	loadChildrenForTreeItem1(): void {
		const item = findNavItem(this.items(), 'tree-item-1');
		if (item && !item.items) {
			item.items = [new ObNavTreeItemModel({id: 'tree-item-1-1', label: 'Tree item 1.1', path: 'lazy'})];
			item.collapsed = false;
			this.revision.update(revision => revision + 1);
		}
	}

	expandFirstBranch(): void {
		const [branch] = this.items();
		if (branch) {
			branch.collapsed = false;
			this.revision.update(revision => revision + 1);
		}
	}

	private applyDisabledOverrides(items: ObNavTreeItemModel[]): ObNavTreeItemModel[] {
		const overrides = this.disabledOverrides();
		// The resolver recreates the models on a language switch, so the sample-owned overrides are applied here:
		return items.map(item => {
			const disabled = overrides.get(item.id);
			if (disabled !== undefined) {
				item.disabled = disabled;
			}
			return item;
		});
	}
}

function findNavItem(items: ObNavTreeItemModel[], id: string): ObNavTreeItemModel | undefined {
	for (const item of items) {
		if (item.id === id) {
			return item;
		}
		const nested = item.items ? findNavItem(item.items, id) : undefined;
		if (nested) {
			return nested;
		}
	}
	return undefined;
}

/** Mirrors consumers whose tree models carry no id (BFS_SIS shared tree-navigation service). */
function createIdlessItems(): ObNavTreeItemModel[] {
	return [
		new ObNavTreeItemModel({
			id: '',
			label: 'Id-less branch',
			items: [{id: '', label: 'Id-less leaf', path: 'tree-item-1'}],
		}),
	];
}
