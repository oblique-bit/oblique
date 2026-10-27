import {Component, computed, inject, signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {rxResource} from '@angular/core/rxjs-interop';
import {MatButton} from '@angular/material/button';
import {ObAlertComponent, ObButtonDirective} from '@oblique/oblique';
import {FormField, form} from '@angular/forms/signals';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {MatSort, MatSortHeader, type Sort} from '@angular/material/sort';
import {CmsDataService} from '../../../cms/cms-data.service';
import {filterRoadmap} from './data/roadmap.filter';
import {sortRoadmap} from './data/roadmap.sort';
import type {RoadmapFilterState} from './data/roadmap.types';
import {RichText} from './display/rich-text';
import {ToBeDefined} from './display/to-be-defined';

@Component({
	selector: 'app-roadmap',
	imports: [
		FormField,
		MatButton,
		MatSlideToggle,
		MatSort,
		MatSortHeader,
		ObAlertComponent,
		ObButtonDirective,
		RichText,
		RouterLink,
		ToBeDefined,
	],
	templateUrl: './roadmap.html',
	styleUrl: './roadmap.scss',
	host: {class: 'directus-page'},
})
export class Roadmap {
	protected readonly filter = form(signal<RoadmapFilterState>({showClosed: false, showTargetless: false}));
	protected readonly sortState = signal<Sort>({active: '', direction: ''});
	protected readonly data = computed(() => {
		const items = this.roadmap.hasValue() ? this.roadmap.value() : [];
		return sortRoadmap(filterRoadmap(items, this.filter().value()), this.sortState());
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
