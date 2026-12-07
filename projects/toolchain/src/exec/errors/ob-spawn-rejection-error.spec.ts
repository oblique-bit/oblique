import {ObExecError} from './ob-exec-error';
import {ObSpawnRejectionError} from './ob-spawn-rejection-error';

describe(ObSpawnRejectionError.name, () => {
	let error: ObExecError;
	beforeEach(() => {
		error = new ObSpawnRejectionError('tool.cmd', 'cannot be executed without a shell');
	});

	test.each([{instance: Error}, {instance: ObExecError}, {instance: ObSpawnRejectionError}])(
		`instance of $instance.name`,
		({instance}) => {
			expect(error).toBeInstanceOf(instance);
		}
	);

	test('has "ObSpawnRejectionError" name', () => {
		expect(error.name).toBe('ObSpawnRejectionError');
	});

	test('has correct message', () => {
		expect(error.message).toBe("Rejected 'tool.cmd': cannot be executed without a shell");
	});
});
