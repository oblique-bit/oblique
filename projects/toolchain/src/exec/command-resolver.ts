/*
 * DUPLICATED CODE: This file is a verbatim copy of `projects/cli/src/utils/command-resolver.ts`
 * (OUI-4645). The two packages are independent — @oblique/cli does not depend on @oblique/toolchain, and
 * a cross-package import is blocked by toolchain's `rootDir: "src/"` build (tsconfig.lib.json /
 * tsconfig.esm.json).
 */
import {statSync} from 'node:fs';
import path from 'node:path';
import type {SpawnTarget} from './types.js';
import {ObSpawnRejectionError} from './errors/ob-spawn-rejection-error.js';

/**
 * Resolves the command and its arguments to something that can be spawned without a shell.
 *
 * On Windows, `.cmd` and `.bat` files cannot be spawned without a shell (Node throws `EINVAL`, see CVE-2024-27980)
 * and spawning them through `cmd.exe` re-parses every argument, which allows command injection. `npm` and `npx` are
 * therefore executed as `node <npm-cli.js|npx-cli.js> ...args`, using the entry points shipped next to their `.cmd`
 * wrappers. Any other batch file is rejected.
 *
 * On other platforms, or for real executables, the resolved command and the arguments are returned as-is.
 *
 * @param command The command to resolve, for example `npm`
 * @param args The arguments of the command
 * @returns The command and arguments to pass to a shell-free process spawn
 * @throws {ObSpawnRejectionError} If the command resolves to a batch file that cannot be spawned without a shell.
 */
export function resolveSpawnTarget(command: string, args: string[]): SpawnTarget {
	if (process.platform !== 'win32') {
		return {command, args};
	}

	const resolved = resolveWindowsCommand(command);
	if (!isBatchFile(resolved)) {
		return {command: resolved, args};
	}

	const entryPoint = findNpmEntryPoint(resolved);
	if (!entryPoint) {
		throw new ObSpawnRejectionError(resolved, 'is a batch file and cannot be executed without a shell');
	}

	return {command: process.execPath, args: [entryPoint, ...args]};
}

/**
 * Resolves a Windows command using its explicit executable extension or the directories in `PATH`.
 *
 * An existing file with an extension listed in `PATHEXT` is returned as-is. Otherwise, each
 * extension in `PATHEXT` is tried in the current working directory and then each `PATH` directory,
 * preserving directory order. If no matching file is found, the command is returned unchanged.
 *
 * @param command The command to resolve, for example `npm`
 * @returns The resolved executable path, or the original command if no executable is found
 */
function resolveWindowsCommand(command: string): string {
	if (isExistingFile(command) && hasExecutableExtension(command)) {
		return command;
	}

	return findExecutable(command) ?? command;
}

function isBatchFile(command: string): boolean {
	return ['.cmd', '.bat'].includes(path.extname(command).toLowerCase());
}

function findNpmEntryPoint(batchFile: string): string | undefined {
	const name = path.basename(batchFile, path.extname(batchFile)).toLowerCase();
	if (name !== 'npm' && name !== 'npx') {
		return undefined;
	}

	const binDirectory = path.dirname(batchFile);
	const entryPoints = [
		path.join(binDirectory, 'node_modules', 'npm', 'bin', `${name}-cli.js`),
		path.join(path.dirname(binDirectory), 'npm', 'bin', `${name}-cli.js`),
	];
	return entryPoints.find(isExistingFile);
}

function hasExecutableExtension(command: string): boolean {
	const pathExt = process.env['PATHEXT'];
	if (!pathExt) {
		return true;
	}

	const extension = path.extname(command).toLowerCase();
	return pathExt.split(';').some(pathExtension => pathExtension.toLowerCase() === extension);
}

function findExecutable(command: string): string | undefined {
	const pathExt = process.env['PATHEXT'];
	const pathValue = process.env['PATH'];
	if (!pathExt || !pathValue) {
		return undefined;
	}

	const extensions = pathExt.split(';').filter(extension => extension.length > 0);
	const directories = [process.cwd(), ...pathValue.split(';')];

	const candidates = directories.flatMap(directory =>
		extensions.map(extension => path.resolve(directory, `${command}${extension}`))
	);
	return candidates.find(isExistingFile);
}

function isExistingFile(candidate: string): boolean {
	return statSync(candidate, {throwIfNoEntry: false})?.isFile() ?? false;
}
