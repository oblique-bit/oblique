/**
 * Base abstract error class for all custom errors thrown by the Oblique exec feature.
 *
 * Subclasses extend this class to create specific exec-related errors:
 * - {@link ObSpawnError}
 * - {@link ObSpawnRejectionError}
 * - {@link ObSpawnSignalError}
 * - {@link ObSpawnExitError}
 *
 * @abstract
 * @extends Error
 */
export abstract class ObExecError extends Error {
	protected constructor(message: string) {
		super(message);
		this.name = new.target.name;
		Object.setPrototypeOf(this, new.target.prototype);
	}
}
