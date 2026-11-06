import {Component, computed, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {rxResource} from '@angular/core/rxjs-interop';
import {MatButton} from '@angular/material/button';
import {ObAlertComponent, ObButtonDirective} from '@oblique/oblique';
import {CmsDataService} from '../../../cms/cms-data.service';

@Component({
	selector: 'app-roadmap',
	imports: [RouterLink, ObAlertComponent, MatButton, ObButtonDirective],
	templateUrl: './roadmap.html',
	styleUrl: './roadmap.scss',
	host: {class: 'directus-page'},
})
export class Roadmap {
	protected readonly data = computed(() => {
		return this.roadmap.hasValue() ? this.roadmap.value() : [];
	});
	protected readonly dataState = computed(() => {
		if (this.data().length) {
			return 'ready';
		}
		if (this.roadmap.isLoading()) {
			return 'loading';
		}
		if (this.roadmap.error()) {
			return 'error';
		}
		return 'empty';
	});
	protected readonly roadmap = rxResource({stream: () => this.cmsData.getRoadmap(), defaultValue: []});
	private readonly cmsData = inject(CmsDataService);
}
