import {ObIsUserLoggedInPipe} from './is-user-logged-in.pipe';
import {ObEQualityOfAuthentication} from '../service-navigation.model';

describe('IsUserLoggedInPipe', () => {
	const pipe = new ObIsUserLoggedInPipe();
	it('create an instance', () => {
		expect(pipe).toBeTruthy();
	});

	describe('transform', () => {
		describe.each([undefined, ObEQualityOfAuthentication.ANONYMOUS, ObEQualityOfAuthentication.WEAK])(
			'With "%s" as qualityOfAuthentication',
			qualityOfAuthentication => {
				it('should be false', () => {
					expect(pipe.transform(qualityOfAuthentication)).toBe(false);
				});
			}
		);

		describe.each([
			ObEQualityOfAuthentication.NORMAL,
			ObEQualityOfAuthentication.VERIFIED,
			ObEQualityOfAuthentication.STRONG,
			ObEQualityOfAuthentication.VERY_STRONG,
		])('With "%s" as qualityOfAuthentication', qualityOfAuthentication => {
			it('should be true', () => {
				expect(pipe.transform(qualityOfAuthentication)).toBe(true);
			});
		});
	});
});
