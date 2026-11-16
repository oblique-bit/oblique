import type {RoadmapItem} from '../../../../cms/models/roadmap.model';
import {filterRoadmap} from './roadmap.filter';
import type {RoadmapFilterState} from './roadmap.types';

const data: RoadmapItem[] = [
	{id: 1, epic: 'Epic', item: 'Open scheduled', description: '', version: '1.0', quarter: 'Q1 2024', status: 'Open'},
	{id: 2, epic: 'Epic', item: 'Open unscheduled', description: '', version: null, quarter: null, status: 'Open'},
	{
		id: 3,
		epic: 'Epic',
		item: 'Open partially scheduled',
		description: '',
		version: null,
		quarter: 'Q2 2024',
		status: 'Open',
	},
	{
		id: 4,
		epic: 'Epic',
		item: 'Closed scheduled',
		description: '',
		version: '2.0',
		quarter: 'Q3 2024',
		status: 'Completed',
	},
	{
		id: 5,
		epic: 'Epic',
		item: 'Abandoned scheduled',
		description: '',
		version: '2.1',
		quarter: null,
		status: 'Abandoned',
	},
];

describe(filterRoadmap.name, () => {
	test.each<{state: RoadmapFilterState; expected: number[]}>([
		{state: {showClosed: false, showTargetless: false}, expected: [1]},
		{state: {showClosed: false, showTargetless: true}, expected: [1, 2, 3]},
		{state: {showClosed: true, showTargetless: false}, expected: [1, 4]},
		{state: {showClosed: true, showTargetless: true}, expected: [1, 2, 3, 4, 5]},
	])('showClosed: $state.showClosed, showTargetless: $state.showTargetless', ({state, expected}) => {
		expect(filterRoadmap(data, state).map(item => item.id)).toEqual(expected);
	});

	test('does not mutate the given data', () => {
		const original = data.map(item => item.id);

		filterRoadmap(data, {showClosed: false, showTargetless: false});

		expect(data.map(item => item.id)).toEqual(original);
	});
});
