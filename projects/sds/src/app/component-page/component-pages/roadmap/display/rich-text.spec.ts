import {RichText} from './rich-text';

describe(RichText.name, () => {
	const pipe = new RichText();

	test('creation', () => {
		expect(pipe).toBeTruthy();
	});

	describe(RichText.prototype.transform.name, () => {
		test.each([
			{
				desc: 'with a single new line',
				input: 'some text\non a new line',
				result: 'some text<br>on a new line',
			},
			{
				desc: 'with multiple consecutive new lines',
				input: 'some text\n\non a new line',
				result: 'some text<br><br>on a new line',
			},
			{
				desc: 'with multiple disjoint new lines',
				input: 'some\ntext\non\na\nnew\nline',
				result: 'some<br>text<br>on<br>a<br>new<br>line',
			},
			{
				desc: 'without any new line',
				input: 'some text on the same line',
				result: 'some text on the same line',
			},
		])('$desc', ({input, result}) => {
			expect(pipe.transform(input)).toBe(result);
		});

		test.each([
			{
				desc: 'single trailing backtick',
				input: 'some text with a single`',
				result: 'some text with a single`',
			},
			{
				desc: 'single leading backtick',
				input: '`some text with a single',
				result: '`some text with a single',
			},
			{
				desc: 'single backtick',
				input: 'some text ` with a single backtick',
				result: 'some text ` with a single backtick',
			},
			{
				desc: 'double backticks',
				input: 'some text with `double` backticks',
				result: 'some text with <code>double</code> backticks',
			},
			{
				desc: 'double backticks around',
				input: '`some text with double backticks`',
				result: '<code>some text with double backticks</code>',
			},
			{
				desc: 'triple backticks',
				input: 'some text with `triple` backticks`',
				result: 'some text with <code>triple</code> backticks`',
			},
		])('$desc', ({input, result}) => {
			expect(pipe.transform(input)).toBe(result);
		});
	});

	/*
	 * AI GENERATED CODE: This snippet was produced or modified by AI. Review it carefully before relying on it.
	 * Model: GLM 5.3 Flash
	 * Prompt: cover html special characters so they are escaped instead of being parsed as markup
	 */
	describe('html special characters', () => {
		test.each([
			{
				desc: 'less than',
				input: 'a < b',
				result: 'a &lt; b',
			},
			{
				desc: 'greater than',
				input: 'a > b',
				result: 'a &gt; b',
			},
			{
				desc: 'ampersand',
				input: 'a & b',
				result: 'a &amp; b',
			},
			{
				desc: 'already escaped entity',
				input: '&lt;div&gt;',
				result: '&amp;lt;div&amp;gt;',
			},
			{
				desc: 'script tag',
				input: '<script>alert("x")</script>',
				result: '&lt;script&gt;alert("x")&lt;/script&gt;',
			},
			{
				desc: 'special characters next to formatted content',
				input: 'a < b\n`code` <tag>',
				result: 'a &lt; b<br><code>code</code> &lt;tag&gt;',
			},
		])('$desc', ({input, result}) => {
			expect(pipe.transform(input)).toBe(result);
		});
	});
});
