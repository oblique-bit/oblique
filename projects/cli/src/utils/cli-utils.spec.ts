import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import * as nodeChildProcess from 'node:child_process';
import {
	buildOption,
	checkNodeVersion,
	commandUsageText,
	createAdditionalHelpText,
	currentVersions,
	exampleUsageText,
	execute,
	getHelpText,
	getVersionedDependency,
	isWindows,
	minimumSupportedVersion,
	obExamples,
	optionDescriptions,
	parseCommandArguments,
	recommendedVersion,
	runObCommand,
	spawnCommand,
	startObCommand,
	titleText,
} from './cli-utils.js';
import resolveCommand from './command-resolver.js';
import {lt} from 'semver';

vi.mock('node:child_process', async () => ({
	...((await vi.importActual<typeof import('node:child_process')>('node:child_process')) as object),
}));

function getMinimumRecommendedVersion(): string {
	let value = `${recommendedVersion}.0.0`;
	if (lt(value, minimumSupportedVersion)) {
		value = minimumSupportedVersion;
	}
	return value;
}

describe('CLI Utils', () => {
	const osNpxCommand = resolveCommand('npx');
	const osNpmCommand = resolveCommand('npm');

	beforeAll(() => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		vi.spyOn(console, 'time').mockImplementation(() => {});
		vi.spyOn(console, 'timeEnd').mockImplementation(() => {});
		vi.spyOn(console, 'warn').mockImplementation(() => {});
	});

	describe('optionDescriptions', () => {
		test('optionDescriptions.ob.version.description should be correct', () => {
			expect(optionDescriptions.ob.version.description).toBe('Shows the current version of @oblique/cli');
		});

		test('optionDescriptions.ob.help.description should be correct', () => {
			expect(optionDescriptions.ob.help.description).toBe(getHelpText('ob'));
		});

		test('optionDescriptions.new.help.description should be correct', () => {
			expect(optionDescriptions.new.help.description).toBe(getHelpText('ob new'));
		});
	});

	describe('obExamples', () => {
		test('obExamples should be correct', () => {
			expect(obExamples).toEqual([
				{command: optionDescriptions.ob.version.command, description: optionDescriptions.ob.version.description},
				{command: optionDescriptions.ob.help.command, description: optionDescriptions.ob.help.description},
				{
					command: optionDescriptions.new.obNewCommand.command,
					description: optionDescriptions.new.obNewCommand.description,
				},
				{command: optionDescriptions.new.help.command, description: optionDescriptions.new.help.description},
				{
					command: optionDescriptions.update.obUpdateCommand.command,
					description: optionDescriptions.update.obUpdateCommand.description,
				},
			]);
		});
	});

	describe('runObCommand', () => {
		test('runObCommand should log the correct messages', () => {
			runObCommand();
			expect(console.info).toHaveBeenCalledWith(
				expect.stringContaining(`Use \`ob new <project-name>\` to create a new project`)
			);
		});

		test('runObCommand should log the help command message', () => {
			runObCommand();
			expect(console.info).toHaveBeenCalledWith(
				expect.stringContaining('Use `ob --help` to explore the available commands')
			);
		});

		test('runObCommand should log the new help command message', () => {
			runObCommand();
			expect(console.info).toHaveBeenCalledWith(
				expect.stringContaining('Or use `ob new --help` to explore the available options for the ob new command')
			);
		});
	});

	describe('getHelpText', () => {
		test('getHelpText("ob") should return correct help text', () => {
			expect(getHelpText('ob')).toBe('Shows a help message for the "ob" command in the console');
		});

		test('getHelpText("ob new") should return correct help text', () => {
			expect(getHelpText('ob new')).toBe('Shows a help message for the "ob new" command in the console');
		});
	});

	describe('startObCommand', () => {
		test('startObCommand should start the timer', () => {
			const mockCallback = vi.fn() as (options: {test: string}) => void;
			Object.defineProperty(process.versions, 'node', {
				value: getMinimumRecommendedVersion(),
				configurable: true,
			});
			const label = 'test label';
			const options = {test: 'test'};

			startObCommand(mockCallback, label, options);

			expect(console.time).toHaveBeenCalledWith(label);
		});

		test('startObCommand should execute the callback', () => {
			const mockCallback = vi.fn() as (options: {test: string}) => void;
			const label = 'test label';
			const options = {test: 'test'};

			startObCommand(mockCallback, label, options);

			expect(mockCallback).toHaveBeenCalledWith(options);
		});

		test('startObCommand should end the timer', () => {
			const mockCallback = vi.fn() as (options: {test: string}) => void;
			const label = 'test label';
			const options = {test: 'test'};

			startObCommand(mockCallback, label, options);

			expect(console.timeEnd).toHaveBeenCalledWith(label);
		});
	});

	describe('commandUsageText', () => {
		test.each([
			{subCommand: `new` as 'new' | 'update' | '<command>', option: undefined, expected: `<project-name> [...options]`},
			{subCommand: `new` as 'new' | 'update' | '<command>', option: 'options', expected: `<project-name> options`},
			{subCommand: `update` as 'new' | 'update' | '<command>', option: 'options', expected: `options`},
			{subCommand: `<command>` as 'new' | 'update' | '<command>', expected: `<command> [...options]`},
			{subCommand: undefined, expected: `<command> [...options]`},
		])('commandUsageText("$property") should return correct usage text', ({subCommand, option, expected}) => {
			expect(commandUsageText(subCommand, option)).toBe(expected);
		});

		test('commandUsageText("<command>") should return correct usage text', () => {
			expect(commandUsageText('<command>')).toBe('<command> [...options]');
		});

		test('commandUsageText("update") should return correct usage text', () => {
			expect(commandUsageText('update', ' ')).toBe(' ');
		});
	});

	describe('exampleUsageText', () => {
		test('exampleUsageText should return formatted examples', () => {
			const examples = [
				{command: 'ob new', description: 'Creates a new project'},
				{command: 'ob update', description: 'Updates the project'},
			];
			const expectedOutput = `
Examples of use:
\tob newCreates a new project
\tob updateUpdates the project`;
			const result = exampleUsageText(examples);
			expect(result).toBe(expectedOutput);
		});

		test('exampleUsageText should return formatted example usage text', () => {
			const examples = [
				{command: 'ob -v', description: ' Shows the current version of @oblique/cli'},
				{command: 'ob -h', description: ' Shows a help message for the "ob" command in the console'},
			];
			const expectedOutput =
				'\nExamples of use:\n\tob -v Shows the current version of @oblique/cli\n\tob -h Shows a help message for the "ob" command in the console';
			const result = exampleUsageText(examples);
			expect(result).toBe(expectedOutput);
		});
	});

	describe('createAdditionalHelpText', () => {
		test('should return a properly formatted string', () => {
			const title = 'Usage';
			const examples = [
				{command: 'cmd1', description: 'description1'},
				{command: 'cmd2', description: 'description2'},
			];
			const maxCommandWidth = 4;

			const result = createAdditionalHelpText(title, examples, maxCommandWidth);
			const expected = ['Usage', `\tcmd1     description1\n\tcmd2     description2`].join('');

			expect(result).toBe(expected);
		});

		test('should handle empty examples array', () => {
			const title = 'Usage';
			const examples: {command: string; description: string}[] = [];
			const maxCommandWidth = 4;

			const result = createAdditionalHelpText(title, examples, maxCommandWidth);
			const expected = 'Usage';

			expect(result).toBe(expected);
		});

		test('should pad commands correctly with given maxCommandWidth', () => {
			const title = 'Usage';
			const examples = [
				{command: 'cmd1', description: 'description1'},
				{command: 'cmd2', description: 'description2'},
			];
			const maxCommandWidth = 6;

			const result = createAdditionalHelpText(title, examples, maxCommandWidth);
			const expected = ['Usage', `\tcmd1       description1\n\tcmd2       description2`].join('');

			expect(result).toBe(expected);
		});

		test('should handle longer commands correctly without truncation', () => {
			const title = 'Usage';
			const examples = [
				{command: 'longcommand1', description: 'description1'},
				{command: 'cmd2', description: 'description2'},
			];
			const maxCommandWidth = examples[0].command.length;

			const result = createAdditionalHelpText(title, examples, maxCommandWidth);
			const expected = ['Usage', `\tlongcommand1     description1\n\tcmd2             description2`].join('');

			expect(result).toBe(expected);
		});

		test('createAdditionalHelpText should return help text with padded commands', () => {
			const title = '\nExample usages:\n';
			const examples = [
				{command: 'ob -v', description: 'Shows the current version of @oblique/cli'},
				{command: 'ob -h', description: 'Shows a help message for the "ob" command in the console'},
			];
			const maxCommandWidth = 5;
			const expectedOutput =
				'\nExample usages:\n\tob -v     Shows the current version of @oblique/cli\n\tob -h     Shows a help message for the "ob" command in the console';
			expect(createAdditionalHelpText(title, examples, maxCommandWidth)).toBe(expectedOutput);
		});
	});

	describe('titleText', () => {
		test('titleText should return title text with default delimiters', () => {
			const title = 'Test Title';
			expect(titleText(title)).toBe('\nTest Title\n');
		});

		test('titleText should return title text with custom delimiters', () => {
			const title = 'Test Title';
			expect(titleText(title, '', ' - ')).toBe('Test Title - ');
		});
	});

	describe('getVersionedDependency', () => {
		test.each(Object.entries(currentVersions))('%s@"s', (dependency, version) => {
			// @ts-expect-error dependency doesn't have the correct type
			expect(getVersionedDependency(dependency)).toBe(`${dependency}@${version}`);
		});
	});

	describe('buildOption', () => {
		const originalPlatform = process.platform;

		afterEach(() => {
			Object.defineProperty(process, 'platform', {value: originalPlatform, configurable: true});
		});

		test('should return key="value" with a string value on Windows', () => {
			Object.defineProperty(process, 'platform', {value: 'win32', configurable: true});
			expect(buildOption('key', 'value')).toEqual('key="value"');
		});

		test('should return key=value with a string value on other platforms', () => {
			Object.defineProperty(process, 'platform', {value: 'linux', configurable: true});
			expect(buildOption('key', 'value')).toEqual('key=value');
		});

		test('should return key with true as value', () => {
			expect(buildOption('key', true)).toEqual('key');
		});

		test('should return no-key with false as value', () => {
			expect(buildOption('key', false)).toEqual('no-key');
		});
	});

	describe('execute', () => {
		beforeEach(() => {
			vi.spyOn(nodeChildProcess, 'spawnSync').mockImplementation(() => {
				return {
					pid: 1,
					output: [''],
					stderr: '',
					signal: null,
					stdout: 'ok',
					status: 0,
				};
			});
		});

		afterEach(() => {
			vi.resetAllMocks();
		});

		describe('ngNew', () => {
			test.each([
				{text: 'without', options: undefined},
				{text: 'with empty', options: {}},
			])('%text options object', ({options}) => {
				execute({name: 'ngNew', projectName: 'project', options});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpxCommand, ['@angular/cli@^22', 'new', 'project'], {
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});

			test('with filled options object', () => {
				execute({
					name: 'ngNew',
					projectName: 'project',
					options: {truthyFlag: true, falsyFlag: false, option: 'value'},
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'new', 'project', '--truthy-flag', '--no-falsy-flag', buildOption('--option', 'value')],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an additional spawnSyncOptions', () => {
				execute({name: 'ngNew', projectName: 'project', spawnSyncOptions: {cwd: 'test'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpxCommand, ['@angular/cli@^22', 'new', 'project'], {
					cwd: 'test',
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});

			test('with an overwriting spawnSyncOptions', () => {
				execute({name: 'ngNew', projectName: 'project', spawnSyncOptions: {stdio: 'pipe'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpxCommand, ['@angular/cli@^22', 'new', 'project'], {
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'pipe',
				});
			});
		});

		describe('ngAdd', () => {
			test.each([
				{text: 'without', options: undefined},
				{text: 'with empty', options: {}},
			])('%text options object', ({options}) => {
				execute({name: 'ngAdd', dependency: 'jest', options});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpxCommand, ['@angular/cli@^22', 'add', 'jest@30'], {
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});

			test('with filled options object', () => {
				execute({name: 'ngAdd', dependency: 'jest', options: {truthyFlag: true, falsyFlag: false, option: 'value'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'add', 'jest@30', '--truthy-flag', '--no-falsy-flag', buildOption('--option', 'value')],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an additional spawnSyncOptions', () => {
				execute({name: 'ngAdd', dependency: 'jest', spawnSyncOptions: {cwd: 'test'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpxCommand, ['@angular/cli@^22', 'add', 'jest@30'], {
					cwd: 'test',
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});

			test('with an overwriting spawnSyncOptions', () => {
				execute({name: 'ngAdd', dependency: 'jest', spawnSyncOptions: {stdio: 'pipe'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpxCommand, ['@angular/cli@^22', 'add', 'jest@30'], {
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'pipe',
				});
			});
		});

		describe('ngGenerate', () => {
			test.each([
				{text: 'without', options: undefined},
				{text: 'with empty', options: {}},
			])('%text options object', ({options}) => {
				execute({name: 'ngGenerate', schematic: '@oblique/toolchain:add-oblique', options});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'generate', '@oblique/toolchain:add-oblique'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with filled options object', () => {
				execute({
					name: 'ngGenerate',
					schematic: '@oblique/toolchain:add-oblique',
					options: {dryRun: true, force: false},
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'generate', '@oblique/toolchain:add-oblique', '--dry-run', '--no-force'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with additional spawnSyncOptions', () => {
				execute({
					name: 'ngGenerate',
					schematic: '@oblique/toolchain:add-oblique',
					spawnSyncOptions: {cwd: 'test'},
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'generate', '@oblique/toolchain:add-oblique'],
					{
						encoding: 'utf8',
						shell: isWindows(),
						stdio: 'inherit',
						cwd: 'test',
					}
				);
			});

			test('with overwriting spawnSyncOptions', () => {
				execute({
					name: 'ngGenerate',
					schematic: '@oblique/toolchain:add-oblique',
					spawnSyncOptions: {stdio: 'pipe'},
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'generate', '@oblique/toolchain:add-oblique'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'pipe'}
				);
			});
		});

		describe('ngUpdate', () => {
			test('with a single dependency', () => {
				execute({name: 'ngUpdate', dependencies: ['jest'], angularDependencies: ['@angular/cli']});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'update', 'jest@30', '@angular/cli@22'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});
			test('with a single dependency', () => {
				execute({name: 'ngUpdate', dependencies: [], angularDependencies: ['jest']});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpxCommand, ['@angular/cli@^22', 'update', 'jest'], {
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});
			test('with a single dependency', () => {
				execute({name: 'ngUpdate', dependencies: ['jest'], angularDependencies: ['jest']});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'update', 'jest@30'],
					{
						encoding: 'utf8',
						shell: isWindows(),
						stdio: 'inherit',
					}
				);
			});
			test('without angularDependenciy in angularDependencies ', () => {
				execute({name: 'ngUpdate', dependencies: ['jest', '@angular/cli'], angularDependencies: []});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'update', 'jest@30', '@angular/cli@^22'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});
			test('with multiple dependencies', () => {
				execute({
					name: 'ngUpdate',
					dependencies: ['jest', '@types/jest', '@angular/cdk'],
					angularDependencies: ['@angular/cdk'],
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'update', 'jest@30', '@types/jest@30', '@angular/cdk@22'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an additional option', () => {
				execute({
					name: 'ngUpdate',
					dependencies: ['jest'],
					angularDependencies: ['@angular/cli', '@angular/core'],
					options: {force: true},
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'update', 'jest@30', '@angular/cli@22', '@angular/core@22', '--force'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an overwriting option', () => {
				execute({
					name: 'ngUpdate',
					dependencies: ['jest'],
					angularDependencies: ['@angular/cli'],
					options: {'allow-dirty': false},
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'update', 'jest@30', '@angular/cli@22', '--no-allow-dirty'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an additional spawnSyncOptions', () => {
				execute({
					name: 'ngUpdate',
					dependencies: ['jest', '@angular/cli'],
					angularDependencies: ['@angular/common'],
					spawnSyncOptions: {cwd: 'test'},
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'update', 'jest@30', '@angular/cli@^22', '@angular/common@22'],
					{cwd: 'test', encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an overwriting spawnSyncOptions', () => {
				execute({
					name: 'ngUpdate',
					dependencies: ['jest'],
					angularDependencies: ['@angular/cli'],
					spawnSyncOptions: {stdio: 'pipe'},
				});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'update', 'jest@30', '@angular/cli@22'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'pipe'}
				);
			});
		});

		describe('ngGenerate', () => {
			test('without options', () => {
				execute({name: 'ngGenerate', schematic: 'my-lib:toto'});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'generate', 'my-lib:toto'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with a single option', () => {
				execute({name: 'ngGenerate', schematic: 'my-lib:toto', options: {prefix: 'app'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpxCommand,
					['@angular/cli@^22', 'generate', 'my-lib:toto', buildOption('--prefix', 'app')],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});
		});

		describe('npmInstall', () => {
			test('with one dependency', () => {
				execute({name: 'npmInstall', dependencies: ['jest']});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpmCommand,
					['install', 'jest@30', '--audit=false', '--fund=false'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with multiple dependencies', () => {
				execute({name: 'npmInstall', dependencies: ['jest', '@types/jest']});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpmCommand,
					['install', 'jest@30', '@types/jest@30', '--audit=false', '--fund=false'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an additional spawnSyncOptions', () => {
				execute({name: 'npmInstall', dependencies: ['jest'], spawnSyncOptions: {cwd: 'test'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpmCommand,
					['install', 'jest@30', '--audit=false', '--fund=false'],
					{cwd: 'test', encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an overwriting spawnSyncOptions', () => {
				execute({name: 'npmInstall', dependencies: ['jest'], spawnSyncOptions: {stdio: 'pipe'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpmCommand,
					['install', 'jest@30', '--audit=false', '--fund=false'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'pipe'}
				);
			});
		});

		describe('npmUpdate', () => {
			test('without additional spawnSyncOptions', () => {
				execute({name: 'npmUpdate'});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpmCommand,
					['update', '--save', '--audit=false', '--fund=false'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an additional spawnSyncOptions', () => {
				execute({name: 'npmUpdate', spawnSyncOptions: {cwd: 'test'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpmCommand,
					['update', '--save', '--audit=false', '--fund=false'],
					{cwd: 'test', encoding: 'utf8', shell: isWindows(), stdio: 'inherit'}
				);
			});

			test('with an overwriting spawnSyncOptions', () => {
				execute({name: 'npmUpdate', spawnSyncOptions: {stdio: 'pipe'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(
					osNpmCommand,
					['update', '--save', '--audit=false', '--fund=false'],
					{encoding: 'utf8', shell: isWindows(), stdio: 'pipe'}
				);
			});
		});

		describe('npmFormat', () => {
			test('without additional spawnSyncOptions', () => {
				execute({name: 'npmFormat'});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpmCommand, ['run', 'format'], {
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});

			test('with an additional spawnSyncOptions', () => {
				execute({name: 'npmFormat', spawnSyncOptions: {cwd: 'test'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpmCommand, ['run', 'format'], {
					cwd: 'test',
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});
		});

		describe('npmOutdated', () => {
			test('without additional spawnSyncOptions', () => {
				execute({name: 'npmOutdated'});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpmCommand, ['outdated'], {
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});

			test('with an additional spawnSyncOptions', () => {
				execute({name: 'npmOutdated', spawnSyncOptions: {cwd: 'test'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpmCommand, ['outdated'], {
					cwd: 'test',
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'inherit',
				});
			});

			test('with an overwriting spawnSyncOptions', () => {
				execute({name: 'npmOutdated', spawnSyncOptions: {stdio: 'pipe'}});
				expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(osNpmCommand, ['outdated'], {
					encoding: 'utf8',
					shell: isWindows(),
					stdio: 'pipe',
				});
			});
		});
	});

	describe('spawnCommand', () => {
		let fixtureDir: string;
		const originalPlatform = process.platform;

		beforeEach(() => {
			vi.restoreAllMocks();
			fixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spawn-command-'));
			fs.writeFileSync(
				path.join(fixtureDir, 'fixture.js'),
				`if (process.argv[2] === 'fail') { process.exit(3); }\nprocess.stdout.write('hello');\n`
			);
		});

		afterEach(() => {
			vi.restoreAllMocks();
			fs.rmSync(fixtureDir, {recursive: true, force: true});
			Object.defineProperty(process, 'platform', {value: originalPlatform, configurable: true});
		});

		test('returns the stdout of a successful command', () => {
			expect(spawnCommand(process.execPath, ['fixture.js'], {cwd: fixtureDir})).toBe('hello');
		});

		test('throws when the command cannot be spawned', () => {
			expect(() => spawnCommand(process.execPath, [], {cwd: path.join(fixtureDir, 'missing')})).toThrow(
				`Failed to execute '${process.execPath}':`
			);
		});

		test('throws when the command exits with a non-zero status', () => {
			expect(() => spawnCommand(process.execPath, ['fixture.js', 'fail'], {cwd: fixtureDir})).toThrow(
				'Command failed with exit code 3'
			);
		});

		test('throws when the process is terminated by a signal', () => {
			vi.spyOn(nodeChildProcess, 'spawnSync').mockImplementation(() => {
				return {
					pid: 1,
					output: [''],
					stderr: '',
					signal: 'SIGTERM',
					stdout: '',
					status: null,
				};
			});
			expect(() => spawnCommand('node', [], {})).toThrow('Process was terminated by signal SIGTERM');
		});

		test('quotes an absolute command path when it contains a space', () => {
			Object.defineProperty(process, 'platform', {value: 'win32', configurable: true});
			vi.spyOn(nodeChildProcess, 'spawnSync').mockImplementation(() => {
				return {
					pid: 1,
					output: [''],
					stderr: '',
					signal: null,
					stdout: 'ok',
					status: 0,
				};
			});
			const commandWithSpace = path.join(fixtureDir, 'tool with space.cmd');
			fs.writeFileSync(commandWithSpace, '');
			spawnCommand(commandWithSpace, [], {});
			expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(`"${commandWithSpace}"`, [], {
				encoding: 'utf8',
				shell: isWindows(),
			});
		});

		test('does not quote a space-free absolute command path', () => {
			Object.defineProperty(process, 'platform', {value: 'win32', configurable: true});
			vi.spyOn(nodeChildProcess, 'spawnSync').mockImplementation(() => {
				return {
					pid: 1,
					output: [''],
					stderr: '',
					signal: null,
					stdout: 'ok',
					status: 0,
				};
			});
			const commandWithoutSpace = path.join(fixtureDir, 'tool.cmd');
			fs.writeFileSync(commandWithoutSpace, '');
			spawnCommand(commandWithoutSpace, [], {});
			expect(nodeChildProcess.spawnSync).toHaveBeenCalledWith(commandWithoutSpace, [], {
				encoding: 'utf8',
				shell: isWindows(),
			});
		});
	});

	describe('checkNodeVersion', () => {
		const originalNodeVersion = process.versions.node;

		beforeEach(() => {
			vi.spyOn(console, 'info').mockImplementation(() => {});
			vi.spyOn(console, 'warn').mockImplementation(() => {});
			vi.spyOn(console, 'error').mockImplementation(() => {});
			vi.spyOn(process, 'exit').mockImplementation(() => {
				throw new Error('process.exit called');
			});
		});

		afterEach(() => {
			Object.defineProperty(process.versions, 'node', {
				value: originalNodeVersion,
				configurable: true,
			});
			vi.restoreAllMocks();
		});

		describe('with lower Node version', () => {
			beforeEach(() => {
				Object.defineProperty(process.versions, 'node', {
					value: '16.13.0',
					configurable: true,
				});
			});

			test('calls console.info', () => {
				try {
					checkNodeVersion();
				} catch {
					// expected: process.exit is mocked to throw
				}
				expect(console.info).toHaveBeenCalledWith('Checks your node version');
			});

			test('calls console.error with expected message', () => {
				try {
					checkNodeVersion();
				} catch {
					// expected: process.exit is mocked to throw
				}
				expect(console.error).toHaveBeenCalledWith(
					`Error: Oblique CLI requires Node.js v${minimumSupportedVersion} or higher. You are using v16.13.0. Please upgrade.`
				);
			});

			test('calls process.exit(1)', () => {
				expect(() => checkNodeVersion()).toThrow('process.exit called');
				expect(process.exit).toHaveBeenCalledWith(1);
			});
		});

		describe('with exact minimum version (supported, aber nicht empfohlen)', () => {
			beforeEach(() => {
				Object.defineProperty(process.versions, 'node', {
					value: minimumSupportedVersion,
					configurable: true,
				});
			});

			test('calls console.info', () => {
				checkNodeVersion();
				expect(console.info).toHaveBeenCalledWith('Checks your node version');
			});

			test('does not call console.error', () => {
				checkNodeVersion();
				expect(console.error).not.toHaveBeenCalled();
			});

			test('does not call process.exit', () => {
				checkNodeVersion();
				expect(process.exit).not.toHaveBeenCalled();
			});
		});

		describe('with the recommended version', () => {
			beforeEach(() => {
				Object.defineProperty(process.versions, 'node', {
					value: getMinimumRecommendedVersion(),
					configurable: true,
				});
			});

			test('calls console.info', () => {
				checkNodeVersion();
				expect(console.info).toHaveBeenCalledWith('Checks your node version');
			});

			test('does not call process.exit', () => {
				checkNodeVersion();
				expect(process.exit).not.toHaveBeenCalled();
			});
		});

		describe('with higher, non-recommended version', () => {
			beforeEach(() => {
				Object.defineProperty(process.versions, 'node', {
					value: '23.0.0',
					configurable: true,
				});
			});

			test('calls console.info', () => {
				checkNodeVersion();
				expect(console.info).toHaveBeenCalledWith('Checks your node version');
			});

			test('calls console.warn with expected message', () => {
				checkNodeVersion();
				expect(console.warn).toHaveBeenCalledWith(
					expect.stringContaining(`Warning: Oblique CLI was tested with Node.js v${recommendedVersion}`)
				);
			});

			test('does not call console.error', () => {
				checkNodeVersion();
				expect(console.error).not.toHaveBeenCalled();
			});

			test('does not call process.exit', () => {
				checkNodeVersion();
				expect(process.exit).not.toHaveBeenCalled();
			});
		});

		describe('parse command arguments', () => {
			const originalArgv = process.argv;

			process.argv = ['/usr/local/bin/node', '/home/dario/.nvm/versions/node/v22.12.0/bin/ob', 'new', 'my-app'];
			const parseResult = parseCommandArguments();

			afterAll(() => {
				process.argv = originalArgv;
			});

			it.each([
				{arg: 'execPath', value: '/usr/local/bin/node'},
				{arg: 'filePath', value: '/home/dario/.nvm/versions/node/v22.12.0/bin/ob'},
				{arg: 'commandName', value: 'new'},
				{arg: 'arguments', value: ['my-app']},
			])('extract the $arg', ({arg, value}) => {
				expect(parseResult[arg as keyof typeof parseResult])[typeof value === 'string' ? 'toBe' : 'toEqual'](value);
			});
		});
	});
});
