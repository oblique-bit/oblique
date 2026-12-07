import {DOCUMENT, Injectable, inject, isDevMode} from '@angular/core';
import {ObConsoleService} from '../../../console/ob-console.service';

@Injectable({providedIn: 'root'})
export class ObMasterLayoutFocusService {
	private readonly obConsole = inject(ObConsoleService);
	private readonly document = inject(DOCUMENT);

	determineFocus(elementId: string, behavior: 'instant' | 'smooth', mainFocusedInStickyLayout: boolean): void {
		const elementToFocus = this.getElement(elementId);
		if (!elementToFocus) {
			if (isDevMode()) {
				this.obConsole.error(
					'ObMasterLayoutComponent focusElementById() !(element instanceof Element)',
					`${elementId} does not correspond to an existing DOM element.`,
					'components/master-layout/api#ob-master-layout-focus-element-by-id-no-element'
				);
			}
			return;
		}
		if (mainFocusedInStickyLayout) {
			// Here the target is the already fully visible main container. The content of the container is being scrolled to the top.
			elementToFocus.scrollTo({top: 0, behavior});
		} else {
			// Here the whole page is scrolled to the target element.
			elementToFocus.scrollIntoView({behavior});
		}
		elementToFocus.focus({preventScroll: true});
		if (this.document.activeElement !== elementToFocus) {
			this.makeElementFocusable(elementToFocus);
		}
	}

	private makeElementFocusable(elementToFocus: HTMLElement): void {
		elementToFocus.setAttribute('tabindex', '-1');
		elementToFocus.focus({preventScroll: true});
		if (isDevMode()) {
			this.obConsole.info(
				'ObMasterLayoutComponent focusElementById() (document.activeElement !== element)',
				`The element: ${this.createElementDescription(elementToFocus)} is not focusable. Oblique added a tabindex in order to make it focusable.`,
				'components/master-layout/api#ob-master-layout-focus-element-by-id-not-focusable'
			);
		}
	}

	private createElementDescription(element: Element): string {
		const id = element.id ? `#${element.id}` : '';
		const classes = element.classList.length ? `.${Array.from(element.classList).join('.')}` : '';
		return `${element.tagName.toLowerCase()}${id}${classes}`;
	}

	private getElement(elementId: string): HTMLElement | null {
		return this.document.getElementById(elementId);
	}
}
