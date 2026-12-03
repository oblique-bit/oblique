import {type ComponentFixture, TestBed, inject} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, RouterModule} from '@angular/router';
import {MatRadioModule} from '@angular/material/radio';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {ReplaySubject} from 'rxjs';
import {NavTreeSampleComponent} from './nav-tree-sample.component';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {type ObNavTreeItemModel, provideObliqueTestingConfiguration} from '@oblique/oblique';
import {TranslatePipe} from '@ngx-translate/core';

interface SampleRouteData {
	sample: {navTree: {items: object[]}};
}

describe(NavTreeSampleComponent.name, () => {
	let component: NavTreeSampleComponent;
	let fixture: ComponentFixture<NavTreeSampleComponent>;
	let routeData$: ReplaySubject<SampleRouteData>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [NavTreeSampleComponent],
			imports: [
				CommonModule,
				FormsModule,
				RouterModule.forRoot([]),
				MatRadioModule,
				MatCheckboxModule,
				MatSlideToggleModule,
				TranslatePipe,
			],
			providers: [provideObliqueTestingConfiguration()],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();
	});

	beforeEach(inject([ActivatedRoute], (activatedRoute: ActivatedRoute) => {
		routeData$ = new ReplaySubject<SampleRouteData>(1);
		routeData$.next({
			sample: {
				navTree: {
					items: [
						{id: 'first', label: 'First item', url: '/first'},
						{id: 'second', label: 'Second item', url: '/second', disabled: true},
					],
				},
			},
		});
		activatedRoute.data = routeData$;
		fixture = TestBed.createComponent(NavTreeSampleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}));

	function setItems(items: object[]): void {
		routeData$.next({sample: {navTree: {items}}});
		fixture.detectChanges();
	}

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should clear the filter pattern', () => {
		component.filter.pattern = 'query';

		component.filter.clear();

		expect(component.filter.pattern).toBeNull();
	});

	it('should toggle the disabled state of a tree item', () => {
		component.setDisabled(0);

		expect(component.items()[0].disabled).toBe(true);

		component.setDisabled(0);

		expect(component.items()[0].disabled).toBe(false);
	});

	it('should keep a disabled override when the items are recreated', () => {
		component.setDisabled(0);

		routeData$.next({
			sample: {
				navTree: {
					items: [
						{id: 'first', label: 'First item', url: '/first'},
						{id: 'second', label: 'Second item', url: '/second', disabled: true},
					],
				},
			},
		});
		fixture.detectChanges();

		expect(component.items()[0].disabled).toBe(true);
		expect(component.items()[1].disabled).toBe(true);
	});

	it('should switch between route items and items without ids', () => {
		component.setIdless(true);

		expect(component.items()[0].id).toBe('');
		expect(component.items()[0].items?.[0].id).toBe('');

		component.setIdless(true); // the id-less models are created only once

		expect(component.items().length).toBe(1);

		component.setIdless(false);

		expect(component.items()[0].id).toBe('first');
	});

	it('should expand tree item 2 by writing to its model', () => {
		setItems([{id: 'wrapper', label: 'Wrapper', items: [{id: 'tree-item-2', label: 'Tree item 2'}]}]);

		component.setTreeItem2Collapsed(false);

		expect(findItem(component.items(), 'tree-item-2')?.collapsed).toBe(false);
	});

	it('should ignore model writes for missing tree items', () => {
		setItems([{id: 'other', label: 'Other item'}]);

		component.setTreeItem2Collapsed(false);
		component.loadChildrenForTreeItem1();

		expect(component.items()[0].collapsed).toBe(true);
	});

	it('should load children for tree item 1 only once', () => {
		setItems([{id: 'tree-item-1', label: 'Tree item 1'}]);

		component.loadChildrenForTreeItem1();
		const branch = findItem(component.items(), 'tree-item-1');

		expect(branch?.items?.length).toBe(1);
		expect(branch?.collapsed).toBe(false);

		component.loadChildrenForTreeItem1();

		expect(branch?.items?.length).toBe(1);
	});

	it('should expand the first branch', () => {
		setItems([{id: 'branch', label: 'Branch', items: [{id: 'leaf', label: 'Leaf'}]}]);

		component.expandFirstBranch();

		expect(component.items()[0].collapsed).toBe(false);
	});

	it('should ignore expanding the first branch when there is no item', () => {
		setItems([]);

		expect(() => component.expandFirstBranch()).not.toThrow();
		expect(component.items().length).toBe(0);
	});
});

function findItem(items: ObNavTreeItemModel[], id: string): ObNavTreeItemModel | undefined {
	for (const item of items) {
		if (item.id === id) {
			return item;
		}
		const nested = item.items ? findItem(item.items, id) : undefined;
		if (nested) {
			return nested;
		}
	}
	return undefined;
}
