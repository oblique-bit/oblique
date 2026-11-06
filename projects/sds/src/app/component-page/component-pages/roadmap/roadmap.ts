import {Component, computed, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {rxResource} from '@angular/core/rxjs-interop';
import {CmsDataService} from '../../../cms/cms-data.service';

@Component({
	selector: 'app-roadmap',
	imports: [RouterLink],
	templateUrl: './roadmap.html',
	styleUrl: './roadmap.scss',
	host: {class: 'directus-page'},
})
export class Roadmap {
	protected readonly data = computed(() => {
		return this.roadmap.hasValue() ? this.roadmap.value() : [];
	});
	protected readonly roadmap = rxResource({stream: () => this.cmsData.getRoadmap(), defaultValue: []});
	private readonly cmsData = inject(CmsDataService);
}
