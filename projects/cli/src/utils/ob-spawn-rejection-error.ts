/*
 * DUPLICATED CODE: This file is a verbatim copy of
 * `projects/toolchain/src/exec/errors/ob-spawn-rejection-error.ts` (OUI-4645). The two packages are independent —
 * @oblique/cli does not depend on @oblique/toolchain, and a cross-package import is blocked by toolchain's
 * `rootDir: "src/"` build (tsconfig.lib.json / tsconfig.esm.json).
 */

/**
 * Error thrown when the {@link spawnCommand} function rejects a command before spawning it.
 *
 * Unlike a spawn failure, which reports a failure of the underlying command, this error means the command itself
 * is not supported: on Windows, a batch file other than `npm` or `npx` cannot be spawned without a shell.
 *
 * @extends Error
 */
export class ObSpawnRejectionError extends Error {
	constructor(command: string, message: string) {
		super(`Rejected '${command}': ${message}`);
		this.name = 'ObSpawnRejectionError';
		Object.setPrototypeOf(this, ObSpawnRejectionError.prototype);
	}
}
