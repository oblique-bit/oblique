import {type Rule, type Tree, chain, template} from '@angular-devkit/schematics';
import {NodeDependencyType, addPackageJsonDependency} from '@schematics/angular/utility/dependencies';
import type {ObGroupLogger} from '../../../logger';
import {addOrOverwritePropertyToJsonFile, readJson} from '../../shared/json';
import {closeLogger} from '../../shared/logger-close';
import {createFromTemplate} from '../../shared/template/template';
import {prettierVersion} from '../../shared/versions';
export function adaptLintingConfiguration(logger: ObGroupLogger, prefix: string): Rule {
	return () => {
		const loggerGroup = logger.group('Adapt linting configuration');
		return chain([
			addLintPackageJsonProperties(loggerGroup),
			addConfigurationFiles(loggerGroup, prefix),
			closeLogger(loggerGroup),
		]);
	};
}

function addLintPackageJsonProperties(logger: ObGroupLogger): Rule {
	return (tree: Tree) => {
		logger.step('Add Prettier to package.json');
		const pkg = readJson(tree, 'package.json');
		addPackageJsonDependency(tree, {
			type: NodeDependencyType.Dev,
			name: 'prettier',
			version: prettierVersion,
		});
		const scripts = pkg['scripts'];
		const lintScript =
			typeof scripts === 'object' && scripts !== null && 'lint' in scripts && typeof scripts['lint'] === 'string'
				? scripts['lint']
				: 'ng lint';
		logger.step('Extend lint script and add format script with Prettier');
		addOrOverwritePropertyToJsonFile(tree, 'package.json', {
			key: 'scripts.lint',
			value: `${lintScript} && prettier --check .`,
		});
		addOrOverwritePropertyToJsonFile(tree, 'package.json', {
			key: 'scripts.format',
			value: 'ng lint --fix && prettier --write .',
		});
		return tree;
	};
}

function addConfigurationFiles(logger: ObGroupLogger, prefix: string): Rule {
	return (tree: Tree) => {
		logger.step(`Add "eslint.config.mjs" and "tsconfig.eslint.json" configuration files`);
		const tsconfig = readJson(tree, 'tsconfig.json');
		const references = tsconfig['references'] ?? [];
		if (Array.isArray(references)) {
			references.push({path: 'tsconfig.eslint.json'});
			addOrOverwritePropertyToJsonFile(tree, 'tsconfig.json', {key: 'references', value: references});
		} else {
			logger.stepError(
				'Could not reference "tsconfig.eslint.json" in "tsconfig.json" because "references" array is invalid. ' +
					'Lint script might report additional errors about environment files'
			);
		}
		if (tree.exists('.editorconfig')) {
			logger.step('Replace ".editorconfig" configuration file');
			tree.delete('.editorconfig');
		}
		return createFromTemplate('./templates/adapt-linting-configuration', [template({prefix})]);
	};
}
