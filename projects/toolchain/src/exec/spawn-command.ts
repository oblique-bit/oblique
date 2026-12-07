import {type SpawnSyncOptions, type SpawnSyncOptionsWithStringEncoding, spawnSync} from 'child_process';
import type {SpawnTarget} from './types.js';
import {resolveSpawnTarget} from './command-resolver.js';
import {ObSpawnSignalError} from './errors/ob-spawn-signal-error.js';
import {ObSpawnError} from './errors/ob-spawn-error.js';
import {ObSpawnExitError} from './errors/ob-spawn-exit-error.js';

/**
 * This method wraps the {@link spawnSync} command with meaningful error management.
 *
 * The command is never run through a shell. On Windows, `.cmd` and `.bat` files cannot be spawned without one
 * (Node throws `EINVAL`, see CVE-2024-27980), so only `npm` and `npx` are supported there: they are executed as
 * `node <npm-cli.js|npx-cli.js> ...args`. Any other batch file is rejected with an {@link ObSpawnRejectionError}.
 *
 * @param command The name of the command to execute, for example `npm`
 * @param args The arguments of the command, for example ["install"]
 * @param options Options passed to `spawnSync`.
 * @returns The stdout of the command if everything went well.
 * @throws {ObSpawnRejectionError} If the command resolves to a batch file other than `npm` or `npx` on Windows.
 * @throws {ObSpawnError} If the process fails to spawn.
 * @throws {ObSpawnSignalError} If the process is terminated by a signal.
 * @throws {ObSpawnExitError} If the process exits with a non-zero status.
 */
export function obSpawnCommand(
	command: string,
	args: string[],
	options: Omit<SpawnSyncOptions, 'encoding' | 'shell'> = {}
): string {
	const target: SpawnTarget = resolveSpawnTarget(command, args);
	const opts: SpawnSyncOptionsWithStringEncoding = {
		...options,
		encoding: 'utf8',
	};
	const result = spawnSync(target.command, target.args, opts);

	if (result.error) {
		throw new ObSpawnError([command, ...args].join(' '), result.error.message);
	}

	if (result.signal) {
		throw new ObSpawnSignalError(result.signal);
	}

	if (result.status) {
		throw new ObSpawnExitError(result.status, result.stderr);
	}

	return result.stdout;
}
