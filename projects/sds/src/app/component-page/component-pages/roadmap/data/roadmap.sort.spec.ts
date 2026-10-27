import type {Sort} from '@angular/material/sort';
import type {RoadmapItem} from '../../../../cms/models/roadmap.model';
import {sortRoadmap} from './roadmap.sort';

const data: RoadmapItem[] = [
	{id: 1, epic: 'Beta', item: '', description: '', version: '2.0', quarter: 'Q2 2025', status: 'Open'},
	{id: 2, epic: 'Alpha', item: '', description: '', version: '10.0', quarter: 'Q1 2024', status: 'Open'},
	{id: 3, epic: 'Gamma', item: '', description: '', version: '2', quarter: 'Q3 2024', status: 'Open'},
	{id: 4, epic: 'Delta', item: '', description: '', version: null, quarter: null, status: 'Open'},
];

describe(sortRoadmap.name, () => {
	test.each<{state: Sort; expected: number[]}>([
		{state: {active: 'epic', direction: 'asc'}, expected: [2, 1, 4, 3]},
		{state: {active: 'epic', direction: 'desc'}, expected: [3, 4, 1, 2]},
		{state: {active: 'version', direction: 'asc'}, expected: [1, 3, 2, 4]},
		{state: {active: 'version', direction: 'desc'}, expected: [4, 2, 1, 3]},
		{state: {active: 'quarter', direction: 'asc'}, expected: [2, 3, 1, 4]},
		{state: {active: 'quarter', direction: 'desc'}, expected: [4, 1, 3, 2]},
		{state: {active: 'epic', direction: ''}, expected: [1, 2, 3, 4]},
		{state: {active: 'status', direction: 'asc'}, expected: [1, 2, 3, 4]},
	])('sort $state.active $state.direction', ({state, expected}) => {
		expect(sortRoadmap(data, state).map(item => item.id)).toEqual(expected);
	});

	test('compare versions numerically', () => {
		expect(sortRoadmap(data, {active: 'version', direction: 'asc'}).map(item => item.version)).toEqual([
			'2.0',
			'2',
			'10.0',
			null,
		]);
	});

	test('compare quarters chronologically', () => {
		expect(sortRoadmap(data, {active: 'quarter', direction: 'asc'}).map(item => item.quarter)).toEqual([
			'Q1 2024',
			'Q3 2024',
			'Q2 2025',
			null,
		]);
	});

	test('does not mutate the given data', () => {
		const original = data.map(item => item.id);

		sortRoadmap(data, {active: 'epic', direction: 'asc'});

		expect(data.map(item => item.id)).toEqual(original);
	});
});
