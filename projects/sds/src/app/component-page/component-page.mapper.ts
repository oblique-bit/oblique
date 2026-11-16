import type {ComponentPage} from './component-page';
import {NewsletterComponent} from './component-pages/newsletter/newsletter.component';
import {AccessibilityStatementComponent} from '../../../../oblique/src/lib/accessibility-statement/accessibility-statement.component';
import {Roadmap} from './component-pages/roadmap/roadmap';

const components: Record<string, ComponentPage> = {
	newsletter: {
		title: 'Newsletter',
		component: NewsletterComponent,
	},
	roadmap: {
		title: 'Roadmap',
		component: Roadmap,
	},
	'ob-accessibility-statement': {component: AccessibilityStatementComponent},
};

export const componentSlugs = Object.keys(components);

export function getComponentPageComponent(name: string): ComponentPage | undefined {
	return components[name];
}
