import type {RoadmapItem} from '../../../../cms/models/roadmap.model';
import type {RoadmapFilterState} from './roadmap.types';

export function filterRoadmap(data: RoadmapItem[], state: RoadmapFilterState): RoadmapItem[] {
	return filterTargetless(filterClosed(data, state), state);
}

function filterClosed(data: RoadmapItem[], {showClosed}: RoadmapFilterState): RoadmapItem[] {
	return showClosed ? data : data.filter(item => item.status === 'Open');
}

function filterTargetless(data: RoadmapItem[], {showTargetless}: RoadmapFilterState): RoadmapItem[] {
	return showTargetless ? data : data.filter(item => item.version !== null && item.quarter !== null);
}
