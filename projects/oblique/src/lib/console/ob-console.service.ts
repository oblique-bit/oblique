import {Injectable, inject} from '@angular/core';
import {OB_CONSOLE_CONFIGURATION} from './ob-console.provider';

@Injectable({
	providedIn: 'root',
})
export class ObConsoleService {
	private readonly consoleConfiguration = inject(OB_CONSOLE_CONFIGURATION, {optional: true});
	private readonly silencedLabels = this.consoleConfiguration?.silencedLabels ?? new Set();

	public warn(label: string, message: string, link: string, ...args: unknown[]): void {
		this.log(console.warn, label, message, link, args);
	}

	public info(label: string, message: string, link: string, ...args: unknown[]): void {
		this.log(console.info, label, message, link, args);
	}

	public error(label: string, message: string, link: string, ...args: unknown[]): void {
		this.log(console.error, label, message, link, args);
	}

	private log(
		method: (...args: unknown[]) => void,
		label: string,
		message: string,
		link: string,
		args: unknown[]
	): void {
		if (this.isSilenced(label)) {
			return;
		}
		method(label, message, `Check the documentation at https://oblique.bit.admin.ch/${link} for details.`, ...args);
	}

	private isSilenced(label: string): boolean {
		return this.silencedLabels.has(label);
	}
}
