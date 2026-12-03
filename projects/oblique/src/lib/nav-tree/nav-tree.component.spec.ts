import {ChangeDetectorRef, Component, DebugElement, NO_ERRORS_SCHEMA, signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {ActivatedRoute, Router, RouterLinkActive, RouterModule, RouterOutlet, type Routes} from '@angular/router';
import {TranslateService} from '@ngx-translate/core';
import {BehaviorSubject} from 'rxjs';
import {ObNavTreeItemModel} from './nav-tree-item.model';
import {ObNavTreeComponent, defaultPatternMatcherFactory} from './nav-tree.component';
import {provideObliqueTestingConfiguration} from '../utilities';

@Component({
	imports: [ObNavTreeComponent],
	template: ` <ob-nav-tree
		[items]="items"
		[prefix]="prefix"
		[hasFilter]="hasFilter"
		[filterPattern]="filterPattern"
		[labelFormatter]="labelFormatter"
		[patternMatcher]="patternMatcher"
	/>`,
})
class TestComponent {
	items = [
		new ObNavTreeItemModel({id: 'A', label: 'A - Label', fragment: 'fragment', queryParams: {foo: 'bar'}}),
		new ObNavTreeItemModel({
			id: 'B',
			label: 'B - Label',
			items: [
				new ObNavTreeItemModel({id: 'B-1', label: 'B.1 - Label'}),
				new ObNavTreeItemModel({
					id: 'B-2',
					label: 'B.2 - Label',
					items: [
						new ObNavTreeItemModel({id: 'B2-1', label: 'B.2.1 - Label'}),
						new ObNavTreeItemModel({id: 'B2-2', label: 'B.2.2 - Label'}),
						new ObNavTreeItemModel({id: 'B2-3', label: 'B.2.3 - Label'}),
					],
				}),
				new ObNavTreeItemModel({id: 'B-3', label: 'B.3 - Label'}),
			],
		}),
		new ObNavTreeItemModel({
			id: 'C',
			label: 'C - Label',
			items: [
				new ObNavTreeItemModel({id: 'C-1', label: 'C.1 - Label'}),
				new ObNavTreeItemModel({id: 'C-2', label: 'C.2 - Label'}),
				new ObNavTreeItemModel({id: 'C-3', label: 'C.3 - Label'}),
			],
		}),
	];

	prefix = 'nav-tree-test';
	hasFilter = true;
	filterPattern: string;

	labelFormatter: (item: ObNavTreeItemModel, filterPattern?: string) => string;
	patternMatcher: (item: ObNavTreeItemModel, pattern?: string) => boolean;
}

@Component({
	imports: [ObNavTreeComponent],
	template: ` <ob-nav-tree [items]="items" />`,
})
class TestComponentDefault {
	items = [
		new ObNavTreeItemModel({id: 'A', label: 'A - Label', fragment: 'fragment', queryParams: {foo: 'bar'}}),
		new ObNavTreeItemModel({
			id: 'B',
			label: 'B - Label',
			items: [
				new ObNavTreeItemModel({id: 'B-1', label: 'B.1 - Label'}),
				new ObNavTreeItemModel({
					id: 'B-2',
					label: 'B.2 - Label',
					items: [
						new ObNavTreeItemModel({id: 'B2-1', label: 'B.2.1 - Label'}),
						new ObNavTreeItemModel({id: 'B2-2', label: 'B.2.2 - Label'}),
						new ObNavTreeItemModel({id: 'B2-3', label: 'B.2.3 - Label'}),
					],
				}),
				new ObNavTreeItemModel({id: 'B-3', label: 'B.3 - Label'}),
			],
		}),
		new ObNavTreeItemModel({
			id: 'C',
			label: 'C - Label',
			items: [
				new ObNavTreeItemModel({id: 'C-1', label: 'C.1 - Label'}),
				new ObNavTreeItemModel({id: 'C-2', label: 'C.2 - Label'}),
				new ObNavTreeItemModel({id: 'C-3', label: 'C.3 - Label'}),
			],
		}),
	];
}

@Component({template: ''})
class DummyComponent {}

function createSignalItems(collapsed = true): ObNavTreeItemModel[] {
	return [
		new ObNavTreeItemModel({
			id: 'P',
			label: 'P',
			collapsed,
			items: [
				new ObNavTreeItemModel({id: 'P-1', label: 'P-1'}),
				new ObNavTreeItemModel({
					id: 'P-2',
					label: 'P-2',
					items: [new ObNavTreeItemModel({id: 'P-2-1', label: 'P-2-1'})],
				}),
			],
		}),
		new ObNavTreeItemModel({id: 'Q', label: 'Q'}),
	];
}

@Component({
	imports: [ObNavTreeComponent, RouterOutlet],
	template: `<ob-nav-tree [items]="items()" /><router-outlet />`,
})
class TestComponentSignal {
	readonly items = signal<ObNavTreeItemModel[]>(createSignalItems());
}

const routes: Routes = [
	{path: 'P', children: [{path: '**', component: DummyComponent}]},
	{path: 'Q', component: DummyComponent},
];

describe(ObNavTreeComponent.name, () => {
	let testComponent: TestComponent;
	let component: ObNavTreeComponent;
	let fixture: ComponentFixture<TestComponent>;
	let fixtureDefault: ComponentFixture<TestComponentDefault>;
	let element: DebugElement;
	let hostChangeDetector: ChangeDetectorRef;
	let activeRouterLink: RouterLinkActive;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [
				ObNavTreeComponent,
				RouterModule.forRoot(routes),
				TestComponent,
				TestComponentDefault,
				TestComponentSignal,
				DummyComponent,
			],
			providers: [provideObliqueTestingConfiguration()],
			schemas: [NO_ERRORS_SCHEMA],
		}).compileComponents();
	});

	describe('NavTree with custom formats', () => {
		beforeEach(() => {
			fixture = TestBed.createComponent(TestComponent);
			testComponent = fixture.componentInstance;
			testComponent.labelFormatter = (item: ObNavTreeItemModel) => `${item.label} - Default}`;
			testComponent.patternMatcher = defaultPatternMatcherFactory(TestBed.inject(TranslateService));
			fixture.detectChanges();
			element = fixture.debugElement.query(By.directive(ObNavTreeComponent));
			component = element.injector.get(ObNavTreeComponent);
			hostChangeDetector = fixture.componentRef.changeDetectorRef;
			activeRouterLink = Object.create(RouterLinkActive.prototype);
			Object.defineProperty(activeRouterLink, 'isActive', {get: () => true});
		});

		it('should be created', () => {
			expect(component).toBeTruthy();
		});

		it('should create 4 navigation trees after recursive rendering', () => {
			const navTrees = fixture.debugElement.queryAll(By.css('ul'));
			expect(navTrees.length).toBe(4);
		});

		it('should create 12 navigation items after recursive rendering', () => {
			const navItems = fixture.debugElement.queryAll(By.css('li'));
			expect(navItems.length).toBe(12);
		});

		it('should detect changes if another `NavTreeItemModel is added`', () => {
			testComponent.items = [...testComponent.items, new ObNavTreeItemModel({id: 'X', label: 'X - Label'})];
			hostChangeDetector.detectChanges();

			const navItems = fixture.debugElement.queryAll(By.css('li'));
			expect(navItems.length).toBe(13);
		});

		it('should custom format item labels', () => {
			const suffix = '[custom]';
			testComponent.labelFormatter = (item: ObNavTreeItemModel) => `${item.label} - ${suffix}`;
			hostChangeDetector.detectChanges();
			const firstNavItem = fixture.debugElement.query(By.css('li'));
			expect(firstNavItem.nativeElement.innerHTML).toContain(suffix);
		});

		it('should add URL fragment to `href` attribute', () => {
			const fragment = `#${testComponent.items[0].fragment}`;

			// [routerLink] directive adds `[href]` attribute to nav item links:
			const firstNavItem = fixture.debugElement.query(By.css('a.ob-nav-link'));
			expect(firstNavItem.nativeElement.attributes.getNamedItem('href')).toBeDefined();
			expect(firstNavItem.nativeElement.attributes.getNamedItem('href').value).toContain(fragment);
		});

		it('should add URL query params to `href` attribute', () => {
			const urlQueryParams = `foo=${testComponent.items[0].queryParams.foo as string}`;

			// [routerLink] directive adds `[href]` attribute to nav item links:
			const firstNavItem = fixture.debugElement.query(By.css('a.ob-nav-link'));
			expect(firstNavItem.nativeElement.attributes.getNamedItem('href')).toBeDefined();
			expect(firstNavItem.nativeElement.attributes.getNamedItem('href').value).toContain(urlQueryParams);
		});

		it('should filter navigation items', () => {
			component.filterPattern.set('2'); // Filter on '2' pattern
			hostChangeDetector.detectChanges();

			// All items containing the string '2' and their respective parents should be visible:
			const navItems = fixture.debugElement.queryAll(By.css('li'));
			expect(navItems.length).toBe(7);
		});

		it('should update the filter pattern on input', () => {
			const input = fixture.debugElement.query(By.css('input')).nativeElement as HTMLInputElement;
			input.value = '2';
			input.dispatchEvent(new Event('input'));
			hostChangeDetector.detectChanges();

			expect(component.filterPattern()).toBe('2');
			// All items containing the string '2' and their respective parents should be visible:
			const navItems = fixture.debugElement.queryAll(By.css('li'));
			expect(navItems.length).toBe(7);
		});

		it('should highlight patterns on filtered navigation items', () => {
			// Restore default label formatter:
			const translate = TestBed.inject(TranslateService);
			testComponent.labelFormatter = ObNavTreeComponent.DEFAULTS.LABEL_FORMATTER(translate);
			component.filterPattern.set('C'); // Filter on 'C' pattern
			hostChangeDetector.detectChanges();

			// All items containing the string 'C' and their respective parents should be visible:
			const navItems = fixture.debugElement.queryAll(By.css('li'));
			expect(navItems.length).toBe(4);

			// ...and filter patterns highlighted:
			navItems.forEach(item => {
				expect(item.nativeElement.innerHTML).toContain(ObNavTreeComponent.DEFAULTS.HIGHLIGHT);
			});
		});

		it('should collapse all navigation items', () => {
			component.collapseAll();
			hostChangeDetector.detectChanges();

			const collapsed = fixture.debugElement.queryAll(By.css('.collapsed'));
			expect(collapsed.length).toBe(3);
		});

		it('should expand all navigation items', () => {
			component.collapseAll();
			hostChangeDetector.detectChanges();
			component.expandAll();
			hostChangeDetector.detectChanges();

			const collapsed = fixture.debugElement.queryAll(By.css('.collapsed'));
			expect(collapsed.length).toBe(0);
		});

		it('should not match an item without matching text or children', () => {
			expect(component.patternMatcher()!(new ObNavTreeItemModel({id: 'X', label: 'X - Label'}), 'missing')).toBe(false);
		});

		it('should use an empty pattern by default', () => {
			expect(component.patternMatcher()!(new ObNavTreeItemModel({id: 'X', label: 'X - Label'}))).toBe(true);
		});

		it('should expand a parent when a child matches the filter pattern', () => {
			component.filterPattern.set('C.3');
			hostChangeDetector.detectChanges();

			const parentLink = fixture.debugElement
				.queryAll(By.css('a.ob-nav-link'))
				.find(link => (link.nativeElement as HTMLElement).textContent.includes('C - Label'));
			if (!parentLink) {
				throw new Error('C link not found');
			}

			expect(parentLink.nativeElement.classList.contains('collapsed')).toBe(false);
			// The model is not mutated by the filter:
			expect(testComponent.items[2].collapsed).toBe(true);
		});

		it('should show all items without a filter pattern', () => {
			component.filterPattern.set('');

			expect(component.visible(new ObNavTreeItemModel({id: 'X', label: 'X - Label'}))).toBe(true);
		});

		function getLinkByLabel(partialLabel: string): HTMLElement {
			const links = [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('a.ob-nav-link')];
			const link = links.find(linkElement => linkElement.textContent?.includes(partialLabel));
			if (!link) {
				throw new Error(`link ${partialLabel} not found`);
			}
			return link;
		}

		it('should expand a filter match even when its branch is explicitly collapsed', () => {
			component.collapseAll();
			hostChangeDetector.detectChanges();
			expect(getLinkByLabel('C - Label').classList.contains('collapsed')).toBe(true);

			component.filterPattern.set('C.3');
			hostChangeDetector.detectChanges();
			expect(getLinkByLabel('C - Label').classList.contains('collapsed')).toBe(false);

			// Clearing the filter restores the explicit collapse:
			component.filterPattern.set('');
			hostChangeDetector.detectChanges();
			expect(getLinkByLabel('C - Label').classList.contains('collapsed')).toBe(true);
		});

		it('should ignore a toggle on a leaf item', () => {
			const leaf = testComponent.items[1].items[0];

			component.toggleCollapsed(leaf);

			expect(leaf.collapsed).toBe(true);
			expect(component.isCollapsed(leaf)).toBe(true);
		});

		it('should check active links with matching fragments', () => {
			component.activeFragment.set('fragment');

			expect(component.isLinkActive(activeRouterLink, testComponent.items[0])).toBe(true);
		});

		it('should reject active links with different fragments', () => {
			component.activeFragment.set('other-fragment');

			expect(component.isLinkActive(activeRouterLink, testComponent.items[0])).toBe(false);
		});

		it('should use RouterLinkActive state without a fragment', () => {
			expect(component.isLinkActive(activeRouterLink, testComponent.items[1])).toBe(true);
		});

		it('should collapse only the first level without the all flag', () => {
			testComponent.items[1].items[1].collapsed = false;

			component.changeCollapsed(testComponent.items, true);

			expect(testComponent.items[1].collapsed).toBe(true);
			expect(testComponent.items[1].items[1].collapsed).not.toBe(true);
		});
	});

	describe('NavTree expansion state', () => {
		let signalFixture: ComponentFixture<TestComponentSignal>;
		let signalComponent: TestComponentSignal;

		beforeEach(() => {
			signalFixture = TestBed.createComponent(TestComponentSignal);
			signalComponent = signalFixture.componentInstance;
		});

		function getLink(label: string): HTMLElement {
			const links = [...(signalFixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('a.ob-nav-link')];
			const link = links.find(linkElement => linkElement.textContent?.trim() === label);
			if (!link) {
				throw new Error(`link ${label} not found`);
			}
			return link;
		}

		function findItem(items: ObNavTreeItemModel[], id: string): ObNavTreeItemModel {
			for (const item of items) {
				if (item.id === id) {
					return item;
				}
				const nested = item.items ? findItem(item.items, id) : undefined;
				if (nested) {
					return nested;
				}
			}
			throw new Error(`item ${id} not found`);
		}

		async function navigate(url: string): Promise<void> {
			await TestBed.inject(Router).navigateByUrl(url);
			signalFixture.detectChanges();
		}

		it('should expand the ancestors of the active route', async () => {
			signalFixture.detectChanges();
			await navigate('/P/P-2/P-2-1');

			expect(getLink('P').classList.contains('collapsed')).toBe(false);
			expect(getLink('P-2').classList.contains('collapsed')).toBe(false);
		});

		it('should mark only the deepest active item as current', async () => {
			signalFixture.detectChanges();
			await navigate('/P/P-2/P-2-1');

			const current = (signalFixture.nativeElement as HTMLElement).querySelectorAll('a[aria-current="page"]');
			expect(current.length).toBe(1);
			expect(current[0].textContent).toContain('P-2-1');
		});

		it('should keep an explicit collapse when items are replaced with the same ids', async () => {
			signalFixture.detectChanges();
			await navigate('/P/P-2/P-2-1');
			signalFixture.debugElement
				.query(By.directive(ObNavTreeComponent))
				.injector.get(ObNavTreeComponent)
				.toggleCollapsed(findItem(signalComponent.items(), 'P-2'));
			signalFixture.detectChanges();
			expect(getLink('P-2').classList.contains('collapsed')).toBe(true);

			signalComponent.items.set(createSignalItems());
			signalFixture.detectChanges();

			expect(getLink('P-2').classList.contains('collapsed')).toBe(true);
		});

		it('should keep a branch expanded when a replacement model is collapsed', async () => {
			signalComponent.items.set(createSignalItems(false));
			signalFixture.detectChanges();
			await navigate('/Q');
			expect(getLink('P').classList.contains('collapsed')).toBe(false);

			signalComponent.items.set(createSignalItems(true));
			signalFixture.detectChanges();

			expect(getLink('P').classList.contains('collapsed')).toBe(false);
		});

		it('should keep a branch collapsed when a replacement model is expanded', async () => {
			signalComponent.items.set(createSignalItems(true));
			signalFixture.detectChanges();
			await navigate('/Q');
			expect(getLink('P').classList.contains('collapsed')).toBe(true);

			signalComponent.items.set(createSignalItems(false));
			signalFixture.detectChanges();

			expect(getLink('P').classList.contains('collapsed')).toBe(true);
		});

		it('should keep an explicit toggle when replacement models carry another collapsed value', async () => {
			signalComponent.items.set(createSignalItems(false));
			signalFixture.detectChanges();
			await navigate('/Q');
			signalFixture.debugElement
				.query(By.directive(ObNavTreeComponent))
				.injector.get(ObNavTreeComponent)
				.toggleCollapsed(findItem(signalComponent.items(), 'P'));
			signalFixture.detectChanges();
			expect(getLink('P').classList.contains('collapsed')).toBe(true);

			signalComponent.items.set(createSignalItems(false));
			signalFixture.detectChanges();

			expect(getLink('P').classList.contains('collapsed')).toBe(true);
		});

		it('should never mark an item without a route as active', async () => {
			signalComponent.items.set([new ObNavTreeItemModel({label: 'No route'})]);
			signalFixture.detectChanges();
			await navigate('/Q');

			expect(getLink('No route').classList.contains('active')).toBe(false);
			expect((signalFixture.nativeElement as HTMLElement).querySelector('a[aria-current="page"]')).toBeNull();
		});

		it('should give items without an id unique DOM ids', () => {
			const createIdlessItems = (): ObNavTreeItemModel[] => [
				new ObNavTreeItemModel({label: 'No id 1', items: [new ObNavTreeItemModel({label: 'Child 1'})]}),
				new ObNavTreeItemModel({label: 'No id 2', items: [new ObNavTreeItemModel({label: 'Child 2'})]}),
			];
			signalComponent.items.set(createIdlessItems());
			signalFixture.detectChanges();
			const collapseIds = [...(signalFixture.nativeElement as HTMLElement).querySelectorAll('.collapse')].map(
				collapseElement => collapseElement.id
			);
			expect(collapseIds.length).toBe(2);
			expect(new Set(collapseIds).size).toBe(2);

			// The generated suffix is stable for a given instance:
			signalFixture.detectChanges();
			expect([...(signalFixture.nativeElement as HTMLElement).querySelectorAll('.collapse')].map(({id}) => id)).toEqual(
				collapseIds
			);
		});

		it('should keep the tree DOM nodes when items are replaced with the same ids', async () => {
			signalFixture.detectChanges();
			await navigate('/P/P-2/P-2-1');
			const before = getLink('P');

			signalComponent.items.set(createSignalItems());
			signalFixture.detectChanges();

			expect(getLink('P')).toBe(before);
		});

		it('should adopt a collapsed change made on a known instance', () => {
			signalFixture.detectChanges();
			const items = signalComponent.items();
			items[0].collapsed = false;
			signalComponent.items.set([...items]);

			signalFixture.detectChanges();

			expect(getLink('P').classList.contains('collapsed')).toBe(false);
		});

		it('should reject duplicate ids', () => {
			signalFixture.detectChanges();
			signalComponent.items.set([
				new ObNavTreeItemModel({
					id: 'P',
					label: 'P',
					items: [new ObNavTreeItemModel({id: 'P', label: 'P duplicate'})],
				}),
			]);

			expect(() => signalFixture.detectChanges()).toThrowError(/must be unique/u);
		});

		it('should allow items without an id', () => {
			signalFixture.detectChanges();
			signalComponent.items.set([
				new ObNavTreeItemModel({id: '', label: 'No id 1'}),
				new ObNavTreeItemModel({id: '', label: 'No id 2'}),
			]);
			signalFixture.detectChanges();

			expect(getLink('No id 1')).toBeTruthy();
			expect(getLink('No id 2')).toBeTruthy();
		});

		it('should keep the DOM nodes of items without an id when the items are replaced', () => {
			signalFixture.detectChanges();
			signalComponent.items.set([
				new ObNavTreeItemModel({id: '', label: 'No id 1'}),
				new ObNavTreeItemModel({id: '', label: 'No id 2'}),
			]);
			signalFixture.detectChanges();
			const before = getLink('No id 1');

			signalComponent.items.set([
				new ObNavTreeItemModel({id: '', label: 'No id 1'}),
				new ObNavTreeItemModel({id: '', label: 'No id 2'}),
			]);
			signalFixture.detectChanges();

			expect(getLink('No id 1')).toBe(before);
		});

		it('should set the expansion state of a branch by id', async () => {
			signalFixture.detectChanges();
			await navigate('/Q');
			const navTree = signalFixture.debugElement
				.query(By.directive(ObNavTreeComponent))
				.injector.get(ObNavTreeComponent);

			navTree.setCollapsed('P', true);
			signalFixture.detectChanges();
			expect(getLink('P').classList.contains('collapsed')).toBe(true);

			navTree.setCollapsed('P', false);
			signalFixture.detectChanges();
			expect(getLink('P').classList.contains('collapsed')).toBe(false);
		});

		it('should remember an expansion state set before the item exists', () => {
			signalComponent.items.set([]);
			signalFixture.detectChanges();
			const navTree = signalFixture.debugElement
				.query(By.directive(ObNavTreeComponent))
				.injector.get(ObNavTreeComponent);

			navTree.setCollapsed('P', false);
			signalComponent.items.set(createSignalItems());
			signalFixture.detectChanges();

			expect(getLink('P').classList.contains('collapsed')).toBe(false);
		});

		it('should follow a language change in the filter ancestors without recreating the items', () => {
			const translate = TestBed.inject(TranslateService);
			translate.setTranslation('en', {'test.group': 'Group', 'test.child': 'Child'});
			translate.setTranslation('de', {'test.group': 'Gruppe', 'test.child': 'Ziel'});
			translate.use('en');
			const group = new ObNavTreeItemModel({
				id: 'group',
				label: 'test.group',
				items: [new ObNavTreeItemModel({id: 'child', label: 'test.child'})],
			});
			signalComponent.items.set([group]);
			signalFixture.detectChanges();
			const navTree = signalFixture.debugElement
				.query(By.directive(ObNavTreeComponent))
				.injector.get(ObNavTreeComponent);
			navTree.collapseAll();
			// 'Ziel' only matches the German label of the child.
			navTree.filterPattern.set('Ziel');
			signalFixture.detectChanges();
			expect(navTree.isCollapsed(group)).toBe(true);

			translate.use('de');

			expect(navTree.isCollapsed(group)).toBe(false);
		});

		it('should render collapseAll and expandAll for items without an id', () => {
			signalComponent.items.set([
				new ObNavTreeItemModel({
					id: '',
					label: 'No id',
					collapsed: false,
					items: [new ObNavTreeItemModel({id: '', label: 'Child'})],
				}),
			]);
			signalFixture.detectChanges();
			const navTree = signalFixture.debugElement
				.query(By.directive(ObNavTreeComponent))
				.injector.get(ObNavTreeComponent);
			expect(getLink('No id').classList.contains('collapsed')).toBe(false);

			navTree.collapseAll();
			signalFixture.detectChanges();
			expect(getLink('No id').classList.contains('collapsed')).toBe(true);

			navTree.expandAll();
			signalFixture.detectChanges();
			expect(getLink('No id').classList.contains('collapsed')).toBe(false);
		});
	});

	describe('NavTree with default formats', () => {
		beforeEach(() => {
			fixtureDefault = TestBed.createComponent(TestComponentDefault);
			fixtureDefault.detectChanges();
			element = fixtureDefault.debugElement.query(By.directive(ObNavTreeComponent));
			component = element.injector.get(ObNavTreeComponent);
		});

		it('should be created', () => {
			expect(component).toBeTruthy();
		});

		it('should use default labelFormatter', () => {
			const formattedLabel = 'A - Label';
			const firstNavItem = fixtureDefault.debugElement.query(By.css('li'));
			expect(firstNavItem.nativeElement.innerHTML).toContain(formattedLabel);
		});

		it('should use the default pattern matcher when no custom matcher is provided', () => {
			component.filterPattern.set('B.2');
			fixtureDefault.detectChanges();

			// Item B contains 'B.2' in its subtree, so the default matcher should match it:
			expect(component.visible(fixtureDefault.componentInstance.items[1])).toBe(true);
			// Item A does not contain 'B.2':
			expect(component.visible(fixtureDefault.componentInstance.items[0])).toBe(false);
		});
	});

	describe('NavTree fragment subscription cleanup', () => {
		let fragment$: BehaviorSubject<string | null>;

		beforeEach(async () => {
			fragment$ = new BehaviorSubject<string | null>(null);
			await TestBed.configureTestingModule({
				imports: [ObNavTreeComponent, TestComponentDefault],
				providers: [provideObliqueTestingConfiguration(), {provide: ActivatedRoute, useValue: {fragment: fragment$}}],
				schemas: [NO_ERRORS_SCHEMA],
			}).compileComponents();
		});

		it('should stop updating the active fragment after destroy', () => {
			const cleanupFixture = TestBed.createComponent(TestComponentDefault);
			const cleanupElement = cleanupFixture.debugElement.query(By.directive(ObNavTreeComponent));
			const cleanupComponent = cleanupElement.injector.get(ObNavTreeComponent);

			cleanupFixture.detectChanges();
			fragment$.next('fragment');
			expect(cleanupComponent.activeFragment()).toBe('fragment');

			cleanupFixture.destroy();
			fragment$.next('other-fragment');
			expect(cleanupComponent.activeFragment()).toBe('fragment');
		});
	});
});
