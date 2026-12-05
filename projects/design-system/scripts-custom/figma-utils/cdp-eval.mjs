// cdp-eval.mjs: run a script in exactly one Figma tab, chosen by its file key.
//
// Usage (from any folder):
//   node cdp-eval.mjs <fileKey> <script.js>
//
// What it does: it finds the Figma Desktop tab whose URL holds <fileKey>,
// checks that the open file has this key, and runs <script.js> there through
// the debug port (127.0.0.1:9222). Two kinds of script work:
//   - a script in one async function that runs itself, `(async () => { ... })()`,
//     like the scripts in this folder: its result is printed
//   - a plain script body with `await` and `return`: it is wrapped in an
//     async function, and the `return` value is printed
//
// Why: `figma-ds-cli eval` runs in whatever tab is active, through a
// background process. When that process stops working, the only way back
// through figma-ds-cli is `connect`, which restarts Figma. This helper needs
// no background process and never runs in the wrong file.
//
// Needs: Node 22 or newer (built-in WebSocket), Figma Desktop with the debug
// port open (`figma-ds-cli connect --desktop`; or Figma in the browser: `figma-ds-cli connect`).
// Only the tab in front has the `figma` object: bring the file to the front
// first.
//
// The helper does not decide what the script may change: a script that
// writes, writes. Run `scan` modes first, as with every maintenance script.

import fs from 'node:fs';
import vm from 'node:vm';

const [, , key, file] = process.argv;
if (!key || !file) {
  console.error('usage: node cdp-eval.mjs <fileKey> <script.js>');
  process.exit(1);
}

let tabs;
try {
  tabs = await (await fetch('http://127.0.0.1:9222/json')).json();
} catch {
  console.error('The Figma debug port 9222 does not answer. Is Figma open with the debug port (figma-ds-cli connect --desktop; or Figma in the browser: figma-ds-cli connect)?');
  process.exit(3);
}
const tab = tabs.find(t => t.type === 'page' && t.url.includes(key));
if (!tab) {
  console.error('No open Figma tab for file key', key);
  process.exit(2);
}

// A script that compiles as it is (for example one self-running async
// function) runs as it is. A script with a top-level `return` or `await`
// does not compile, so it is wrapped in an async function.
const source = fs.readFileSync(file, 'utf8');
let expression = source;
try {
  new vm.Script(source);
} catch {
  expression = `(async () => {\n${source}\n})()`;
}

const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve));

let nextId = 1;
function evaluate(expr) {
  const id = nextId++;
  return new Promise(resolve => {
    const onMessage = event => {
      const msg = JSON.parse(event.data);
      if (msg.id !== id) return;
      ws.removeEventListener('message', onMessage);
      resolve(msg);
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({
      id,
      method: 'Runtime.evaluate',
      params: { expression: expr, awaitPromise: true, returnByValue: true },
    }));
  });
}

// 1. Guard: the tab must have the `figma` object and the right file key.
const guard = await evaluate(`(() => {
  if (typeof figma === 'undefined') return 'no figma object in this tab: bring the file to the front';
  if (figma.fileKey && figma.fileKey !== ${JSON.stringify(key)}) return 'wrong file key ' + figma.fileKey;
  return 'ok';
})()`);
const guardValue = guard.result?.result?.value;
if (guardValue !== 'ok') {
  console.error('Stopped:', guardValue ?? JSON.stringify(guard));
  ws.close();
  process.exit(4);
}

// 2. Run the script.
const msg = await evaluate(expression);
ws.close();
const exception = msg.result?.exceptionDetails;
if (exception) {
  console.error(JSON.stringify(exception, null, 1));
  process.exit(5);
}
const value = msg.result?.result?.value ?? msg.error ?? msg.result;
console.log(typeof value === 'string' ? value : JSON.stringify(value, null, 1));
