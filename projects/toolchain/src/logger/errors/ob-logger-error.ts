/**
 * Base abstract error class for all custom errors thrown by the Oblique logger.
 *
 * Subclasses extend this class to create specific logger-related errors:
 * - {@link ObLoggerInactiveGroupError}
 * - {@link ObLoggerNoActiveStepError}
 *
 * @abstract
 * @extends Error
 */
export abstract class ObLoggerError extends Error {
	protected constructor(message: string) {
		super(message);
		this.name = new.target.name;
		Object.setPrototypeOf(this, new.target.prototype);
	}
}
