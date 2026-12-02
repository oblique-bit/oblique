// cdp-eval.mjs: run a script in exactly one Figma tab, chosen by its file key.
//
// Usage (from any folder):
//   node cdp-eval.mjs <fileKey> <script.js>
//
// What it does: it finds the Figma Desktop tab whose URL holds <fileKey>,
// wraps the body of <script.js> in an async function and runs it there
// through the debug port (127.0.0.1:9222). The script can use `figma` and
// `await`, and its `return` value is printed as JSON.
//
// Why: `figma-ds-cli eval` runs in whatever tab is active, through a
// background process. When that process stops working, the only way back
// through figma-ds-cli is `connect`, which restarts Figma. This helper needs
// no background process and never runs in the wrong file: it stops when the
// open file has another key.
//
// Needs: Node 22 or newer (built-in WebSocket), Figma Desktop with the debug
// port open (see documentation/07-maintenance/01-environment.md, step 2.4).
//
// The helper does not decide what the script may change: a script that
// writes, writes. Run `scan` modes first, as with every maintenance script.

import fs from 'node:fs';

const [, , key, file] = process.argv;
if (!key || !file) {
  console.error('usage: node cdp-eval.mjs <fileKey> <script.js>');
  process.exit(1);
}

let tabs;
try {
  tabs = await (await fetch('http://127.0.0.1:9222/json')).json();
} catch {
  console.error('The Figma debug port 9222 does not answer. Is Figma Desktop open with the debug port (step 2.4)?');
  process.exit(3);
}
const tab = tabs.find(t => t.type === 'page' && t.url.includes(key));
if (!tab) {
  console.error('No open Figma tab for file key', key);
  process.exit(2);
}

const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve));

const body = fs.readFileSync(file, 'utf8');
const expression = `(async () => {
  if (typeof figma === 'undefined') return { error: 'no figma global in this tab' };
  if (figma.fileKey && figma.fileKey !== ${JSON.stringify(key)}) return { error: 'wrong file key ' + figma.fileKey };
  ${body}
})()`;

ws.send(JSON.stringify({
  id: 1,
  method: 'Runtime.evaluate',
  params: { expression, awaitPromise: true, returnByValue: true },
}));

ws.addEventListener('message', event => {
  const msg = JSON.parse(event.data);
  if (msg.id !== 1) return;
  const value = msg.result?.result?.value ?? msg.result?.exceptionDetails ?? msg.error;
  console.log(JSON.stringify(value, null, 1));
  ws.close();
});
