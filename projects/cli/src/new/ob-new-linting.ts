import {execute} from '../utils/cli-utils.js';
import type {ObOptionValueType} from './ob-new.model.js';

export function runAddLinting(
	shouldAddEslint: ObOptionValueType | undefined,
	filteredOptions: Record<string, string | boolean>,
	workingDirectory: string
): void {
	if (shouldAddEslint === false) {
		return;
	}
	execute({
		name: 'ngGenerate',
		schematic: '@oblique/toolchain:linting',
		options: {
			...(filteredOptions['prefix'] === undefined ? {} : {prefix: filteredOptions['prefix']}),
			...(shouldAddEslint === true ? {eslint: true} : {}),
		},
		spawnSyncOptions: {cwd: workingDirectory},
	});
}
