import type {Sort} from '@angular/material/sort';
import type {RoadmapItem} from '../../../../cms/models/roadmap.model';

type SortableColumn = 'epic' | 'version' | 'quarter';

const quarterPattern = /^Q(?<quarter>\d) (?<year>\d{4})$/u;

const comparators: Record<SortableColumn, (left: string, right: string) => number> = {
	epic: (left, right) => left.localeCompare(right),
	version: compareVersions,
	quarter: compareQuarters,
};

export function sortRoadmap(data: RoadmapItem[], {active, direction}: Sort): RoadmapItem[] {
	if (direction === '' || !isSortableColumn(active)) {
		return data;
	}

	const factor = direction === 'desc' ? -1 : 1;

	return [...data].sort((left, right) => factor * compareNullables(left[active], right[active], comparators[active]));
}

function isSortableColumn(value: string): value is SortableColumn {
	return Object.hasOwn(comparators, value);
}

function compareNullables(
	left: string | null,
	right: string | null,
	compare: (left: string, right: string) => number
): number {
	if (left === null) {
		return right === null ? 0 : 1;
	}

	return right === null ? -1 : compare(left, right);
}

function compareVersions(left: string, right: string): number {
	const leftParts = left.split('.').map(Number);
	const rightParts = right.split('.').map(Number);

	if ([...leftParts, ...rightParts].some(Number.isNaN)) {
		return left.localeCompare(right);
	}

	const length = Math.max(leftParts.length, rightParts.length);

	for (let index = 0; index < length; index++) {
		const difference = (leftParts[index] ?? 0) - (rightParts[index] ?? 0);

		if (difference !== 0) {
			return difference;
		}
	}

	return 0;
}

function compareQuarters(left: string, right: string): number {
	const leftQuarter = parseQuarter(left);
	const rightQuarter = parseQuarter(right);

	if (!leftQuarter || !rightQuarter) {
		return left.localeCompare(right);
	}

	return leftQuarter.year - rightQuarter.year || leftQuarter.quarter - rightQuarter.quarter;
}

function parseQuarter(value: string): {quarter: number; year: number} | null {
	const groups = quarterPattern.exec(value)?.groups;

	return groups ? {quarter: Number(groups['quarter']), year: Number(groups['year'])} : null;
}
