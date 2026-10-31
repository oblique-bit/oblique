export interface RoadmapItem {
	id: number;
	epic: string;
	item: string;
	description: string;
	version: string | null;
	quarter: string | null;
	status: 'Open' | 'Completed' | 'Abandoned';
}
