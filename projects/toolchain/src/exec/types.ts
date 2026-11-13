import type {SpawnSyncOptionsWithStringEncoding} from 'child_process';
import type {ObGroupLogger} from '../logger/index.js';

/** A command and its arguments, ready to pass to a shell-free process spawn. */
export interface SpawnTarget {
	/** The executable to spawn. */
	command: string;
	/** The arguments to pass to the executable. */
	args: string[];
}

export type ObExecOptions = ObExecOptionsFatal | ObExecOptionsNonFatal;

export type ObExecOptionsFatal = ObExecParams & {
	isFatal: true;
};

export type ObExecOptionsNonFatal = ObExecParams & {
	isFatal: false;
};

export interface ObExecParams {
	logger: ObGroupLogger;
	/**
	 * The command to execute, for example `npm`.
	 *
	 * @remarks
	 * The command is never run through a shell. On Windows, `.cmd` and `.bat` files cannot be spawned without one,
	 * so only `npm` and `npx` are supported there; any other batch file is rejected at runtime.
	 */
	command: string;
	args?: string[];
	options?: SpawnSyncOptionsWithStringEncoding;
}
