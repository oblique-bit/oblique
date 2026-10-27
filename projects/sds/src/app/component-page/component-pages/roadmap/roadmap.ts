import {Component, computed, inject, signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {rxResource} from '@angular/core/rxjs-interop';
import {MatButton} from '@angular/material/button';
import {ObAlertComponent, ObButtonDirective} from '@oblique/oblique';
import {FormField, form} from '@angular/forms/signals';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {CmsDataService} from '../../../cms/cms-data.service';
import {filterRoadmap} from './data/roadmap.filter';
import type {RoadmapFilterState} from './data/roadmap.types';

@Component({
	selector: 'app-roadmap',
	imports: [FormField, MatSlideToggle, RouterLink, ObAlertComponent, MatButton, ObButtonDirective],
	templateUrl: './roadmap.html',
	styleUrl: './roadmap.scss',
	host: {class: 'directus-page'},
})
export class Roadmap {
	protected readonly filter = form(signal<RoadmapFilterState>({showClosed: false, showTargetless: false}));
	protected readonly data = computed(() => {
		const items = this.roadmap.hasValue() ? this.roadmap.value() : [];
		return filterRoadmap(items, this.filter().value());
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
