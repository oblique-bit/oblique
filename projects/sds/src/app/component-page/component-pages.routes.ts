import {ComponentPageComponent} from './component-page.component';

export default [
	{path: 'roadmap', component: ComponentPageComponent},
	{path: 'newsletter', component: ComponentPageComponent},
	{path: 'ob-accessibility-statement', component: ComponentPageComponent},
	{path: '**', redirectTo: '../invalid'},
];
