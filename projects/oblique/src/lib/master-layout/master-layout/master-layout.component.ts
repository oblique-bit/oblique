/* eslint-disable max-lines */
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	DOCUMENT,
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
	isDevMode,
	model,
	output,
	signal,
	viewChild,
} from '@angular/core';
import {NgOptimizedImage, NgTemplateOutlet} from '@angular/common';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {NavigationEnd, Params, Router, RouterLink, RouterOutlet} from '@angular/router';
import {TranslatePipe} from '@ngx-translate/core';
import {delay, filter, map, skip, takeUntil, tap} from 'rxjs/operators';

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
import {ObConsoleService} from '../../console/ob-console.service';
import {ObMasterLayoutFooterComponent} from '../master-layout-footer/master-layout-footer.component';
import {ObMasterLayoutHeaderComponent} from '../master-layout-header/master-layout-header.component';
import {ScrollingModule} from '@angular/cdk/scrolling';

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

	private readonly router = inject(Router);
	private readonly offCanvasService = inject(ObOffCanvasService);
	private readonly globalEventsService = inject(ObGlobalEventsService);
	private readonly document = inject(DOCUMENT);
	private readonly window = inject<ObWindow>(WINDOW);
	private readonly highContrastModeDetector = inject(HighContrastModeDetector);
	private readonly changeDetectorRef = inject(ChangeDetectorRef);
	private readonly gridBreakpoints = {
		xs: 0,
		sm: 600,
		md: 905,
		lg: 1240,
		xl: 1440,
	} as const;
	private readonly obConsole = inject(ObConsoleService);

	constructor() {
		super();

		this.handleFocusAfterNavigation();
		this.focusFragment();
		this.focusOffCanvasClose();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.collapseBreakpoint) {
			this.handleLayoutMode();
		}
	}

	ngOnInit(): void {
		this.globalEventsService.scroll$.pipe(takeUntil(this.unsubscribe)).subscribe(() => this.scrollTop());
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
		this.unsubscribe.next();
		this.unsubscribe.complete();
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
		const elementToFocus = this.getElement(elementId);
		if (!elementToFocus) {
			if (isDevMode()) {
				this.obConsole.error(
					'ObMasterLayoutComponent focusElementById() !(element instanceof Element)',
					`${elementId} does not correspond to an existing DOM element.`,
					'components/master-layout/api#ob-master-layout-focus-element-by-id-no-element'
				);
			}
			return;
		}
		const behavior = this.prefersReducedMotion() ? 'instant' : 'smooth';
		if (this.isMainFocusedInStickyLayout(elementToFocus.id)) {
			// Here the target is the already fully visible main container. The content of the container is being scrolled to the top.
			elementToFocus.scrollTo({top: 0, behavior});
		} else {
			// Here the whole page is scrolled to the target element.
			elementToFocus.scrollIntoView({behavior});
		}
		elementToFocus.focus({preventScroll: true});
		if (document.activeElement !== elementToFocus) {
			elementToFocus.setAttribute('tabindex', '-1');
			elementToFocus.focus({preventScroll: true});
			if (isDevMode()) {
				this.obConsole.info(
					'ObMasterLayoutComponent focusElementById() (document.activeElement !== element)',
					`The element: ${this.createElementDescription(elementToFocus)} is not focusable. Oblique added a tabindex in order to make it focusable.`,
					'components/master-layout/api#ob-master-layout-focus-element-by-id-not-focusable'
				);
			}
		}
	}

	private isMainFocusedInStickyLayout(id: string): boolean {
		return id === this.contentId() && this.isFooterSticky() && this.isHeaderSticky();
	}

	private createElementDescription(element: Element): string {
		const id = element.id ? `#${element.id}` : '';
		const classes = element.classList.length ? `.${Array.from(element.classList).join('.')}` : '';
		return `${element.tagName.toLowerCase()}${id}${classes}`;
	}

	private handleFocusAfterNavigation(): void {
		this.router.events
			.pipe(
				filter(routerEvent => routerEvent instanceof NavigationEnd),
				skip(1),
				takeUntil(this.unsubscribe)
			)
			.subscribe(() => {
				this.focusMainAfterNavigation();
			});
	}

	private focusMainAfterNavigation(): void {
		this.focusElementById(this.contentId());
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

	private focusFragment(): void {
		this.router.events
			.pipe(
				filter(evt => evt instanceof NavigationEnd),
				map((evt: NavigationEnd) => evt.url),
				tap(url => {
					this.route.set({
						path: (/^[^?&#]*/.exec(url) || [])[0],
						params: this.formatQueryParameters(this.extractUrlPart(url, /[?&][^#]*/)),
					});
				}),
				map(url => this.extractUrlPart(url, /#[^?&]*/)),
				filter(fragment => !!fragment)
			)
			.subscribe(fragment => {
				this.focusElementById(fragment);
			});
	}

	private extractUrlPart(url: string, regex: RegExp): string {
		// substring removes the leading #, ? or & character
		return (url.match(regex) || [])[0]?.substring(1);
	}

	private formatQueryParameters(parameters: string): Params {
		return parameters
			?.split('&')
			.map(mapParameters => mapParameters.split('='))
			.reduce((params, parameter) => ({...params, [parameter[0]]: parameter[1]}), {});
	}

	private focusOffCanvasClose(): void {
		this.offCanvasService.opened$
			.pipe(
				takeUntil(this.unsubscribe),
				filter(() => this.hasOffCanvas()),
				filter(value => value),
				delay(600) // duration of the open animation
			)
			.subscribe(() => {
				this.offCanvasClose().nativeElement.focus();
			});
	}

	private getElement(elementId: string): HTMLElement | null {
		return this.document.getElementById(elementId);
	}
}
