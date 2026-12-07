import {ObExecError} from './ob-exec-error.js';

/**
 * Error thrown when the {@link obSpawnCommand} function rejects a command before spawning it.
 *
 * Unlike {@link ObSpawnError}, which reports a failure of the underlying command, this error means the command
 * itself is not supported: on Windows, a batch file other than `npm` or `npx` cannot be spawned without a shell.
 *
 * @extends ObExecError
 */
export class ObSpawnRejectionError extends ObExecError {
	constructor(command: string, message: string) {
		super(`Rejected '${command}': ${message}`);
		this.name = 'ObSpawnRejectionError';
		Object.setPrototypeOf(this, ObSpawnRejectionError.prototype);
	}
}
