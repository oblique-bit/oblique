import {type ComponentFixture, TestBed} from '@angular/core/testing';
import type {DebugElement} from '@angular/core';
import {provideRouter} from '@angular/router';
import {By} from '@angular/platform-browser';
import {NEVER, type Observable, of, throwError} from 'rxjs';
import {provideObliqueTestingConfiguration} from '@oblique/oblique';
import {Roadmap} from './roadmap';
import {CmsDataService} from '../../../cms/cms-data.service';
import type {RoadmapItem} from '../../../cms/models/roadmap.model';

describe(Roadmap.name, () => {
	let component: Roadmap;
	let fixture: ComponentFixture<Roadmap>;
	let getRoadmap: ReturnType<typeof vi.fn>;
	const mockRoadmapData: RoadmapItem[] = [
		{
			id: 1,
			epic: 'Alpha Epic',
			item: 'Alpha Item',
			description: 'Alpha\nDescription',
			version: '1.0',
			quarter: 'Q1 2024',
			status: 'Open',
		},
		{
			id: 2,
			epic: 'Beta Epic',
			item: 'Beta Item',
			description: 'Beta Description',
			version: '2.0',
			quarter: 'Q2 2025',
			status: 'Open',
		},
		{
			id: 3,
			epic: 'Gamma Epic',
			item: 'Gamma Item',
			description: 'Gamma Description',
			version: null,
			quarter: null,
			status: 'Open',
		},
		{
			id: 4,
			epic: 'Delta Epic',
			item: 'Delta Item',
			description: 'Delta Description',
			version: null,
			quarter: 'Q3 2024',
			status: 'Completed',
		},
		{
			id: 5,
			epic: 'Epsilon Epic',
			item: 'Epsilon Item',
			description: 'Epsilon Description',
			version: '2',
			quarter: null,
			status: 'Abandoned',
		},
		{
			id: 6,
			epic: 'Zeta Epic',
			item: 'Zeta Item',
			description: 'Zeta Description',
			version: '2.5',
			quarter: 'Q3 2024',
			status: 'Open',
		},
	];

	async function createComponent(): Promise<void> {
		await TestBed.configureTestingModule({
			imports: [Roadmap],
			providers: [
				provideObliqueTestingConfiguration(),
				provideRouter([]),
				{provide: CmsDataService, useValue: {getRoadmap}},
			],
		}).compileComponents();

		fixture = TestBed.createComponent(Roadmap);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	async function createComponentWithResponse(response: Observable<RoadmapItem[]>): Promise<void> {
		TestBed.resetTestingModule();
		getRoadmap.mockReturnValue(response);
		await createComponent();
	}

	beforeEach(async () => {
		getRoadmap = vi.fn().mockReturnValue(of(mockRoadmapData));
		await createComponent();
	});

	test('creation', () => {
		expect(component).toBeTruthy();
	});

	test('roadmap data retrieval', () => {
		expect(TestBed.inject(CmsDataService).getRoadmap).toHaveBeenCalled();
	});

	describe('filtering', () => {
		let showClosed: HTMLElement;
		let showTargetless: HTMLElement;
		beforeEach(() => {
			showClosed = getToggle(fixture, 'Show closed items');
			showTargetless = getToggle(fixture, 'Show items without a release target');
		});

		test('show all items when both toggles are true', () => {
			showClosed.click();
			showTargetless.click();
			fixture.detectChanges();

			expect(getNthCellsContent(fixture, 6)).toEqual(['Open', 'Open', 'Open', 'Completed', 'Abandoned', 'Open']);
			expect(getNthCellsContent(fixture, 5)).toEqual(['Q1 2024', 'Q2 2025', 'TBD', 'Q3 2024', 'TBD', 'Q3 2024']);
			expect(getNthCellsContent(fixture, 4)).toEqual(['1.0', '2.0', 'TBD', 'TBD', '2', '2.5']);
		});

		test('show only Open items when only showClosed is false', () => {
			showTargetless.click();
			fixture.detectChanges();
			expect(getNthCellsContent(fixture, 6)).toEqual(['Open', 'Open', 'Open', 'Open']);
			expect(getNthCellsContent(fixture, 5)).toEqual(['Q1 2024', 'Q2 2025', 'TBD', 'Q3 2024']);
			expect(getNthCellsContent(fixture, 4)).toEqual(['1.0', '2.0', 'TBD', '2.5']);
		});

		test('show only targeted items when only showTargetless is false', () => {
			showClosed.click();
			fixture.detectChanges();
			expect(getNthCellsContent(fixture, 6)).toEqual(['Open', 'Open', 'Open']);
			expect(getNthCellsContent(fixture, 5)).toEqual(['Q1 2024', 'Q2 2025', 'Q3 2024']);
			expect(getNthCellsContent(fixture, 4)).toEqual(['1.0', '2.0', '2.5']);
		});

		test('show only targeted and open items when both toggles are false', () => {
			fixture.detectChanges();
			expect(getNthCellsContent(fixture, 6)).toEqual(['Open', 'Open', 'Open']);
		});
	});

	describe('sorting', () => {
		beforeEach(() => {
			showAllItems(fixture);
		});

		test.each([
			{
				column: 'epic',
				ascending: ['Alpha Epic', 'Beta Epic', 'Delta Epic', 'Epsilon Epic', 'Gamma Epic', 'Zeta Epic'],
				descending: ['Zeta Epic', 'Gamma Epic', 'Epsilon Epic', 'Delta Epic', 'Beta Epic', 'Alpha Epic'],
			},
			{
				column: 'version',
				ascending: ['Alpha Epic', 'Beta Epic', 'Epsilon Epic', 'Zeta Epic', 'Gamma Epic', 'Delta Epic'],
				descending: ['Gamma Epic', 'Delta Epic', 'Zeta Epic', 'Beta Epic', 'Epsilon Epic', 'Alpha Epic'],
			},
			{
				column: 'quarter',
				ascending: ['Alpha Epic', 'Delta Epic', 'Zeta Epic', 'Beta Epic', 'Gamma Epic', 'Epsilon Epic'],
				descending: ['Gamma Epic', 'Epsilon Epic', 'Beta Epic', 'Delta Epic', 'Zeta Epic', 'Alpha Epic'],
			},
		])('sort by $column', ({column, ascending, descending}) => {
			const header = getHeader(fixture, column);

			header.click();
			fixture.detectChanges();
			expect(getNthCellsContent(fixture, 1)).toEqual(ascending);

			header.click();
			fixture.detectChanges();
			expect(getNthCellsContent(fixture, 1)).toEqual(descending);
		});

		test('restore the original order on a third click', () => {
			const header = getHeader(fixture, 'epic');

			header.click();
			header.click();
			header.click();
			fixture.detectChanges();

			expect(getNthCellsContent(fixture, 1)).toEqual([
				'Alpha Epic',
				'Beta Epic',
				'Gamma Epic',
				'Delta Epic',
				'Epsilon Epic',
				'Zeta Epic',
			]);
		});
	});

	describe('sorting with filters', () => {
		test('sort the visible rows only', () => {
			const header = getHeader(fixture, 'epic');

			header.click();
			header.click();
			fixture.detectChanges();

			expect(getNthCellsContent(fixture, 1)).toEqual(['Zeta Epic', 'Beta Epic', 'Alpha Epic']);
		});
	});

	describe('template', () => {
		test('render caption', () => {
			const caption = fixture.debugElement.query(By.css('caption'));
			expect(caption.nativeElement.textContent.trim()).toBe(
				'Oblique component roadmap: planned features by version and quarter'
			);
		});

		test('render headers with correct columns', () => {
			const headers = fixture.debugElement.queryAll(By.css('th'));
			expect(headers.map(element => element.nativeElement.textContent.trim())).toEqual([
				'Epic',
				'Item',
				'Description',
				'Version',
				'Quarter',
				'Status',
			]);
		});

		test('link the introduction to the legend', () => {
			const link = fixture.debugElement.query(By.css('a[href$="#roadmap-legend"]'));

			expect(link.nativeElement.textContent.trim()).toBe('legend');
			expect(link.attributes['href']).toMatch(/^\/.*#roadmap-legend$/u);
			expect(fixture.debugElement.query(By.css('#roadmap-legend'))).not.toBeNull();
		});

		test('render a legend entry for each column', () => {
			expect(fixture.debugElement.query(By.css('tfoot'))).toBeNull();
			expect(fixture.debugElement.queryAll(By.css('dl dt')).length).toBe(6);
		});

		test.each([
			{column: 'Epic', id: 'legend-epic'},
			{column: 'Item', id: 'legend-item'},
			{column: 'Description', id: 'legend-description'},
			{column: 'Version', id: 'legend-version'},
			{column: 'Quarter', id: 'legend-quarter'},
			{column: 'Status', id: 'legend-status'},
		])('link $column header to its legend entry', ({column, id}) => {
			const header = getHeaderCell(fixture, column);
			const legendEntry = fixture.debugElement.query(By.css(`#${id}`));

			expect(header.attributes['aria-describedby']).toBe(id);
			expect(legendEntry.nativeElement.textContent.trim()).not.toBe('');
		});

		describe('ready', () => {
			test('render one row per roadmap item', () => {
				showAllItems(fixture);

				expect(queryRows(fixture).length).toBe(mockRoadmapData.length);
			});
		});

		describe('error', () => {
			test('render an error alert with a retry action instead of the table', async () => {
				await createComponentWithResponse(throwError(() => new Error('roadmap unavailable')));

				const alert = queryAlert(fixture);

				expect(fixture.debugElement.query(By.css('table'))).toBeNull();
				expect(alert.nativeElement.classList.contains('ob-alert-error')).toBe(true);
				expect(alert.nativeElement.textContent).toContain('The roadmap could not be loaded.');
				expect(fixture.debugElement.query(By.css('ob-alert button')).nativeElement.textContent.trim()).toBe('Retry');
			});

			test('load the roadmap again when retrying', async () => {
				await createComponentWithResponse(throwError(() => new Error('roadmap unavailable')));
				const callsBeforeRetry = getRoadmap.mock.calls.length;
				getRoadmap.mockReturnValue(of(mockRoadmapData));

				fixture.debugElement.query(By.css('ob-alert button')).nativeElement.click();
				fixture.detectChanges();
				showAllItems(fixture);
				await fixture.whenStable();

				expect(getRoadmap.mock.calls.length).toBe(callsBeforeRetry + 1);
				expect(fixture.debugElement.query(By.css('ob-alert'))).toBeNull();
				expect(queryRows(fixture).length).toBe(mockRoadmapData.length);
			});
		});

		describe('loading', () => {
			test('render a neutral alert instead of the table', async () => {
				await createComponentWithResponse(NEVER);

				const alert = queryAlert(fixture);

				expect(fixture.debugElement.query(By.css('table'))).toBeNull();
				expect(alert.nativeElement.classList.contains('ob-alert-error')).toBe(false);
				expect(alert.nativeElement.textContent).toContain('Loading the roadmap…');
			});
		});

		describe('empty', () => {
			test('render a neutral alert instead of the table', async () => {
				await createComponentWithResponse(of([]));

				const alert = queryAlert(fixture);

				expect(fixture.debugElement.query(By.css('table'))).toBeNull();
				expect(alert.nativeElement.classList.contains('ob-alert-error')).toBe(false);
				expect(alert.nativeElement.textContent).toContain('The roadmap is currently empty.');
			});
		});
	});
});

function getHeader(fixture: ComponentFixture<Roadmap>, column: string): HTMLElement {
	return fixture.debugElement.query(By.css(`th[mat-sort-header="${column}"]`)).nativeElement;
}

function getHeaderCell(fixture: ComponentFixture<Roadmap>, label: string): DebugElement {
	return fixture.debugElement.queryAll(By.css('thead th')).find(cell => cell.nativeElement.textContent.includes(label));
}

function queryRows(fixture: ComponentFixture<Roadmap>): DebugElement[] {
	return fixture.debugElement.queryAll(By.css('tbody tr'));
}

function queryAlert(fixture: ComponentFixture<Roadmap>): DebugElement {
	return fixture.debugElement.query(By.css('ob-alert'));
}

function getToggle(fixture: ComponentFixture<Roadmap>, label: string): HTMLElement {
	const toggle = fixture.debugElement
		.queryAll(By.css('mat-slide-toggle'))
		.find(element => element.nativeElement.textContent.includes(label));

	return toggle.query(By.css('button')).nativeElement;
}

function getNthCellsContent(fixture: ComponentFixture<Roadmap>, index: number): string[] {
	return getNthCell(fixture, index).map(cell => cell.textContent.trim());
}

function getNthCell(fixture: ComponentFixture<Roadmap>, index: number): HTMLElement[] {
	return fixture.debugElement
		.queryAll(By.css('tbody tr'))
		.map(row => row.query(By.css(`td:nth-child(${index})`)).nativeElement);
}

function showAllItems(fixture: ComponentFixture<Roadmap>): void {
	getToggle(fixture, 'Show closed items').click();
	getToggle(fixture, 'Show items without a release target').click();
	fixture.detectChanges();
}
