import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	DoCheck,
	ViewEncapsulation,
	computed,
	inject,
	input,
	model,
	signal,
} from '@angular/core';
import {takeUntilDestroyed, toSignal} from '@angular/core/rxjs-interop';
import {
	ActivatedRoute,
	NavigationEnd,
	Router,
	RouterLink,
	RouterLinkActive,
	RouterModule,
	type UrlTree,
} from '@angular/router';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {filter} from 'rxjs/operators';

import {NgTemplateOutlet} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {ObLocalizePipe} from '../router/ob-localize.pipe';
import {ObNavTreeExpansion} from './nav-tree-expansion';
import {NAV_TREE_HIGHLIGHT, defaultLabelFormatterFactory, defaultPatternMatcherFactory} from './nav-tree-formatters';
import {ObNavTreeItemModel} from './nav-tree-item.model';
import {collectActiveIds, collectFilterAncestors} from './nav-tree-items';

// Re-exported so the factories stay importable from this module, as they were before they moved.
export {defaultLabelFormatterFactory, defaultPatternMatcherFactory} from './nav-tree-formatters';

@Component({
	selector: 'ob-nav-tree',
	imports: [
		RouterLink,
		MatIconModule,
		NgTemplateOutlet,
		FormsModule,
		MatInputModule,
		RouterModule,
		TranslatePipe,
		ObLocalizePipe,
	],
	templateUrl: './nav-tree.component.html',
	styleUrls: ['./nav-tree.component.scss'],
	providers: [ObLocalizePipe],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
	exportAs: 'obNavTree',
})
export class ObNavTreeComponent implements DoCheck {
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
	private readonly localize = inject(ObLocalizePipe);
	private readonly route = inject(ActivatedRoute);
	private readonly router = inject(Router);
	private readonly translate = inject(TranslateService);
	private readonly changeDetector = inject(ChangeDetectorRef);
	private readonly defaultFormatter = ObNavTreeComponent.DEFAULTS.LABEL_FORMATTER(this.translate);
	private readonly defaultPatternMatcher = defaultPatternMatcherFactory(this.translate);
	private readonly effectivePatternMatcher = computed(() => this.patternMatcher() ?? this.defaultPatternMatcher);
	private readonly navigationEnd = toSignal(
		this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)),
		{initialValue: null}
	);
	/**
	 * Items matching the current route and their ancestors. Router state is not a signal, so this recomputes on every
	 * `NavigationEnd`, when `items` or the fragment changes, and when the current language changes, because item URLs
	 * are localized.
	 */
	private readonly activeIds = computed(() => {
		this.navigationEnd();
		return collectActiveIds(this.items(), item => this.isItemActive(item));
	});
	/**
	 * Ancestors of the filter matches; the matches themselves are shown through `visible`. The default matcher calls
	 * `TranslateService.instant`, which reads the language signals of `@ngx-translate/core` 18, so this recomputes when
	 * the language changes even when `items` is not recreated.
	 */
	private readonly filterAncestors = computed(() => {
		const pattern = this.filterPattern();
		return pattern
			? collectFilterAncestors(this.items(), item => this.effectivePatternMatcher()(item, pattern))
			: new Set<ObNavTreeItemModel>();
	});
	private readonly expansion = new ObNavTreeExpansion(this.items, () => ({
		activeAncestors: this.activeIds().ancestors,
		filterAncestors: this.filterAncestors(),
	}));
	/** Suffix per id-less item, so two of them never share a DOM id. */
	private readonly idlessItemKeys = new WeakMap<ObNavTreeItemModel, number>();
	private idlessItemKeyCounter = 0;

	// TODO: remove when https://github.com/angular/angular/issues/13205
	constructor() {
		this.route.fragment.pipe(takeUntilDestroyed()).subscribe(fragment => {
			this.activeFragment.set(fragment ?? undefined);
		});
	}

	ngDoCheck(): void {
		this.expansion.adopt();
	}

	visible(item: ObNavTreeItemModel): boolean {
		return !this.filterPattern() || this.effectivePatternMatcher()(item, this.filterPattern());
	}

	/**
	 * The collapse container's DOM id. Id-bearing items key on their id; id-less ones get a stable, instance-scoped
	 * suffix, because a shared key would produce duplicate `id` attributes for every such item.
	 */
	itemKey(item: ObNavTreeItemModel): string {
		if (item.id) {
			return `${this.prefix()}-${item.id}`;
		}
		const suffix = this.idlessItemKeys.get(item) ?? ++this.idlessItemKeyCounter;
		this.idlessItemKeys.set(item, suffix);
		return `${this.prefix()}-item-${suffix}`;
	}

	isCollapsed(item: ObNavTreeItemModel): boolean {
		return this.expansion.isCollapsed(item);
	}

	/** Whether the item's route matches the current URL, fragment included. Ancestors match too (`subset`). */
	isActive(item: ObNavTreeItemModel): boolean {
		return this.activeIds().current.has(item);
	}

	/**
	 * Whether the item is active and no active item is nested below it. The template uses this for
	 * `aria-current="page"`, but it is not unique: items sharing a path are all current, and disabled items are
	 * rendered without the attribute.
	 */
	isCurrent(item: ObNavTreeItemModel): boolean {
		const {current, ancestors} = this.activeIds();
		return current.has(item) && !ancestors.has(item);
	}

	/** Toggles a branch's expansion state; a no-op for leaves, which have no expansion state. */
	toggleCollapsed(item: ObNavTreeItemModel): void {
		this.expansion.toggle(item);
	}

	/**
	 * @deprecated The template no longer uses `RouterLinkActive`. Use `isActive` for the active class or `isCurrent`
	 * for `aria-current`.
	 */
	// TODO: remove when https://github.com/angular/angular/issues/13205
	isLinkActive(rla: RouterLinkActive, item: ObNavTreeItemModel): boolean {
		const isLinkActive = rla.isActive;
		return item.fragment ? isLinkActive && this.activeFragment() === item.fragment : isLinkActive;
	}

	changeCollapsed(items: ObNavTreeItemModel[], collapsed: boolean, all = false): void {
		this.expansion.change(items, collapsed, all);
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

	/**
	 * Sets the expansion state of the branch with the given id, whether or not it is currently part of `items`.
	 */
	public setCollapsed(id: string, collapsed: boolean): void {
		this.expansion.set(id, collapsed);
	}

	private isItemActive(item: ObNavTreeItemModel): boolean {
		// `ObNavTreeItemModel` falls back to `id` for `path`; an item with neither has no route. Without this guard its
		// URL tree resolves to the current URL and it would appear active on every page.
		if (!item.path) {
			return false;
		}
		// `subset` keeps the ancestors of the active route active. Fragments are compared separately because the
		// router ignores them here.
		const active = this.router.isActive(this.getItemUrlTree(item), {
			paths: 'subset',
			queryParams: 'subset',
			fragment: 'ignored',
			matrixParams: 'ignored',
		});
		return item.fragment ? active && this.activeFragment() === item.fragment : active;
	}

	/** Localized so the URL is exactly the one the template renders. */
	private getItemUrlTree(item: ObNavTreeItemModel): UrlTree {
		const url = this.localize.transform(item.routes) ?? '/';
		const urlTree = this.router.parseUrl(url);
		urlTree.queryParams = item.queryParams ?? {};
		urlTree.fragment = item.fragment ?? null;
		return urlTree;
	}
}
