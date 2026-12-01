import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'path';
import {AddScriptloader} from './script-loader';
import {Files} from './files';
import {Log} from './log';

const cssActivationScript = `document.querySelectorAll('link[data-beasties-media]').forEach(function(l){l.media=l.getAttribute('data-beasties-media');l.removeAttribute('data-beasties-media')})`;

const angularIndexFile = `<!doctype html>
<html>
	<head>
		<link rel="stylesheet" href="styles.6864b00043767267.css" media="print" data-beasties-media="all"><noscript><link rel="stylesheet" href="styles.6864b00043767267.css"></noscript>
	</head>
	<body>
		<sb-root></sb-root>
		<script src="runtime.97fa31ebc225a071.js" type="module"></script><script src="scripts.bc46e8a361e6db5c.js" defer></script><script src="main.6533c80d451f459c.js" type="module"></script><script>${cssActivationScript}</script>
	</body>
</html>`;

const legacyIndexFile = `<!doctype html>
<html>
	<head>
		<link rel="stylesheet" href="styles.6864b00043767267.css" media="print" onload="this.media='all'">
	</head>
	<body>
		<sb-root></sb-root>
		<script src="runtime.97fa31ebc225a071.js" type="module"></script><script src="main.6533c80d451f459c.js" type="module"></script>
	</body>
</html>`;

function getInlineScriptContents(fileContent: string): string[] {
	const inlineScriptRegex = /<script(?<attributes>\s[^>]*)?>(?<content>[\s\S]*?)<\/script>/g;
	return [...fileContent.matchAll(inlineScriptRegex)]
		.filter(match => !match.groups.attributes?.includes('src='))
		.map(match => match.groups.content);
}

function withTemporaryFiles(
	test: (addScriptloader: AddScriptloader, indexFile: string, securityHeadersFile: string) => void
): void {
	const directory = mkdtempSync(path.join(tmpdir(), 'oblique-script-loader-'));
	const indexFile = path.join(directory, 'index.html');
	const securityHeadersFile = path.join(directory, 'security_headers.conf');
	Files.write(securityHeadersFile, `script-src 'script-src-hash-placeholder' 'strict-dynamic';`);
	const addScriptloader = AddScriptloader.initialize();
	Log.start('Script loader');
	try {
		test(addScriptloader, indexFile, securityHeadersFile);
	} finally {
		Log.success();
		addScriptloader.finalize();
		Files.remove(directory);
	}
}

void describe('AddScriptloader', () => {
	void describe('addScriptLoaders', () => {
		void it('keeps inline scripts that share a line with the script tags', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				Files.write(indexFile, angularIndexFile);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				assert.ok(fileContent.includes(`<script>${cssActivationScript}</script>`));
				assert.deepEqual(
					[...fileContent.matchAll(/<script/g)].length,
					2,
					'the index file should only contain the script loader and the inline script'
				);
			});
		});

		void it('replaces all script tags with a single script loader', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				Files.write(indexFile, angularIndexFile);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				assert.equal([...fileContent.matchAll(/document\.body\.appendChild/g)].length, 1);
				assert.ok(!fileContent.includes('<script src='));
				const expectedScripts = [
					{src: 'runtime.97fa31ebc225a071.js', type: 'module'},
					{src: 'scripts.bc46e8a361e6db5c.js', defer: true},
					{src: 'main.6533c80d451f459c.js', type: 'module'},
				];
				assert.ok(fileContent.includes(JSON.stringify(expectedScripts)));
			});
		});

		void it('keeps the onload handling for stylesheets that use the onload attribute', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				Files.write(indexFile, legacyIndexFile);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				assert.ok(!fileContent.includes('onload='));
				assert.ok(fileContent.includes('load-handler'));
				assert.ok(fileContent.includes(`Array.from(document.querySelectorAll('[load-handler]'))`));
			});
		});

		void it('adds the onload handler once when inline scripts are present', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				const indexFileContent = `<!doctype html><html><head><link rel="stylesheet" href="styles.6864b00043767267.css" media="print" onload="this.media='all'"><script src="runtime.97fa31ebc225a071.js" type="module"></script></head><body><script>inlineOne()</script><script>inlineTwo()</script></body></html>`;
				Files.write(indexFile, indexFileContent);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				assert.equal([...fileContent.matchAll(/Array\.from\(document\.querySelectorAll/g)].length, 1);
				assert.equal([...fileContent.matchAll(/<script/g)].length, 4);
			});
		});

		void it('keeps replacement patterns such as $& in script attributes', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				const indexFileContent = `<!doctype html><html><head><script src="main.6533c80d451f459c.js" type="$&"></script></head><body></body></html>`;
				Files.write(indexFile, indexFileContent);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				assert.ok(fileContent.includes('"type":"$&"'));
				assert.ok(!fileContent.includes('"type":"SCRIPT_ARRAY"'));
			});
		});

		void it('finds script tags regardless of the attribute order', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				const indexFileContent = `<!doctype html><html><head><script type="module" src="runtime.97fa31ebc225a071.js"></script></head><body></body></html>`;
				Files.write(indexFile, indexFileContent);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				assert.ok(!fileContent.includes('<script type="module" src='));
				assert.ok(fileContent.includes(JSON.stringify([{src: 'runtime.97fa31ebc225a071.js', type: 'module'}])));
			});
		});

		void it('keeps the rest of the document byte-identical', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				Files.write(indexFile, angularIndexFile);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				const prefix = angularIndexFile.slice(0, angularIndexFile.indexOf('<script src='));
				const suffix = angularIndexFile.slice(angularIndexFile.indexOf(`<script>${cssActivationScript}</script>`));
				assert.ok(fileContent.startsWith(prefix), 'the document start should not be normalized');
				assert.ok(fileContent.endsWith(suffix), 'the inline script should keep its exact bytes');
			});
		});

		void it('keeps the loader and the activation script before the end of the body', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				Files.write(indexFile, angularIndexFile);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				const head = fileContent.slice(0, fileContent.indexOf('<body>'));
				const body = fileContent.slice(fileContent.indexOf('<body>'), fileContent.indexOf('</body>'));
				const loaderPosition = body.indexOf('document.body.appendChild');
				assert.ok(!head.includes('document.body.appendChild'), 'the loader must not run before the body exists');
				assert.ok(loaderPosition > -1, 'the loader must be inside the body');
				assert.ok(
					body.indexOf('data-beasties-media') > loaderPosition,
					'the activation script must run after the loader'
				);
			});
		});

		void it('leaves script tags it cannot faithfully replace', () => {
			withTemporaryFiles((addScriptloader, indexFile) => {
				const indexFileContent = `<!doctype html><html><head><script src="runtime.97fa31ebc225a071.js" async></script><script src="https://example.com/analytics.js"></script></head><body></body></html>`;
				Files.write(indexFile, indexFileContent);

				addScriptloader.addScriptLoaders(indexFile);

				const fileContent = Files.read(indexFile);
				assert.ok(fileContent.includes('<script src="runtime.97fa31ebc225a071.js" async></script>'));
				assert.ok(fileContent.includes('<script src="https://example.com/analytics.js"></script>'));
				assert.ok(!fileContent.includes('document.body.appendChild'));
			});
		});
	});

	void describe('addShaToSecurityHeaders', () => {
		void it('adds the hash of every inline script to the security headers', () => {
			withTemporaryFiles((addScriptloader, indexFile, securityHeadersFile) => {
				Files.write(indexFile, angularIndexFile);
				addScriptloader.addScriptLoaders(indexFile).addShaToSecurityHeaders(indexFile, securityHeadersFile);

				const inlineScripts = getInlineScriptContents(Files.read(indexFile));
				const securityHeadersFileContent = Files.read(securityHeadersFile);
				assert.equal(inlineScripts.length, 2);
				for (const inlineScript of inlineScripts) {
					const hash = createHash('sha256').update(inlineScript).digest('base64');
					assert.ok(
						securityHeadersFileContent.includes(`'sha256-${hash}'`),
						`the security headers should contain the hash of "${inlineScript}"`
					);
				}
			});
		});

		void it('fails when a script tag was left unhandled', () => {
			withTemporaryFiles((addScriptloader, indexFile, securityHeadersFile) => {
				Files.write(
					indexFile,
					`<!doctype html><html><head><script src="runtime.97fa31ebc225a071.js" async></script></head><body></body></html>`
				);
				addScriptloader.addScriptLoaders(indexFile);

				assert.throws(
					() => addScriptloader.addShaToSecurityHeaders(indexFile, securityHeadersFile),
					/unsupported attributes: async/
				);
			});
		});

		void it('fails when a bundle script tag was not replaced', () => {
			withTemporaryFiles((addScriptloader, indexFile, securityHeadersFile) => {
				Files.write(indexFile, angularIndexFile);

				assert.throws(
					() => addScriptloader.addShaToSecurityHeaders(indexFile, securityHeadersFile),
					/was not replaced by the script loader/
				);
			});
		});

		void it('fails when an inline script has no hash in the policy', () => {
			withTemporaryFiles((addScriptloader, indexFile, securityHeadersFile) => {
				Files.write(indexFile, angularIndexFile);
				addScriptloader.addScriptLoaders(indexFile);
				Files.write(securityHeadersFile, `script-src 'strict-dynamic';`);

				assert.throws(
					() => addScriptloader.addShaToSecurityHeaders(indexFile, securityHeadersFile),
					/no sha256 hash in the Content-Security-Policy/
				);
			});
		});

		void it('fails when the deferred stylesheet has no activation script', () => {
			withTemporaryFiles((addScriptloader, indexFile, securityHeadersFile) => {
				Files.write(
					indexFile,
					`<!doctype html><html><head><link rel="stylesheet" href="styles.6864b00043767267.css" media="print" data-beasties-media="all"><script src="runtime.97fa31ebc225a071.js" type="module"></script></head><body></body></html>`
				);
				addScriptloader.addScriptLoaders(indexFile);

				assert.throws(
					() => addScriptloader.addShaToSecurityHeaders(indexFile, securityHeadersFile),
					/no inline activation script remains/
				);
			});
		});
	});
});
