/*
 * AI GENERATED CODE: This snippet was produced or modified by AI. Review it carefully before relying on it.
 * Model: GLM 5.3 Flash
 * Prompt: write the unit tests for the newly created ObUrlService
 */
import {TestBed} from '@angular/core/testing';
import {ObUrlService} from './url.service';

const queryParametersRegex = /[?&][^#]*/;
const fragmentRegex = /#[^?&]*/;

describe(ObUrlService.name, () => {
	let service: ObUrlService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(ObUrlService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});

	describe('extractUrlPart', () => {
		describe('with the query parameters regex', () => {
			it.each([
				{url: '/some/path?alpha=1', expected: 'alpha=1'},
				{url: '/some/path?alpha=1&beta=2', expected: 'alpha=1&beta=2'},
				{url: '/some/path?alpha=1&beta=2#fragment', expected: 'alpha=1&beta=2'},
				{url: '/some/path?', expected: ''},
			])('should extract "$expected" from "$url"', ({url, expected}) => {
				expect(service.extractUrlPart(url, queryParametersRegex)).toBe(expected);
			});

			it('should return undefined when the url has no query parameters', () => {
				expect(service.extractUrlPart('/some/path#fragment', queryParametersRegex)).toBeUndefined();
			});
		});

		describe('with the fragment regex', () => {
			it.each([
				{url: '/some/path#fragment', expected: 'fragment'},
				{url: '/some/path?alpha=1#fragment', expected: 'fragment'},
				{url: '/some/path#', expected: ''},
			])('should extract "$expected" from "$url"', ({url, expected}) => {
				expect(service.extractUrlPart(url, fragmentRegex)).toBe(expected);
			});

			it('should return undefined when the url has no fragment', () => {
				expect(service.extractUrlPart('/some/path?alpha=1', fragmentRegex)).toBeUndefined();
			});
		});
	});

	describe('formatQueryParameters', () => {
		it('should return undefined when there are no parameters', () => {
			expect(service.formatQueryParameters(undefined)).toBeUndefined();
		});

		it('should return a single parameter', () => {
			expect(service.formatQueryParameters('alpha=1')).toEqual({alpha: '1'});
		});

		it('should return multiple parameters', () => {
			expect(service.formatQueryParameters('alpha=1&beta=2&gamma=3')).toEqual({
				alpha: '1',
				beta: '2',
				gamma: '3',
			});
		});

		it('should keep the last value of a duplicated parameter', () => {
			expect(service.formatQueryParameters('alpha=1&alpha=2')).toEqual({alpha: '2'});
		});

		it('should ignore everything after a second "="', () => {
			expect(service.formatQueryParameters('alpha=1=2')).toEqual({alpha: '1'});
		});

		it('should set undefined as value for a parameter without "="', () => {
			expect(service.formatQueryParameters('alpha')).toEqual({alpha: undefined});
		});

		it('should format the parameters extracted from a url', () => {
			const parameters = service.extractUrlPart('/some/path?alpha=1&beta=2#fragment', queryParametersRegex);

			expect(service.formatQueryParameters(parameters)).toEqual({alpha: '1', beta: '2'});
		});
	});
});
