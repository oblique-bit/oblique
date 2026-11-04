// spawnSync needs to be mocked before it imported. since any other import statement may also import spawnSync, the mock
// need to be the first thing in this file

vi.mock('child_process', () => ({
	spawnSync: vi.fn(),
}));

import {spawnSync} from 'child_process';
import * as commandResolver from './command-resolver';
import {type ObGroupLogger, type ObLogger, obCreateLogger} from '../logger';
import {obExecWithLogging, obExecWithLoggingOrExit} from './exec-with-logging';

describe('exec-with-logging', () => {
	let logger: ObLogger;
	let loggerGroup: ObGroupLogger;
	let result: string | undefined;
	const command = 'my-command';

	beforeEach(() => {
		logger = obCreateLogger(true);
		loggerGroup = logger.group('command');
		vi.spyOn(loggerGroup, 'step').mockImplementation(() => {});
		vi.spyOn(loggerGroup, 'logRawOutput').mockImplementation(() => {});
		vi.spyOn(loggerGroup, 'stepError').mockImplementation(() => {});
		vi.spyOn(process, 'exit').mockImplementation((() => {}) as unknown as (code?: number) => never);
	});

	describe.each([{cmd: obExecWithLogging}, {cmd: obExecWithLoggingOrExit}])('$cmd.name success', ({cmd}) => {
		beforeEach(() => {
			(spawnSync as vi.Mock).mockReturnValueOnce({
				pid: 1,
				output: [''],
				stderr: null,
				signal: null,
				stdout: 'ok',
				status: 0,
			});

			result = cmd({logger: loggerGroup, command});
		});

		test('logs the step', () => {
			expect(loggerGroup.step).toHaveBeenCalledWith(`Execute: ${command}`);
		});

		test('logs the command output', () => {
			expect(loggerGroup.logRawOutput).toHaveBeenCalledWith('ok');
		});

		test('returns the command output', () => {
			expect(result).toBe('ok');
		});
	});

	describe.each([
		{cmd: obExecWithLogging, exit: false},
		{cmd: obExecWithLoggingOrExit, exit: true},
	])('$cmd.name failing', ({cmd, exit}) => {
		describe.each([
			{
				desc: 'stderr',
				throws: {
					stderr: 'something went wrong',
					stdout: undefined,
				},
				error: 'something went wrong (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'stdout',
				throws: {
					stderr: undefined,
					stdout: 'something went wrong',
				},
				error: 'something went wrong (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'invalid stderr & stdout',
				throws: {
					stderr: undefined,
					stdout: undefined,
				},
				error: '{} (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'Error with stack',
				throws: getErrorWithLimitedStack(),
				error: 'Error: boom (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'Error without stack',
				throws: getErrorWithoutStack(),
				error: 'boom (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'Error with numeric status',
				throws: {status: 42, stdout: 'boom'},
				error: 'boom (status: 42)',
				exitCode: 42,
			},
			{
				desc: 'Error with non-numeric status',
				throws: {status: '42', stdout: 'boom'},
				error: 'boom (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'Error with signal',
				throws: {signal: 'SIGKILL', stdout: 'boom'},
				error: 'boom (status: 137)',
				exitCode: 137,
			},
			{
				desc: 'Error with invalid signal',
				throws: {signal: true, stdout: 'boom'},
				error: 'boom (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'Error with unknown signal',
				throws: {signal: 'signal', stdout: 'boom'},
				error: 'boom (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'string',
				throws: 'boom',
				error: 'boom (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'number',
				throws: 42,
				error: '42 (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'boolean',
				throws: false,
				error: 'false (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'object',
				throws: {error: true},
				error: '{"error":true} (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'object',
				throws: getNonSerializableError(),
				error: 'Unknown error (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'array',
				throws: ['error'],
				error: '["error"] (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'null',
				throws: null,
				error: 'Unknown error (status: 1)',
				exitCode: 1,
			},
			{
				desc: 'undefined',
				throws: undefined,
				error: 'Unknown error (status: 1)',
				exitCode: 1,
			},
		])('with $desc', ({throws, error, exitCode}) => {
			beforeEach(() => {
				(spawnSync as vi.Mock).mockImplementationOnce(() => {
					throw throws;
				});
				result = cmd({logger: loggerGroup, command});
			});

			afterEach(() => {
				vi.resetAllMocks();
			});

			test('logs the step', () => {
				expect(loggerGroup.step).toHaveBeenCalledWith(`Execute: ${command}`);
			});

			test('logs the error output', () => {
				expect(loggerGroup.logRawOutput).toHaveBeenCalledWith(error);
			});

			test('logs the step error', () => {
				expect(loggerGroup.stepError).toHaveBeenCalled();
			});

			test('returns undefined', () => {
				expect(result).toBeUndefined();
			});

			test(`do ${exit ? '' : 'not'} exit`, () => {
				if (exit) {
					expect(process.exit).toHaveBeenCalledWith(exitCode);
				} else {
					expect(process.exit).not.toHaveBeenCalled();
				}
			});
		});
	});

	// The resolver rejects batch files that cannot be spawned without a shell before `spawnSync` is ever called,
	// so this failure mode cannot be reached by stubbing `spawnSync`.
	describe.each([
		{cmd: obExecWithLogging, exit: false},
		{cmd: obExecWithLoggingOrExit, exit: true},
	])('$cmd.name with an unresolvable command', ({cmd, exit}) => {
		const resolverError = new Error("'tool.cmd' is a batch file and cannot be executed without a shell");

		beforeEach(() => {
			vi.spyOn(commandResolver, 'resolveSpawnTarget').mockImplementationOnce(() => {
				throw resolverError;
			});
			result = cmd({logger: loggerGroup, command});
		});

		afterEach(() => {
			vi.resetAllMocks();
		});

		test('logs the step', () => {
			expect(loggerGroup.step).toHaveBeenCalledWith(`Execute: ${command}`);
		});

		test('logs the resolver error', () => {
			expect(loggerGroup.logRawOutput).toHaveBeenCalledWith(expect.stringContaining(resolverError.message));
		});

		test('logs the step error', () => {
			expect(loggerGroup.stepError).toHaveBeenCalled();
		});

		test('returns undefined', () => {
			expect(result).toBeUndefined();
		});

		test(`do ${exit ? '' : 'not'} exit`, () => {
			if (exit) {
				expect(process.exit).toHaveBeenCalledWith(1);
			} else {
				expect(process.exit).not.toHaveBeenCalled();
			}
		});
	});
});

/**
 * This keeps only the 1st line of the stack because other lines are platform and user dependent, making them impossible to test
 */
function getErrorWithLimitedStack(): Error {
	const error = new Error('boom');
	error.stack = error.stack.split('\n')[0];
	return error;
}

function getErrorWithoutStack(): Error {
	const error = new Error('boom');
	error.stack = undefined;
	return error;
}

function getNonSerializableError(): Record<string, unknown> {
	const error = {self: null};
	error.self = error;
	return error;
}
