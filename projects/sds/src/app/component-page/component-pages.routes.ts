import {ComponentPageComponent} from './component-page.component';
import {componentSlugs} from './component-page.mapper';

export default [
	...componentSlugs.map(slug => ({path: slug, component: ComponentPageComponent})),
	{path: '**', redirectTo: '../invalid'},
];
