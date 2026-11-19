import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	ViewEncapsulation,
	computed,
	inject,
	input,
	model,
	signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, RouterLink, RouterLinkActive, RouterModule} from '@angular/router';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';

import {NgTemplateOutlet} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {ObLocalizePipe} from '../router/ob-localize.pipe';
import {NAV_TREE_HIGHLIGHT, defaultLabelFormatterFactory, defaultPatternMatcherFactory} from './nav-tree-formatters';
import {ObNavTreeItemModel} from './nav-tree-item.model';

// Re-exported so the factories stay importable from this module, as they were before they moved.
export {defaultLabelFormatterFactory, defaultPatternMatcherFactory} from './nav-tree-formatters';

@Component({
	selector: 'ob-nav-tree',
	imports: [
		RouterLinkActive,
		RouterLink,
		MatIconModule,
		NgTemplateOutlet,
		FormsModule,
		MatIconModule,
		MatInputModule,
		RouterModule,
		TranslatePipe,
		ObLocalizePipe,
	],
	templateUrl: './nav-tree.component.html',
	styleUrls: ['./nav-tree.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
	exportAs: 'obNavTree',
})
export class ObNavTreeComponent {
	static DEFAULTS = {
		HIGHLIGHT: NAV_TREE_HIGHLIGHT,
		LABEL_FORMATTER: defaultLabelFormatterFactory,
	};

	readonly formatter = computed<(item: ObNavTreeItemModel, filterPattern?: string) => string>(
		() => this.labelFormatter() ?? this.defaultFormatter
	);
	readonly activeFragment = signal<string | undefined>(undefined); // TODO: remove when https://github.com/angular/angular/issues/13205
	readonly items = input<ObNavTreeItemModel[]>([]);
	readonly prefix = input('nav-tree');
	readonly hasFilter = input(false);
	readonly filterPattern = model<string>();
	readonly labelFormatter = input<(item: ObNavTreeItemModel, filterPattern?: string) => string>();
	readonly treeAriaLabelledBy = input<string>();
	readonly treeAriaLabel = input<string>();
	readonly patternMatcher = input<(item: ObNavTreeItemModel, pattern?: string) => boolean>();
	private readonly changeDetector = inject(ChangeDetectorRef);
	private readonly route = inject(ActivatedRoute);
	private readonly translate = inject(TranslateService);
	private readonly defaultFormatter = ObNavTreeComponent.DEFAULTS.LABEL_FORMATTER(this.translate);
	private readonly defaultPatternMatcher = defaultPatternMatcherFactory(this.translate);
	private readonly effectivePatternMatcher = computed(() => this.patternMatcher() ?? this.defaultPatternMatcher);

	// TODO: remove when https://github.com/angular/angular/issues/13205
	constructor() {
		this.route.fragment.pipe(takeUntilDestroyed()).subscribe(fragment => {
			this.activeFragment.set(fragment ?? undefined);
		});
	}

	visible(item: ObNavTreeItemModel): boolean {
		return !this.filterPattern() || this.effectivePatternMatcher()(item, this.filterPattern());
	}

	itemKey(item: ObNavTreeItemModel): string {
		return `${this.prefix()}-${item.id}`;
	}

	// TODO: remove when https://github.com/angular/angular/issues/13205
	isLinkActive(rla: RouterLinkActive, item: ObNavTreeItemModel): boolean {
		const isLinkActive = rla.isActive;
		return item.fragment ? isLinkActive && this.activeFragment() === item.fragment : isLinkActive;
	}

	changeCollapsed(items: ObNavTreeItemModel[], collapsed: boolean, all = false): void {
		items
			.filter(item => item.items)
			.forEach((item: ObNavTreeItemModel) => {
				item.collapsed = collapsed;
				if (all) {
					this.changeCollapsed(item.items, collapsed, all);
				}
			});
	}

	// Public API:
	public collapseAll(): void {
		this.changeCollapsed(this.items(), true, true);
		this.changeDetector.markForCheck();
	}

	public expandAll(): void {
		this.changeCollapsed(this.items(), false, true);
		this.changeDetector.markForCheck();
	}
}
