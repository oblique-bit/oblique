import {type Rule, type Tree, chain} from '@angular-devkit/schematics';
import {removePackageJsonDependency} from '@schematics/angular/utility/dependencies';
import type {ObGroupLogger} from '../../../logger';
import {closeLogger} from '../../shared/logger-close';
import {deletePropertyFromJsonFile, readJson} from '../../shared/json';

const prettierConfigurationFiles = [
	'.prettierignore',
	'.prettierrc',
	'.prettierrc.cjs',
	'.prettierrc.cts',
	'.prettierrc.js',
	'.prettierrc.json',
	'.prettierrc.json5',
	'.prettierrc.mjs',
	'.prettierrc.mts',
	'.prettierrc.toml',
	'.prettierrc.ts',
	'.prettierrc.yaml',
	'.prettierrc.yml',
	'prettier.config.cjs',
	'prettier.config.cts',
	'prettier.config.js',
	'prettier.config.mjs',
	'prettier.config.mts',
	'prettier.config.ts',
] as const;

const eslintConfigurationFiles = [
	'.eslintrc.js',
	'.eslintrc.cjs',
	'.eslintrc.json',
	'.eslintrc',
	'.eslintrc.yml',
	'.eslintrc.yaml',
	'eslint.config.js',
	'eslint.config.mjs',
] as const;

export function removeExistingLinting(logger: ObGroupLogger): Rule {
	return () => {
		const loggerGroup = logger.group('Remove existing lint solution');
		return chain([
			removeLintDependencies(loggerGroup),
			deleteLintConfigurationFiles(loggerGroup),
			deleteLintPackageJsonProperties(loggerGroup),
			closeLogger(loggerGroup),
		]);
	};
}

function removeLintDependencies(logger: ObGroupLogger): Rule {
	return (tree: Tree) => {
		logger.step('Load package.json');
		const pkg = readJson(tree, 'package.json');
		Object.keys(pkg['devDependencies'] ?? [])
			.filter(key => key.includes('eslint') || key.includes('prettier'))
			.forEach(dependency => {
				logger.step(`Remove "${dependency}" dependency`);
				removePackageJsonDependency(tree, dependency);
			});
		return tree;
	};
}

function deleteLintConfigurationFiles(logger: ObGroupLogger): Rule {
	return (tree: Tree) => {
		[...prettierConfigurationFiles, ...eslintConfigurationFiles]
			.filter(path => tree.exists(path))
			.forEach(path => {
				logger.step(`Remove "${path}" configuration file`);
				tree.delete(path);
			});
		return tree;
	};
}

function deleteLintPackageJsonProperties(logger: ObGroupLogger): Rule {
	return (tree: Tree) => {
		logger.step(`Remove "eslintConfig" property from package.json`);
		deletePropertyFromJsonFile(tree, 'package.json', 'eslintConfig');
		logger.step(`Remove "prettier" property from package.json`);
		deletePropertyFromJsonFile(tree, 'package.json', 'prettier');
		logger.step(`Remove "scripts.lint" property from package.json`);
		deletePropertyFromJsonFile(tree, 'package.json', 'scripts.lint');
		return tree;
	};
}
