import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import {resolveSpawnTarget} from './command-resolver.js';
import {ObSpawnRejectionError} from './errors/ob-spawn-rejection-error.js';

describe(resolveSpawnTarget.name, () => {
	let tempDir: string;
	const originalPlatform = process.platform;

	beforeEach(() => {
		tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'command-resolver-'));
	});

	afterEach(() => {
		fs.rmSync(tempDir, {recursive: true, force: true});
		Object.defineProperty(process, 'platform', {value: originalPlatform, configurable: true});
		vi.unstubAllEnvs();
	});

	function mockWindowsPlatform(): void {
		Object.defineProperty(process, 'platform', {value: 'win32', configurable: true});
		vi.stubEnv('PATHEXT', '.cmd;.exe');
		vi.stubEnv('PATH', tempDir);
	}

	function createNpmInstallation(): string {
		const binDirectory = path.join(tempDir, 'node_modules', 'npm', 'bin');
		fs.mkdirSync(binDirectory, {recursive: true});
		fs.writeFileSync(path.join(binDirectory, 'npm-cli.js'), '');
		fs.writeFileSync(path.join(binDirectory, 'npx-cli.js'), '');
		return binDirectory;
	}

	test('returns the command and arguments unchanged on non-Windows platforms', () => {
		Object.defineProperty(process, 'platform', {value: 'linux', configurable: true});
		expect(resolveSpawnTarget('npm', ['install'])).toEqual({command: 'npm', args: ['install']});
	});

	describe('on Windows', () => {
		beforeEach(mockWindowsPlatform);

		describe('npm and npx', () => {
			test.each(['npm', 'npx'])('runs %s through node and its CLI entry point', name => {
				const binDirectory = createNpmInstallation();
				fs.writeFileSync(path.join(tempDir, `${name}.cmd`), '');

				expect(resolveSpawnTarget(name, ['a', '&& calc'])).toEqual({
					command: process.execPath,
					args: [path.join(binDirectory, `${name}-cli.js`), 'a', '&& calc'],
				});
			});

			test.each(['npm', 'npx'])('runs %s through node with a project-local npm installation', name => {
				const nodeModulesDirectory = path.join(tempDir, 'node_modules');
				const binDirectory = path.join(nodeModulesDirectory, '.bin');
				const npmBinDirectory = path.join(nodeModulesDirectory, 'npm', 'bin');
				fs.mkdirSync(binDirectory, {recursive: true});
				fs.mkdirSync(npmBinDirectory, {recursive: true});
				fs.writeFileSync(path.join(binDirectory, `${name}.cmd`), '');
				fs.writeFileSync(path.join(npmBinDirectory, `${name}-cli.js`), '');
				vi.stubEnv('PATH', binDirectory);

				expect(resolveSpawnTarget(name, ['install'])).toEqual({
					command: process.execPath,
					args: [path.join(npmBinDirectory, `${name}-cli.js`), 'install'],
				});
			});

			test('throws when its CLI entry point is missing', () => {
				fs.writeFileSync(path.join(tempDir, 'npm.cmd'), '');

				expect(() => resolveSpawnTarget('npm', [])).toThrow(ObSpawnRejectionError);
			});
		});

		describe('executables', () => {
			test('spawns a real executable directly', () => {
				const executable = path.join(tempDir, 'tool with space.exe');
				fs.writeFileSync(executable, '');

				expect(resolveSpawnTarget('tool with space', ['arg'])).toEqual({command: executable, args: ['arg']});
			});

			test('returns the command as-is when it already exists', () => {
				const existing = path.join(tempDir, 'tool.exe');
				fs.writeFileSync(existing, '');

				expect(resolveSpawnTarget(existing, [])).toEqual({command: existing, args: []});
			});

			test('prefers a PATHEXT executable over an existing extensionless file', () => {
				const base = path.join(tempDir, 'tool');
				const executable = `${base}.exe`;
				fs.writeFileSync(base, '');
				fs.writeFileSync(executable, '');

				expect(resolveSpawnTarget(base, [])).toEqual({command: executable, args: []});
			});

			test('does not let a directory with the same name shadow the executable', () => {
				fs.mkdirSync(path.join(tempDir, 'tool'));
				const executable = path.join(tempDir, 'tool.exe');
				fs.writeFileSync(executable, '');

				expect(resolveSpawnTarget('tool', [])).toEqual({command: executable, args: []});
			});

			test('returns the command unchanged when the as-given candidate is a directory', () => {
				fs.mkdirSync(path.join(tempDir, 'tool'));
				const candidate = path.join(tempDir, 'tool');

				expect(resolveSpawnTarget(candidate, [])).toEqual({command: candidate, args: []});
			});

			test('returns the command unchanged when PATHEXT is missing', () => {
				vi.stubEnv('PATHEXT', undefined as unknown as string);

				expect(resolveSpawnTarget('does-not-exist', [])).toEqual({command: 'does-not-exist', args: []});
			});

			test('returns an existing command when PATHEXT is missing', () => {
				vi.stubEnv('PATHEXT', undefined as unknown as string);
				const existing = path.join(tempDir, 'tool');
				fs.writeFileSync(existing, '');

				expect(resolveSpawnTarget(existing, [])).toEqual({command: existing, args: []});
			});

			test('returns the command unchanged when PATH is missing', () => {
				vi.stubEnv('PATH', undefined as unknown as string);

				expect(resolveSpawnTarget('does-not-exist', [])).toEqual({command: 'does-not-exist', args: []});
			});

			test('returns the command unchanged when PATHEXT is empty', () => {
				vi.stubEnv('PATHEXT', '');

				expect(resolveSpawnTarget('does-not-exist', [])).toEqual({command: 'does-not-exist', args: []});
			});

			test('returns the absolute command with the appended extension as-is', () => {
				const base = path.join(tempDir, 'tool');
				fs.writeFileSync(`${base}.exe`, '');

				expect(resolveSpawnTarget(base, [])).toEqual({command: `${base}.exe`, args: []});
			});

			test('finds the command in the current working directory with the first extension', () => {
				const originalCwd = process.cwd();
				const cwdDir = fs.mkdtempSync(path.join(os.tmpdir(), 'command-resolver-cwd-'));
				const candidate = path.join(cwdDir, 'tool.exe');
				fs.writeFileSync(candidate, '');
				try {
					process.chdir(cwdDir);
					vi.stubEnv('PATH', tempDir);

					expect(resolveSpawnTarget('tool', [])).toEqual({command: candidate, args: []});
				} finally {
					process.chdir(originalCwd);
					fs.rmSync(cwdDir, {recursive: true, force: true});
				}
			});

			test('finds the command in a PATH directory with the first extension', () => {
				const candidate = path.join(tempDir, 'tool.exe');
				fs.writeFileSync(candidate, '');

				expect(resolveSpawnTarget('tool', [])).toEqual({command: candidate, args: []});
			});

			test('finds the command in a PATH directory with a later extension', () => {
				const candidate = path.join(tempDir, 'tool.exe');
				fs.writeFileSync(candidate, '');

				expect(resolveSpawnTarget('tool', [])).toEqual({command: candidate, args: []});
			});

			test('prefers an earlier PATH directory over a later extension', () => {
				const firstPathDir = fs.mkdtempSync(path.join(os.tmpdir(), 'command-resolver-first-'));
				const secondPathDir = fs.mkdtempSync(path.join(os.tmpdir(), 'command-resolver-second-'));
				const exeInFirstDir = path.join(firstPathDir, 'tool.exe');
				const cmdInSecondDir = path.join(secondPathDir, 'tool.cmd');
				fs.writeFileSync(exeInFirstDir, '');
				fs.writeFileSync(cmdInSecondDir, '');
				try {
					vi.stubEnv('PATH', `${firstPathDir};${secondPathDir}`);

					expect(resolveSpawnTarget('tool', [])).toEqual({command: exeInFirstDir, args: []});
				} finally {
					fs.rmSync(firstPathDir, {recursive: true, force: true});
					fs.rmSync(secondPathDir, {recursive: true, force: true});
				}
			});

			test('skips empty extensions in PATHEXT', () => {
				vi.stubEnv('PATHEXT', ';.exe;');
				const candidate = path.join(tempDir, 'tool.exe');
				fs.writeFileSync(candidate, '');

				expect(resolveSpawnTarget('tool', [])).toEqual({command: candidate, args: []});
			});

			test('returns the command unchanged when nothing is found', () => {
				expect(resolveSpawnTarget('missing', [])).toEqual({command: 'missing', args: []});
			});

			test('returns an absolute command path containing a space without quoting it', () => {
				const candidate = path.join(tempDir, 'tool with space.exe');
				fs.writeFileSync(candidate, '');

				expect(resolveSpawnTarget(candidate, [])).toEqual({command: candidate, args: []});
			});
		});

		describe('batch files', () => {
			test('throws for any other batch file', () => {
				fs.writeFileSync(path.join(tempDir, 'tool.cmd'), '');
				fs.writeFileSync(path.join(tempDir, 'other.bat'), '');

				expect(() => resolveSpawnTarget('tool', [])).toThrow(ObSpawnRejectionError);
				expect(() => resolveSpawnTarget(path.join(tempDir, 'other.bat'), [])).toThrow(ObSpawnRejectionError);
			});
		});
	});
});
