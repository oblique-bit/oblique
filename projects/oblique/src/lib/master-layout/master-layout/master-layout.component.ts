import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	DOCUMENT,
	DestroyRef,
	DoCheck,
	ElementRef,
	OnChanges,
	OnDestroy,
	OnInit,
	SimpleChanges,
	TemplateRef,
	ViewEncapsulation,
	WritableSignal,
	computed,
	contentChild,
	contentChildren,
	inject,
	input,
	model,
	output,
	signal,
	viewChild,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {NgOptimizedImage, NgTemplateOutlet} from '@angular/common';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {NavigationEnd, NavigationSkipped, Params, Router, RouterLink, RouterOutlet} from '@angular/router';
import {TranslatePipe} from '@ngx-translate/core';
import {delay, filter, map, takeUntil} from 'rxjs/operators';
import {ObButtonModule} from '../../button/button.module';
import {ObNotificationComponent} from '../../notification/notification.component';
import {ObOffCanvasModule} from '../../off-canvas/off-canvas.module';
import {ObLocalizePipe} from '../../router/ob-localize.pipe';
import {ObScrollingModule} from '../../scrolling/scrolling.module';
import {ObSpinnerComponent} from '../../spinner/spinner.component';
import {appVersion} from '../../version';
import {WINDOW} from '../../window/window.provider';
import {ObWindow} from '../../window/window.provider.model';
import {ObICollapseBreakpoints, ObIDynamicSkipLink, ObINavigationLink, ObISkipLink} from '../master-layout.model';
import {ObOffCanvasService} from '../../off-canvas/off-canvas.service';
import {Subject, fromEvent, startWith} from 'rxjs';
import {ObGlobalEventsService} from '../../global-events/global-events.service';
import {HighContrastMode, HighContrastModeDetector} from '@angular/cdk/a11y';
import {MasterLayoutComponentBase} from './master-layout-component-base';
import {ObMasterLayoutFocusService} from './helper/master-layout-focus.service';
import {ObMasterLayoutFooterComponent} from '../master-layout-footer/master-layout-footer.component';
import {ObMasterLayoutHeaderComponent} from '../master-layout-header/master-layout-header.component';
import {ScrollingModule} from '@angular/cdk/scrolling';
import {ObUrlService} from './helper/url.service';

const defaultCollapseBreakpoint = 'md';

@Component({
	selector: 'ob-master-layout',
	imports: [
		MatButtonModule,
		MatIconModule,
		MatTooltipModule,
		NgOptimizedImage,
		NgTemplateOutlet,
		ObButtonModule,
		ObLocalizePipe,
		ObMasterLayoutFooterComponent,
		ObMasterLayoutHeaderComponent,
		ObNotificationComponent,
		ObOffCanvasModule,
		ObScrollingModule,
		ObSpinnerComponent,
		RouterLink,
		RouterOutlet,
		ScrollingModule,
		TranslatePipe,
	],
	templateUrl: './master-layout.component.html',
	styleUrls: [
		'./master-layout.component.scss',
		'./master-layout-cover.component.scss',
		'./master-layout-offcanvas.component.scss',
		'./master-layout-accessibility.component.scss',
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
	host: {
		'[class.ob-layout-collapsed]': 'isLayoutCollapsed()',
		'[class.ob-layout-expanded]': 'isLayoutExpanded()',
		'[class.ob-has-cover]': 'hasCover()',
		'[class.ob-has-layout]': 'hasLayout()',
		'[class.ob-has-max-width]': 'hasMaxWidth()',
		'[class.ob-header-expanded]': 'isMenuOpened()',
		'[class.ob-no-navigation]': 'noNavigation()',
		'[class.ob-off-canvas]': 'hasOffCanvas()',
		'[class.ob-master-layout-scrolling]': 'isScrolling()',
		class: 'ob-master-layout',
		'ob-version': appVersion,
	},
	exportAs: 'obMasterLayout',
})
export class ObMasterLayoutComponent
	extends MasterLayoutComponentBase
	implements OnInit, DoCheck, OnDestroy, OnChanges
{
	readonly contentId = signal('content');
	readonly route: WritableSignal<{
		path: string | undefined;
		params: Params | undefined;
	}> = signal({path: '', params: undefined});
	readonly hasHighContrast = signal(false);
	readonly navigation = model<ObINavigationLink[]>([]);
	/** @deprecated since Oblique 16. Will be removed in Oblique 17. Use `navigationChange` instead. */
	readonly navigationChanged = output<ObINavigationLink[]>();
	readonly skipLinks = input<ObISkipLink[] | ObIDynamicSkipLink[]>([]);
	readonly collapseBreakpoint = input<ObICollapseBreakpoints>(defaultCollapseBreakpoint);
	readonly version = input<string>();
	readonly isLayoutCollapsed = signal(false);
	readonly isLayoutExpanded = signal(true);
	readonly isScrolling = signal(false);
	readonly prefersReducedMotion = signal(false);
	readonly obLogo = contentChild<TemplateRef<unknown>>('obHeaderLogo');
	readonly headerControlTemplates = contentChildren<TemplateRef<unknown>>('obHeaderControl');
	readonly headerMobileControlTemplates = contentChildren<TemplateRef<unknown>>('obHeaderMobileControl');
	readonly footerLinkTemplates = contentChildren<TemplateRef<HTMLLinkElement>>('obFooterLink');
	readonly offCanvasClose = viewChild('offCanvasClose', {read: ElementRef});
	readonly main = viewChild<ElementRef<HTMLElement>>('main');
	readonly wrapper = viewChild<ElementRef<HTMLElement>>('wrapper');
	readonly skipLinksInternal = computed(() =>
		this.skipLinks().map((skipLink, index: number) => ({...skipLink, accessKey: index + this.staticSkipLinks()}))
	);
	private readonly unsubscribeMediaQuery = new Subject<void>();
	private navigationLength: number;

	private readonly staticSkipLinks = computed(() => (!this.noNavigation() && this.navigation()?.length ? 2 : 1));
	private readonly destroyRef = inject(DestroyRef);
	private readonly router = inject(Router);
	private readonly offCanvasService = inject(ObOffCanvasService);
	private readonly globalEventsService = inject(ObGlobalEventsService);
	private readonly document = inject(DOCUMENT);
	private readonly window = inject<ObWindow>(WINDOW);
	private readonly highContrastModeDetector = inject(HighContrastModeDetector);
	private readonly changeDetectorRef = inject(ChangeDetectorRef);
	private readonly masterLayoutFocusService = inject(ObMasterLayoutFocusService);
	private readonly urlService = inject(ObUrlService);
	private readonly gridBreakpoints = {
		xs: 0,
		sm: 600,
		md: 905,
		lg: 1240,
		xl: 1440,
	} as const;

	constructor() {
		super();

		this.handleFocusAfterNavigation();
		this.focusOffCanvasClose();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.collapseBreakpoint) {
			this.handleLayoutMode();
		}
	}

	ngOnInit(): void {
		this.globalEventsService.scroll$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.scrollTop());
		this.hasHighContrast.set(this.isInHighContrastMode());
		// this avoids re-executing handleLayoutMode if it has already been done in ngOnChanges
		this.handleLayoutMode();
		this.prefersReducedMotion.set(this.window.matchMedia(`(prefers-reduced-motion: reduce)`).matches === true);
	}

	ngDoCheck(): void {
		const navigation = this.navigation();
		if (navigation?.length !== this.navigationLength) {
			this.navigationLength = navigation.length;
			this.masterLayout.navigation.refresh();
		}
	}

	ngOnDestroy(): void {
		this.unsubscribeMediaQuery.next();
		this.unsubscribeMediaQuery.complete();
	}

	/** @deprecated since Oblique 16. Will be removed in Oblique 17.
	 *
	 * Use the `navigation` model with `[(navigation)]`
	 * or update it with `navigation.set(...)` instead.
	 */
	emitNavigation(navigation: ObINavigationLink[]): void {
		this.navigationChanged.emit(navigation);
	}

	scrollTop(element?: HTMLElement): void {
		const scrollTop =
			element?.scrollTop ??
			(this.window.pageYOffset || this.document.documentElement.scrollTop || this.document.body.scrollTop || 0);
		if (this.isScrolling() !== scrollTop > 0) {
			this.isScrolling.set(scrollTop > 0);
		}
	}

	focusElementById(elementId: string): void {
		const behavior = this.prefersReducedMotion() ? 'instant' : 'smooth';
		const mainFocusedInStickyLayout = this.isMainFocusedInStickyLayout(elementId);
		this.masterLayoutFocusService.determineFocus(elementId, behavior, mainFocusedInStickyLayout);
	}

	private isMainFocusedInStickyLayout(id: string): boolean {
		return id === this.contentId() && this.isFooterSticky() && this.isHeaderSticky();
	}

	private handleFocusAfterNavigation(): void {
		this.router.events
			.pipe(
				filter(
					(routerEvent): routerEvent is NavigationEnd | NavigationSkipped =>
						routerEvent instanceof NavigationEnd || routerEvent instanceof NavigationSkipped
				),
				map((routerEvent, index) => ({routerEvent, isInitialNavigation: index === 0})),
				takeUntilDestroyed(this.destroyRef)
			)
			.subscribe(({routerEvent, isInitialNavigation}) => this.focusAfterNavigation(routerEvent, isInitialNavigation));
	}

	private focusAfterNavigation(routerEvent: NavigationEnd | NavigationSkipped, isInitialNavigation: boolean): void {
		this.setRoute(routerEvent.url);
		const fragment = this.urlService.extractUrlPart(routerEvent.url, /#[^?&]*/);
		if (fragment) {
			this.focusElementById(fragment);
			return;
		}
		if (routerEvent instanceof NavigationSkipped) {
			// a skipped navigation without a fragment is not a focus request
			return;
		}
		if (!isInitialNavigation) {
			this.focusElementById(this.contentId());
		}
	}

	private setRoute(url: string): void {
		this.route.set({
			path: (/^[^?&#]*/.exec(url) || [])[0],
			params: this.urlService.formatQueryParameters(this.urlService.extractUrlPart(url, /[?&][^#]*/)),
		});
	}

	private handleLayoutMode(): void {
		this.unsubscribeMediaQuery.next();
		const mediaQuery = this.window.matchMedia(`(min-width: ${this.gridBreakpoints[this.collapseBreakpoint()]}px)`);
		fromEvent(mediaQuery as MediaQueryList, 'change')
			.pipe(
				map((event: MediaQueryListEvent) => event.matches),
				startWith(mediaQuery.matches),
				takeUntil(this.unsubscribeMediaQuery)
			)
			.subscribe(isLayoutExpanded => {
				this.isLayoutExpanded.set(isLayoutExpanded);
				this.isLayoutCollapsed.set(!isLayoutExpanded);
				this.changeDetectorRef.markForCheck();
			});
	}

	private isInHighContrastMode(): boolean {
		const currentHighContrastMode: HighContrastMode = this.highContrastModeDetector.getHighContrastMode();
		return currentHighContrastMode === HighContrastMode.WHITE_ON_BLACK;
	}

	private focusOffCanvasClose(): void {
		this.offCanvasService.opened$
			.pipe(
				takeUntilDestroyed(this.destroyRef),
				filter(() => this.hasOffCanvas()),
				filter(value => value),
				delay(600) // duration of the open animation
			)
			.subscribe(() => {
				this.offCanvasClose().nativeElement.focus();
			});
	}
}
