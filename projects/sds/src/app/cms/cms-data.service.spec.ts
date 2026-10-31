import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {HttpErrorResponse} from '@angular/common/http';
import {firstValueFrom, of} from 'rxjs';
import {catchError} from 'rxjs/operators';
import type {RoadmapItem} from './models/roadmap.model';
import {CmsDataService} from './cms-data.service';

describe('CmsDataService', () => {
	let service: CmsDataService;
	let httpMock: HttpTestingController;
	const baseUrl = 'https://oblique.directus.app/';

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClientTesting()],
		});
		service = TestBed.inject(CmsDataService);
		httpMock = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		httpMock.verify();
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});

	describe(CmsDataService.prototype.getRoadmap.name, () => {
		const roadmapUrl = `${baseUrl}items/roadmap?sort=-status,version,epic`;

		test('endpoint', () => {
			service.getRoadmap().subscribe();

			const request = httpMock.expectOne(roadmapUrl);
			expect(request.request.method).toBe('GET');
			request.flush({data: []});
		});

		test('data retrieval', async () => {
			const mockRoadMap: RoadmapItem[] = [
				{id: 1, epic: 'Epic 1', item: 'Item 1', description: 'Desc 1', version: '1.0', quarter: 'Q1', status: 'Open'},
				{id: 2, epic: 'Epic 2', item: 'Item 2', description: 'Desc 2', version: null, quarter: null, status: 'Open'},
			];
			const promise = firstValueFrom(service.getRoadmap());

			httpMock.expectOne(roadmapUrl).flush({data: mockRoadMap});
			expect(await promise).toEqual(mockRoadMap);
		});

		test('empty roadmap data', async () => {
			const promise = firstValueFrom(service.getRoadmap());

			httpMock.expectOne(roadmapUrl).flush({data: []});
			expect(await promise).toEqual([]);
		});

		test('error propagation', async () => {
			const promise = firstValueFrom(service.getRoadmap().pipe(catchError(error => of(error))));

			httpMock.expectOne(roadmapUrl).flush('Server Error', {status: 500, statusText: 'Internal Server Error'});
			expect(await promise).toBeInstanceOf(HttpErrorResponse);
		});
	});
});
