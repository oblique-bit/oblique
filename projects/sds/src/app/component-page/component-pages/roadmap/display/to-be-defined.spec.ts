import {ToBeDefined} from './to-be-defined';

describe(ToBeDefined.name, () => {
	const pipe = new ToBeDefined();

	test('creation', () => {
		expect(pipe).toBeTruthy();
	});

	describe(ToBeDefined.prototype.transform.name, () => {
		test('add abbr for null', () => {
			expect(pipe.transform(null)).toBe('<abbr title="To Be Defined">TBD</abbr>');
		});

		describe('return input with', () => {
			test.each([
				{desc: '', value: ''},
				{desc: 'string', value: 'string'},
			])('$desc', ({value}) => {
				expect(pipe.transform(value)).toBe(value);
			});
		});
	});
});
