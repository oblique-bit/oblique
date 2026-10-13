import {HostTree, type Tree} from '@angular-devkit/schematics';
import {SchematicTestRunner} from '@angular-devkit/schematics/testing';
import {join} from 'node:path';
import {obMockLogger} from '../../../logger/mock';
import {runRule} from '../../test-utils';
import {adaptLintingConfiguration} from './adapt-linting-configuration';

describe(adaptLintingConfiguration.name, () => {
	const packageJson = 'package.json';
	const runner = new SchematicTestRunner('schematics', join(__dirname, '../../collection.json'));
	const {logger} = obMockLogger();
	let inputTree: Tree;

	beforeEach(() => {
		inputTree = new HostTree();
	});

	test('without package.json', async () => {
		await expect(
			runRule(runner, adaptLintingConfiguration(logger.group('A'), 'app'), {
				tree: inputTree,
				path: join(__dirname, '..'),
			})
		).rejects.toThrow('ObSchematicsError - Path "package.json" does not exist');
	});

	describe('with package.json', () => {
		beforeEach(() => {
			inputTree.create(packageJson, '{"keep": {}, "scripts": {"lint": "ng lint"}}');
		});

		test('without tslint.json', async () => {
			await expect(
				runRule(runner, adaptLintingConfiguration(logger.group('A'), 'app'), {
					tree: inputTree,
					path: join(__dirname, '..'),
				})
			).rejects.toThrow('ObSchematicsError - Path "tsconfig.json" does not exist');
		});

		describe('with valid tsconfig.json', () => {
			beforeEach(() => {
				inputTree.create('tsconfig.json', '{}');
			});

			test('Prettier dependency and scripts addition', async () => {
				const resultTree = await runRule(runner, adaptLintingConfiguration(logger.group('A'), 'app'), {
					tree: inputTree,
					path: join(__dirname, '..'),
				});

				expect(resultTree.readJson(packageJson)).toMatchObject({
					devDependencies: {prettier: '^3.8.4'},
					scripts: {
						lint: 'ng lint && prettier --check .',
						format: 'ng lint --fix && prettier --write .',
					},
				});
			});

			test('falls back to ng lint when scripts.lint is not a string', async () => {
				inputTree.overwrite(packageJson, '{"keep": {}, "scripts": {"lint": 42}}');
				const resultTree = await runRule(runner, adaptLintingConfiguration(logger.group('A'), 'app'), {
					tree: inputTree,
					path: join(__dirname, '..'),
				});

				expect(resultTree.readJson(packageJson)).toMatchObject({
					scripts: {
						lint: 'ng lint && prettier --check .',
						format: 'ng lint --fix && prettier --write .',
					},
				});
			});

			test('configuration file addition and EditorConfig replacement', async () => {
				inputTree.create('.editorconfig', 'old editor configuration');
				const resultTree = await runRule(runner, adaptLintingConfiguration(logger.group('A'), 'app'), {
					tree: inputTree,
					path: join(__dirname, '..'),
				});

				expect(resultTree.exists('eslint.config.mjs')).toBe(true);
				expect(resultTree.readText('.prettierrc.yml')).toContain('parser: angular');
				expect(resultTree.readText('.editorconfig')).toContain('max_line_length = false');
				expect(resultTree.readText('.editorconfig')).not.toContain('old editor configuration');
			});

			test('references addition', async () => {
				const resultTree = await runRule(runner, adaptLintingConfiguration(logger.group('A'), 'app'), {
					tree: inputTree,
					path: join(__dirname, '..'),
				});

				expect(resultTree.readText('tsconfig.json')).toBe('{"references": [{"path":"tsconfig.eslint.json"}]}');
			});
		});

		describe('with invalid tsconfig.json', () => {
			beforeEach(() => {
				inputTree.create('tsconfig.json', '{"references": true}');
			});

			test('references addition', async () => {
				const loggerGroup = logger.group('A');

				const resultTree = await runRule(runner, adaptLintingConfiguration(loggerGroup, 'app'), {
					tree: inputTree,
					path: join(__dirname, '..'),
				});

				expect(resultTree.readText('tsconfig.json')).toBe('{"references": true}');
			});
		});
	});
});
