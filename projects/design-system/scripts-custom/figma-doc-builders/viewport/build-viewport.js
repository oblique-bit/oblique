#!/usr/bin/env node
/**
 * build-viewport.js — Responsiveness / Viewport docs builder.
 *
 * Reads viewport tokens from src/lib/themes/ JSON files (ob.g.* globals don't
 * land in Figma variables, so we go to the source) and rebuilds the ENTIRE
 * "📱 Responsiveness" page inside one builder-owned "Viewport Output" frame:
 *
 *   [0] __foundation_bar         — instance of _building_blocks/shared/foundation_bar
 *   [1] Viewport Tables          — the 5 tables below
 *
 * Below that frame, as plain page layers: the applied-modes illustration, made
 * from _docs/viewport/applied_viewport_modes (instance, detached, wrapper
 * frames removed). One template/app1 frame per viewport mode, each with its
 * width bound to ob/s/dimension/viewport/min_width.
 *
 * The 5 tables:
 *
 *   1. Breakpoints                  (ob.g.mode_collection.viewport.breakpoint.<tier>)
 *   2. Ranges                       (ob.g.mode_collection.viewport.range.<tier>.{from,to})
 *   3. CSS Selectors                (ob.g.mode_collection.viewport.css_selector.<tier>)
 *   4. Page Container Widths        (ob.s.dimension.viewport.{min_width,max_width})
 *   5. Header Variant               (ob.c.header.variant)
 *
 * The texts come from the same JSON: a section bar shows the family text of its
 * table (registry tables[].family → <family>._docs.token_family_info; description
 * as purpose, "Use:" / "Avoid:" as guideline), a row shows the token's own
 * $description (multi-value tables: the one of the xl file).
 *
 * Reference figma page: Iteration 03 in section 12380:53968 of file V9.7.
 *
 * Usage:
 *   node build-viewport.js                      # build everything + validate
 *   node build-viewport.js --table <id>         # one table only
 *   node build-viewport.js --page <name>        # override target Figma page
 *   node build-viewport.js --validate           # validate only, no writes
 */
'use strict';

process.env.FIG_EVAL_TIMEOUT_MS = process.env.FIG_EVAL_TIMEOUT_MS || '900000';

const fs            = require('fs');
const os            = require('os');
const path          = require('path');
const { spawnSync } = require('child_process');

const CLI         = process.env.FIG_CLI || process.execPath;
const HERE        = __dirname;
const REGISTRY    = path.join(HERE, 'registry.json');
// Figma-side code shared by the builders (page intro); inlined into the eval script.
const PAGE_INTRO_CODE = fs.readFileSync(path.join(HERE, '..', '_shared', 'page-intro.plugin.js'), 'utf8');
// Family texts: the other builders inline _shared/family-docs.plugin.js and read the
// texts from Figma variables. This builder reads them from the token JSON (see
// loadFamilyTexts), so it runs the two pure functions of that file here in Node. The
// split into description / "Use:" / "Avoid:" is then the same in every builder.
const { fdSplit, fdGuideline, FD_SUFFIX } = new Function(
  fs.readFileSync(path.join(HERE, '..', '_shared', 'family-docs.plugin.js'), 'utf8') +
  '\nreturn { fdSplit: fdSplit, fdGuideline: fdGuideline, FD_SUFFIX: FD_SUFFIX };'
)();
// The documentation node of a family in the JSON: <family>._docs.token_family_info.
const FAMILY_DOC_PATH = FD_SUFFIX.replace(/\//g, '.');
const FIG_CLI_DIR = process.env.FIG_CLI_DIR || path.join(os.homedir(), 'figma-cli');
// figma-ds-cli is started as `node <FIG_CLI_DIR>/src/index.js`, not as the global
// `figma-ds-cli` command: on Windows that command is a .cmd file, which Node
// cannot start without a shell. FIG_CLI (a full command) still replaces both.
const CLI_ARGS = process.env.FIG_CLI ? [] : [path.join(FIG_CLI_DIR, 'src', 'index.js')];
const REPO_ROOT   = path.resolve(HERE, '..', '..', '..');

const args = process.argv.slice(2);
function getArg(name, def) {
  const i = args.indexOf(name);
  return (i >= 0 && i + 1 < args.length) ? args[i + 1] : def;
}
const TABLE_FILTER   = getArg('--table', null);
const PAGE_OVER      = getArg('--page', null);
const VALIDATE_ONLY  = args.includes('--validate');
// Row refresh. Two names for the same row, the difference matters:
//   --token <path>     the token as shown in the Token Name column (dots, ob.s.dimension.viewport.min_width).
//                      Works for every row, also for tokens that only live in JSON and have no Figma variable.
//   --variable <name>  a Figma variable (slashes or dots accepted). The row is refreshed only if that
//                      variable exists in the open file, otherwise the run stops with an error.
const TOKEN_ARG      = getArg('--token', null);
const VARIABLE_ARG   = getArg('--variable', null);
// A row flag without a value must not fall back to a full build (the viewport build wipes the page first).
for (const flag of ['--token', '--variable']) {
  const at = args.indexOf(flag);
  if (at >= 0) {
    const val = args[at + 1];
    if (val === undefined || String(val).trim() === '' || String(val).startsWith('--')) {
      console.error('Missing value for ' + flag + '. Usage: ' + flag + ' <name>');
      process.exit(2);
    }
  }
}
function normalizeTokenName(s) { return String(s).trim().replace(/^\{|\}$/g, '').replace(/\//g, '.'); }

const registry = JSON.parse(fs.readFileSync(REGISTRY, 'utf8'));

// ── JSON token loading + resolution ───────────────────────────────────────────

// xl is the base viewport. Tables read from one file per mode show the texts of
// this mode's file (family text, row descriptions).
const VIEWPORT_BASE_MODE = 'xl';
// Problems in the token JSON that do not stop the build; printed before the run.
const sourceWarnings = [];

const _loadedJson = {};
function loadJson(rel) {
  if (_loadedJson[rel]) return _loadedJson[rel];
  const full = path.join(REPO_ROOT, rel);
  _loadedJson[rel] = JSON.parse(fs.readFileSync(full, 'utf8'));
  return _loadedJson[rel];
}
function getByPath(obj, dotted) {
  return dotted.split('.').reduce((o, k) => (o == null ? null : o[k]), obj);
}

// Build one merged view of viewport.json so range refs resolve to breakpoints.
function buildResolveLookup() {
  const viewport = loadJson('src/lib/themes/01_global/mode_collection/viewport.json');
  return function lookup(dotted) {
    return getByPath(viewport, dotted);
  };
}
function parsePxNumber(v) {
  if (typeof v !== 'string') return null;
  const m = /^(-?\d+(?:\.\d+)?)\s*px$/.exec(v.trim());
  return m ? Number(m[1]) : null;
}
// Resolve a token leaf's $value into a final string. Handles literals, `{ref}`,
// `{ref} - 1px`, `{ref} + Npx` (the px is optional here). Recurses through
// aliases up to 8 levels deep. Tokens use `- 1px`: Token Studio does not
// calculate px minus a bare number and exports the unchanged first value.
function resolveValue(raw, lookup, depth = 0) {
  if (depth > 8 || raw == null) return null;
  if (typeof raw !== 'string') return raw;
  const mathRx = /^\s*\{([^}]+)\}\s*([+\-])\s*(\d+(?:\.\d+)?)(?:px)?\s*$/;
  const mm = mathRx.exec(raw);
  if (mm) {
    const [, ref, op, num] = mm;
    const inner = lookup(ref);
    if (!inner) return null;
    const innerResolved = resolveValue(inner.$value, lookup, depth + 1);
    const innerNum = parsePxNumber(innerResolved);
    if (innerNum == null) return innerResolved;
    const result = op === '+' ? innerNum + Number(num) : innerNum - Number(num);
    return result + 'px';
  }
  const refRx = /^\s*\{([^}]+)\}\s*$/;
  const rm = refRx.exec(raw);
  if (rm) {
    const inner = lookup(rm[1]);
    if (!inner) return null;
    return resolveValue(inner.$value, lookup, depth + 1);
  }
  return raw;
}

// ── Row materialization (one row per table item) ──────────────────────────────

function materializeTable(spec) {
  const src = spec.source;
  if (src.type === 'json-tree')        return materializeJsonTree(src);
  if (src.type === 'json-tree-leaves') return materializeJsonTreeLeaves(src);
  if (src.type === 'json-per-mode')    return materializeJsonPerMode(src);
  throw new Error('unknown source.type: ' + src.type);
}

// Single token per tier — e.g. breakpoint.<tier>, css_selector.<tier>.
// Optional src.extraTokens appends flat, non-tiered siblings (full dotted
// path, resolved against the whole file rather than rootPath) as trailing
// rows — e.g. min_supported_width sitting next to the breakpoint.<tier> tree.
function materializeJsonTree(src) {
  const tree = loadJson(src.file);
  const root = getByPath(tree, src.rootPath);
  if (!root) throw new Error('rootPath not found: ' + src.rootPath);
  const lookup = buildResolveLookup();
  const rows = [];
  for (const tier of src.tierKeys) {
    const node = root[tier];
    if (!node || node.$value === undefined) continue;
    rows.push({
      tokenName:   src.tokenNameTemplate.replace('<tier>', tier),
      description: node.$description || '',
      value:       resolveValue(node.$value, lookup) ?? node.$value
    });
  }
  for (const extra of (src.extraTokens || [])) {
    const node = getByPath(tree, extra.path);
    if (!node || node.$value === undefined) continue;
    rows.push({
      tokenName:   extra.path,
      description: node.$description || '',
      value:       resolveValue(node.$value, lookup) ?? node.$value
    });
  }
  return { kind: 'single', rows };
}

// Two leaves per tier — e.g. range.<tier>.{from,to}. 2xl skips `to`.
function materializeJsonTreeLeaves(src) {
  const tree = loadJson(src.file);
  const root = getByPath(tree, src.rootPath);
  if (!root) throw new Error('rootPath not found: ' + src.rootPath);
  const lookup = buildResolveLookup();
  const rows = [];
  for (const tier of src.tierKeys) {
    const tierNode = root[tier];
    if (!tierNode) continue;
    for (const leaf of src.leafKeys) {
      const node = tierNode[leaf];
      if (!node || node.$value === undefined) continue;
      rows.push({
        tokenName:   src.tokenNameTemplate.replace('<tier>', tier).replace('<leaf>', leaf),
        description: node.$description || '',
        value:       resolveValue(node.$value, lookup) ?? node.$value
      });
    }
  }
  return { kind: 'single', rows };
}

// One row per leaf, value resolved per mode (xs/sm/md/lg/xl/2xl) from per-tier
// JSON files. Multi-value table — one shared Description cell per leaf, so the
// row shows the $description of the base mode file (xl). The mode files carry
// one mode-neutral text per leaf; a mode file with another text gets a warning.
function materializeJsonPerMode(src) {
  const modeValues = {}; // { modeName: { leafName: { $value, $description } } }
  for (const [mode, file] of Object.entries(src.modeFiles)) {
    const tree = loadJson(path.join(src.dir, file));
    const root = getByPath(tree, src.rootPath);
    if (!root) { modeValues[mode] = {}; continue; }
    modeValues[mode] = root;
  }
  const lookup = buildResolveLookup();
  const rows = [];
  for (const leaf of src.leafKeys) {
    const valuesByMode = {};
    for (const mode of src.modeOrder) {
      const node = modeValues[mode] && modeValues[mode][leaf];
      if (!node) { valuesByMode[mode] = ''; continue; }
      const resolved = resolveValue(node.$value, lookup);
      valuesByMode[mode] = resolved ?? node.$value ?? '';
    }
    rows.push({
      tokenName:   src.tokenNameTemplate.replace('<leaf>', leaf),
      description: baseModeDescription(src, modeValues, leaf),
      valuesByMode,
      modeOrder:   src.modeOrder.slice()
    });
  }
  return { kind: 'multi', rows, modeOrder: src.modeOrder.slice() };
}

// $description of one leaf in the base mode file. Labels such as [FIGMA-ONLY] stay
// in the text, the page shows them.
function baseModeDescription(src, modeValues, leaf) {
  const desc = mode => { const n = modeValues[mode] && modeValues[mode][leaf]; return (n && n.$description) || ''; };
  const base = desc(VIEWPORT_BASE_MODE);
  const differ = Object.keys(src.modeFiles).filter(m => m !== VIEWPORT_BASE_MODE && desc(m) !== base);
  if (differ.length) {
    sourceWarnings.push(src.tokenNameTemplate.replace('<leaf>', leaf) + ': $description in ' + differ.join(', ') +
      ' differs from ' + VIEWPORT_BASE_MODE + '; the row shows the ' + VIEWPORT_BASE_MODE + ' text');
  }
  return base;
}

// ── family texts (section bars) ───────────────────────────────────────────────
// Each table names its token family in registry.json (tables[].family). The family
// text is the $value of <family>._docs.token_family_info in the JSON the table reads:
// viewport.json is a Tokens Studio "source" set and never reaches Figma, so there is
// no Figma variable to read. Tables with one file per mode read the base mode file
// and warn when another mode file has another text.
function loadFamilyTexts(specs) {
  const texts = {};
  const missing = [];
  for (const spec of specs) {
    const src = spec.source;
    if (!spec.family) { missing.push(spec.id + ': no "family" in registry.json'); continue; }
    const docPath = spec.family + '.' + FAMILY_DOC_PATH;
    let files = [src.file];
    if (src.type === 'json-per-mode') {
      if (!src.modeFiles[VIEWPORT_BASE_MODE]) { missing.push(spec.id + ': source.modeFiles has no ' + VIEWPORT_BASE_MODE + ' file'); continue; }
      files = [VIEWPORT_BASE_MODE, ...Object.keys(src.modeFiles).filter(m => m !== VIEWPORT_BASE_MODE)]
        .map(m => path.join(src.dir, src.modeFiles[m]));
    }
    const read = file => {
      const node = getByPath(loadJson(file), docPath);
      return (node && typeof node.$value === 'string' && node.$value.trim()) ? node.$value : null;
    };
    const text = read(files[0]);
    if (text === null) { missing.push(spec.id + ': ' + docPath + ' in ' + files[0]); continue; }
    for (const file of files.slice(1)) {
      if (read(file) !== text) sourceWarnings.push(spec.id + ': the family text in ' + file + ' differs from ' + files[0] + '; the page shows the ' + VIEWPORT_BASE_MODE + ' text');
    }
    texts[spec.id] = text;
  }
  return { texts, missing };
}

// ── eval driver ───────────────────────────────────────────────────────────────

function runEval(scriptText) {
  const tmp = path.join(os.tmpdir(), `viewport-${process.pid}-${Date.now()}.js`);
  fs.writeFileSync(tmp, scriptText);
  try {
    const res = spawnSync(CLI, [...CLI_ARGS, 'run', tmp], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      cwd: FIG_CLI_DIR,
      // FIGMA_FILE makes figma-ds-cli pick the open file whose title or file key contains this text.
      // Without it the CLI takes the first open design file, which can be another file.
      env: { ...process.env, FIG_EVAL_TIMEOUT_MS: process.env.FIG_EVAL_TIMEOUT_MS, FIGMA_FILE: process.env.FIGMA_FILE || process.env.FIGMA_FILE_KEY || registry.figmaFile || '' }
    });
    if (res.error) throw res.error;
    return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '' };
  } finally {
    try { fs.unlinkSync(tmp); } catch {}
  }
}
function extractResult(stdout) {
  const i = stdout.search(/[{[]/);
  if (i < 0) return null;
  for (let end = stdout.length; end > i; end--) {
    try { return JSON.parse(stdout.slice(i, end)); } catch {}
  }
  return null;
}

// ── plugin code (runs inside Figma) ───────────────────────────────────────────

const PLUGIN_CODE = `
const { registry, tables, tableFilter, rowFilter, pageOverride, validateOnly, provenance, fileKey } = PAYLOAD;
const _startTime = Date.now();
const log = [];
function L(m) { log.push(String(m)); }

const _pendingTextWrites = [];
function setText(node, value) {
  if (!node || node.type !== 'TEXT') return;
  const p = (async () => {
    try {
      if (node.fontName && node.fontName !== figma.mixed) {
        await figma.loadFontAsync(node.fontName);
      }
      node.characters = String(value == null ? '' : value);
    } catch (e) { L('setText failed: ' + e.message); }
  })();
  _pendingTextWrites.push(p);
}
async function flushTextWrites() {
  if (!_pendingTextWrites.length) return;
  await Promise.all(_pendingTextWrites);
  _pendingTextWrites.length = 0;
}
function findChild(node, name) {
  return (node && node.children) ? node.children.find(c => c.name === name) || null : null;
}
function findAllChildren(node, name) {
  return (node && node.children) ? node.children.filter(c => c.name === name) : [];
}
function findFirstText(node) {
  if (!node) return null;
  if (node.type === 'TEXT') return node;
  if (node.children) for (const c of node.children) {
    const t = findFirstText(c);
    if (t) return t;
  }
  return null;
}

// ── component discovery ──────────────────────────────────────────────────────
const components = {};
async function discoverComponents() {
  try { await figma.loadAllPagesAsync(); } catch (e) { L('loadAllPagesAsync failed: ' + e.message); }
  const wanted = new Map();
  for (const [key, name] of Object.entries(registry.componentNames)) wanted.set(name, key);
  (function walk(n) {
    if ((n.type === 'COMPONENT' || n.type === 'COMPONENT_SET') && wanted.has(n.name)) {
      components[wanted.get(n.name)] = n;
    }
    if (n.children) for (const c of n.children) walk(c);
  })(figma.root);
  // For COMPONENT_SETs, pick variants by role. The viewport row + headerRow sets
  // have two variants — typically 'type=single_value' and 'type=muliti_value'
  // (the master has the typo). Match single by name; multi = "any other variant".
  for (const key of ['row', 'headerRow']) {
    const c = components[key];
    if (c && c.type === 'COMPONENT_SET') {
      const variants = (c.children || []).filter(v => v.type === 'COMPONENT');
      const single = variants.find(v => /single/.test(v.name));
      const multi  = variants.find(v => v !== single);
      components[key + '_single'] = single || null;
      components[key + '_multi']  = multi  || null;
    } else if (c && c.type === 'COMPONENT') {
      // Single component — best effort: assume single variant.
      components[key + '_single'] = c;
    }
  }
  L('components: ' + Object.keys(components).filter(k => components[k]).join(','));
}

// ── page management ──────────────────────────────────────────────────────────
const PAGE_BG = { type: 'SOLID', color: { r: 0xF0/255, g: 0xF4/255, b: 0xF7/255 } };

async function ensurePage() {
  const name = pageOverride || registry.page;
  let p = figma.root.children.find(x => x.name === name);
  if (!p && validateOnly) throw new Error('page not found: ' + name + ' (--validate does not create pages)');
  if (!p) {
    p = figma.createPage();
    p.name = name;
    try { p.backgrounds = [PAGE_BG]; } catch (e) { L('page bg set failed: ' + e.message); }
  }
  await figma.setCurrentPageAsync(p);
  return p;
}

const TABLE_WIDTH = 1580;
// Horizontal gap between tier columns / single-table tiers; also the vertical
// gap between the tables inside a column. 24 px, as set by hand on the page
// (2026-12-07), like the other foundation pages.
const WRAPPER_GAP = 24;
const COLUMN_GAP  = 24;
// Vertical gap inside the outer frame between [foundation_intro, tables].
const OUTER_GAP   = 24;
// Gap between the outer frame and the applied viewport modes below it.
const APPLIED_GAP = 64;
const BG_VAR_NAME = 'ob/s1/color/neutral/bg/contrast_highest/inversity_normal';
const BG_VAR_COLLECTION_NAMES = ['lightness', 's1_lightness', 's1-lightness', 'Lightness'];

// Builder-managed instance names — the page-chrome instance the outer frame
// owns alongside the "Viewport Tables" wrapper. The applied-modes instance is
// only a temporary name: it is detached and flattened (see below).
const FOUNDATION_BAR_NAME = '__foundation_intro';
const APPLIED_MODES_NAME  = '__applied_viewport_modes';
const APPLIED_FRAME_NAME  = 'template/app1';
const MIN_WIDTH_VAR_NAME  = 'ob/s/dimension/viewport/min_width';
// The compiled colour variables carry the full name until run-cosmetics.js
// trims the "ob/s/color/" prefix. Both names are accepted.
const APPLIED_FILL_VAR_NAMES = ['ob/s/color/neutral/bg/contrast_highest/inversity_normal', 'neutral/bg/contrast_highest/inversity_normal'];

let _bgVar = undefined;
async function getBgVar() {
  if (_bgVar !== undefined) return _bgVar;
  try {
    const cols = await figma.variables.getLocalVariableCollectionsAsync();
    const col = BG_VAR_COLLECTION_NAMES.map(n => cols.find(c => c.name === n)).find(Boolean) || null;
    const all = await figma.variables.getLocalVariablesAsync();
    _bgVar = all.find(v => v.name === BG_VAR_NAME && (!col || v.variableCollectionId === col.id)) || null;
  } catch (e) { L('bg var lookup failed: ' + e.message); _bgVar = null; }
  if (!_bgVar) L('warn: bg variable not found: ' + BG_VAR_NAME);
  return _bgVar;
}
async function whiteBgFill() {
  const v = await getBgVar();
  let fill = { type: 'SOLID', color: { r: 1, g: 1, b: 1 } };
  if (v) {
    try { fill = figma.variables.setBoundVariableForPaint(fill, 'color', v); }
    catch (e) { L('bind bg failed: ' + e.message); }
  }
  return fill;
}

// The builder owns the whole page through one outer "Viewport Output" frame
// (a direct page child). It is a VERTICAL stack of two builder-managed
// children, in order:
//   [0] __foundation_bar          — instance of _building_blocks/shared/foundation_bar
//   [1] Viewport Tables           — the HORIZONTAL wrapper of tier columns
// The applied-modes illustration sits below this frame as plain page layers
// (see ensureAppliedViewportModes), so the page is still reproducible from a
// single 'node build-viewport.js' run.
async function ensureOuter(page) {
  const outerName = registry.outerName || 'Viewport Output';
  let outer = page.children.find(c => c.type === 'FRAME' && c.name === outerName);
  if (!outer) {
    outer = figma.createFrame();
    outer.name = outerName;
    page.appendChild(outer);
  }
  outer.layoutMode = 'VERTICAL';
  outer.itemSpacing = OUTER_GAP;
  outer.primaryAxisSizingMode = 'AUTO';
  outer.counterAxisSizingMode = 'AUTO';
  outer.primaryAxisAlignItems = 'MIN';
  outer.counterAxisAlignItems = 'MIN';
  outer.paddingLeft = outer.paddingRight = outer.paddingTop = outer.paddingBottom = 0;
  outer.fills = [];
  outer.opacity = 1;
  try { outer.x = 0; outer.y = 0; } catch {}
  return outer;
}

// The "Viewport Tables" wrapper — looked up ONLY inside the outer frame, so it
// can never collide with a stray "Viewport Tables" frame elsewhere on the page.
async function ensureWrapper(outer) {
  const wrapperName = registry.wrapperName;
  let wrapper = outer.children.find(c => c.type === 'FRAME' && c.name === wrapperName);
  if (!wrapper) {
    wrapper = figma.createFrame();
    wrapper.name = wrapperName;
    outer.appendChild(wrapper);
  }
  // Horizontal: tier columns + single-table tiers sit side by side, top-aligned.
  wrapper.layoutMode          = 'HORIZONTAL';
  wrapper.itemSpacing         = WRAPPER_GAP;
  wrapper.primaryAxisSizingMode = 'AUTO';
  wrapper.counterAxisSizingMode = 'AUTO';
  wrapper.primaryAxisAlignItems = 'MIN';
  wrapper.counterAxisAlignItems = 'MIN';
  wrapper.paddingLeft = wrapper.paddingRight = wrapper.paddingTop = wrapper.paddingBottom = 0;
  wrapper.fills = [];
  wrapper.opacity = 1;
  return wrapper;
}

// Page header — instance of _building_blocks/shared/foundation_intro pinned at
// the top of the outer frame. Carries the page identity (foundation name), the
// page intro (registry.json pageIntro, filled by _shared/page-intro.plugin.js)
// and the $build_generation_meta provenance string. Same shared template the
// dimension / typography / colour builders populate.
async function ensureFoundationBar(outer, metaText) {
  if (!components.foundationIntro) { pageIntroProblems.push('component ' + registry.componentNames.foundationIntro + ' not found'); return null; }
  let bar;
  try { bar = await pageIntroEnsureInstance(outer, components.foundationIntro); }
  catch (e) { pageIntroProblems.push('header instance failed: ' + e.message); return null; }
  // Always fill the outer-frame width.
  try { bar.layoutSizingHorizontal = 'FILL'; } catch (e) { L('foundation_intro FILL failed: ' + e.message); }
  try { bar.layoutAlign = 'STRETCH'; } catch {}

  // Two __sectionTitle nodes: the ExtraLight one carries fixed 'Oblique
  // Foundations' branding; the SemiBold one is the foundation-name slot.
  const titles = bar.findAll(n => n.type === 'TEXT' && n.name === '__sectionTitle');
  let nameNode = null;
  for (const t of titles) {
    const fn = t.fontName;
    if (fn && fn !== figma.mixed && /SemiBold/i.test(fn.style)) { nameNode = t; break; }
  }
  if (!nameNode && titles.length) nameNode = titles[titles.length - 1];
  if (nameNode) setText(nameNode, registry.foundationName || 'Responsiveness');

  for (const p of await pageIntroFill(bar, registry.pageIntro)) pageIntroProblems.push(p);

  const metaNode = bar.findOne(n => n.type === 'TEXT' && n.name === '$build_generation_meta');
  if (metaNode) setText(metaNode, metaText);
  return bar;
}

// The page-container min_width variable. The width of every applied-mode
// frame is bound to it, so switching the viewport mode of a frame also
// switches its width (min / max alone only clamp a fixed width).
let _minWidthVar;
async function getMinWidthVar() {
  if (_minWidthVar !== undefined) return _minWidthVar;
  try {
    const vars = await figma.variables.getLocalVariablesAsync('FLOAT');
    const v = vars.find(x => x.name === MIN_WIDTH_VAR_NAME) || null;
    _minWidthVar = v ? { v, col: await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId) } : null;
  } catch (e) { L('min_width variable lookup failed: ' + e.message); _minWidthVar = null; }
  if (!_minWidthVar) L('warn: variable not found: ' + MIN_WIDTH_VAR_NAME);
  return _minWidthVar;
}

// The applied-mode frames: page-level template/app1 frames that carry an
// explicit viewport mode. The alternative 2xl frame has no mode and is not one.
function appliedModeFrames(page, mw) {
  if (!mw) return [];
  return page.children.filter(c => c.type === 'FRAME' && c.name === APPLIED_FRAME_NAME
    && c.explicitVariableModes && c.explicitVariableModes[mw.col.id] !== undefined);
}

function bindAppliedModeWidths(frames, mw) {
  if (!mw) return;
  for (const f of frames) {
    try { if (f.layoutSizingHorizontal !== 'FIXED') f.layoutSizingHorizontal = 'FIXED'; } catch {}
    try { f.setBoundVariable('width', mw.v); } catch (e) { L('bind width failed on ' + f.id + ': ' + e.message); }
  }
}

function sectionBarName(n) {
  if (n.type !== 'INSTANCE') return null;
  const mc = n.mainComponent;
  if (!mc) return null;
  const nm = (mc.parent && mc.parent.type === 'COMPONENT_SET') ? mc.parent.name : mc.name;
  return /section_bar$/.test(nm) ? nm : null;
}

// Layers to keep when the illustration is flattened: the outermost
// template/app1 frames, every text layer (the labels and the note) and the
// section bar. The first two are not searched further, so their own contents
// stay where they are.
function collectAppliedKeepers(root) {
  const keep = [];
  (function walk(n) {
    for (const c of n.children || []) {
      if (c.type === 'FRAME' && c.name === APPLIED_FRAME_NAME) { keep.push(c); continue; }
      if (c.type === 'TEXT') { keep.push(c); continue; }
      if (sectionBarName(c)) { keep.push(c); continue; }
      if (c.children) walk(c);
    }
  })(root);
  return keep;
}

// The flattened mode frames are normalised here, in code, so the output does
// not depend on hand edits in the master: the frame fill is the
// contrast_highest background variable, and a frame holds the header directly
// (an extra template/app1 wrapper layer around it is removed).
async function normalizeAppliedFrames(frames) {
  let fillVar = null;
  try {
    const semantic = (await figma.variables.getLocalVariableCollectionsAsync()).find(c => c.name === 'semantic');
    fillVar = (await figma.variables.getLocalVariablesAsync('COLOR'))
      .find(v => APPLIED_FILL_VAR_NAMES.includes(v.name) && (!semantic || v.variableCollectionId === semantic.id)) || null;
  } catch (e) { L('fill variable lookup failed: ' + e.message); }
  if (!fillVar) L('warn: variable not found: ' + APPLIED_FILL_VAR_NAMES[0]);
  for (const f of frames) {
    while (f.children.length === 1 && f.children[0].type === 'FRAME' && f.children[0].name === APPLIED_FRAME_NAME && f.children[0].children.length === 1) {
      const wrap = f.children[0];
      const inner = wrap.children[0];
      f.insertChild(0, inner);
      try { inner.layoutSizingHorizontal = 'FILL'; } catch {}
      wrap.remove();
    }
    if (fillVar) {
      try { f.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }, 'color', fillVar)]; }
      catch (e) { L('applied fill failed on ' + f.id + ': ' + e.message); }
    }
  }
}

// The section_bar variants need a text layer __sectionSubTitle (hidden by
// default) so the tier header can show "Global Tokens". Layers cannot be added
// inside an instance, so the layer is added to the variants of the component
// itself, once. Other builders do not use it and see no change.
async function ensureSectionBarSubtitleLayer() {
  const set = components.sectionBar;
  if (!set) return;
  const variants = set.type === 'COMPONENT_SET' ? set.children.filter(c => c.type === 'COMPONENT') : [set];
  const missing = variants.filter(v => !v.findOne(x => x.type === 'TEXT' && x.name === '__sectionSubTitle'));
  if (!missing.length) return;
  try { await figma.loadFontAsync({ family: 'Noto Sans', style: 'Light' }); }
  catch (e) { L('warn: Noto Sans Light not available, section bar subtitle layer not added'); return; }
  for (const v of missing) {
    const hdr = v.findOne(x => x.type === 'FRAME' && x.name === 'Section Header');
    const title = hdr && hdr.children.find(c => c.type === 'TEXT' && c.name === '__sectionTitle');
    if (!hdr || !title) { L('warn: section_bar variant ' + v.name + ' has no Section Header / __sectionTitle'); continue; }
    const t = figma.createText();
    t.name = '__sectionSubTitle';
    t.fontName = { family: 'Noto Sans', style: 'Light' };
    t.characters = 'Subtitle';
    t.fontSize = 48;
    if (typeof title.lineHeight !== 'symbol') t.lineHeight = title.lineHeight;
    if (typeof title.letterSpacing !== 'symbol') t.letterSpacing = title.letterSpacing;
    t.fills = title.fills;
    t.textAlignHorizontal = title.textAlignHorizontal;
    hdr.insertChild(hdr.children.indexOf(title) + 1, t);
    t.textAutoResize = 'HEIGHT';
    t.layoutSizingHorizontal = 'FILL';
    t.visible = false;
    L('section_bar ' + v.name + ': added the hidden __sectionSubTitle layer');
  }
}

// Applied Viewport Modes — the hand-built responsiveness illustration, kept as
// the _docs/viewport/applied_viewport_modes component on the Utilities page.
// The builder places an instance, detaches it and keeps only the layers a user
// needs to reach: the template/app1 frames with their viewport mode, their
// labels and the section bar, as plain page layers (canvas and layers panel).
// All wrapper frames are removed. On later runs the page layers are not made
// again: a run repairs the width binding and moves them, as one group, below
// the outer frame (it grows with the page intro and the tables).
async function ensureAppliedViewportModes(page, outer) {
  const mw = await getMinWidthVar();
  let frames = appliedModeFrames(page, mw);
  if (frames.length) { bindAppliedModeWidths(frames, mw); keepAppliedBelowOuter(page, outer); return frames; }

  // A leftover instance from the earlier build (inside the outer frame) is
  // flattened the same way.
  let inst = outer.children.find(c => c.type === 'INSTANCE' && c.name === APPLIED_MODES_NAME);
  if (!inst) {
    if (!components.appliedViewportModes) { L('appliedViewportModes component missing — skipping'); return null; }
    try { inst = components.appliedViewportModes.createInstance(); }
    catch (e) { L('appliedViewportModes createInstance failed: ' + e.message); return null; }
    inst.name = APPLIED_MODES_NAME;
  }
  // Below the outer frame, outside its auto layout.
  page.appendChild(inst);
  inst.x = outer.x;
  inst.y = outer.y + outer.height + APPLIED_GAP;

  // The master (on the Utilities page) still carries a nested
  // _docs/shared/section_bar_deprecated. Swap it for the live section_bar on
  // this instance only, keeping its title / description / subtitle text. The
  // sweep in validate-all.js flags any bar bound to the deprecated component.
  const oldBar = inst.findOne((n) => n.type === 'INSTANCE' && n.mainComponent && /section_bar_deprecated$/.test(n.mainComponent.name));
  if (oldBar && components.sectionBar) {
    const txt = (name) => { const t = oldBar.findOne((x) => x.type === 'TEXT' && x.name === name); return t ? t.characters : ''; };
    const barSpec = { section: { tier: 'G', title: txt('__sectionTitle'), purpose: txt('description'), subtitle: txt('__sectionSubTitle') } };
    let live = components.sectionBar;
    if (live.type === 'COMPONENT_SET') {
      live = (live.children || []).find((c) => c.type === 'COMPONENT' && c.name === 'tier=s') || live.defaultVariant;
    }
    try {
      oldBar.swapComponent(live);
      await applySectionBarContent(oldBar, barSpec, { suppressTier: true });
    } catch (e) { L('applied modes: section bar swap failed: ' + e.message); }
  }

  // The section bar texts are written through the queue. Write them now: the
  // layer ids they point at change when the instance is detached.
  await flushTextWrites();

  // Detach, move the layers to keep onto the page at their current position,
  // then remove the emptied wrapper frames.
  const root = inst.detachInstance();
  const keep = collectAppliedKeepers(root);
  // Read every position first. Moving a layer out of its auto layout parent
  // reflows the layers that stay behind.
  const spots = keep.map(n => ({ n, x: n.absoluteTransform[0][2], y: n.absoluteTransform[1][2], barName: sectionBarName(n) }));
  for (const sp of spots) {
    page.appendChild(sp.n);
    sp.n.x = sp.x; // set after the move: the old coordinates are relative to the old parent
    sp.n.y = sp.y;
    if (sp.barName) sp.n.name = sp.barName;
  }
  root.remove();
  L('applied modes: kept ' + keep.length + ' layers, removed the wrapper frames');

  await normalizeAppliedFrames(page.children.filter(c => c.type === 'FRAME' && c.name === APPLIED_FRAME_NAME));
  frames = appliedModeFrames(page, mw);
  bindAppliedModeWidths(frames, mw);
  return frames;
}

// The applied layers (template/app1 frames, labels, note, section bar) stay
// APPLIED_GAP below the outer frame. They move as one group, so their own
// layout is kept; without this a taller outer frame would cover them.
function keepAppliedBelowOuter(page, outer) {
  const group = page.children.filter(c => c !== outer
    && ((c.type === 'FRAME' && c.name === APPLIED_FRAME_NAME) || c.type === 'TEXT' || sectionBarName(c)));
  if (!group.length) return 0;
  const dy = Math.round(outer.y + outer.height + APPLIED_GAP - Math.min(...group.map(c => c.y)));
  if (Math.abs(dy) < 1) return 0;
  for (const c of group) c.y += dy;
  L('applied modes: moved ' + group.length + ' layers by ' + dy + ' px to stay below the outer frame');
  return dy;
}

// Enforce the [foundation_intro, tables] child order in the outer frame.
function enforceOuterOrder(outer) {
  const bar     = outer.children.find(c => c.type === 'INSTANCE' && c.name === FOUNDATION_BAR_NAME);
  const wrapper = outer.children.find(c => c.type === 'FRAME'    && c.name === registry.wrapperName);
  let i = 0;
  if (bar)     { try { outer.insertChild(i++, bar); } catch {} }
  if (wrapper) { try { outer.insertChild(i++, wrapper); } catch {} }
}

// ── section bar ──────────────────────────────────────────────────────────────
// opts.suppressTier — hide the big tier letter. Used for per-table bars inside a
// tier column, where the column header already carries the letter.
async function applySectionBarContent(inst, spec, opts) {
  if (!inst) return;
  opts = opts || {};

  // Hide the Color Bar strip and the three maintainer/contributor/consumer
  // badges unconditionally. Both default on in the shared component; neither
  // has ever been part of this page (same reasoning as the dimension fix).
  const colorBar = inst.findOne((n) => n.name === 'Color Bar');
  if (colorBar) { try { colorBar.visible = false; } catch {} }
  // The breadcrumb baked into the section_bar variants (Primitives > Semantic S1
  // > Semantic S2 > Compiled) describes the color tiers and says nothing about
  // viewport tokens, so hide it (same as the dimension and typography builders).
  for (const crumb of inst.findAll((n) => /section_breadcrumb/.test(n.name))) { try { crumb.visible = false; } catch {} }
  const badgeProps = inst.componentProperties || {};
  const badgeUpdates = {};
  for (const bare of ['showBadgeMaintainer', 'showBadgeConsumer', 'showBadgeBundeskanzlei']) {
    const key = Object.keys(badgeProps).find((k) => k === bare || k.split('#')[0] === bare);
    if (key) badgeUpdates[key] = false;
  }
  if (Object.keys(badgeUpdates).length) {
    try { inst.setProperties(badgeUpdates); } catch (e) { L('hide badges failed: ' + e.message); }
  }

  // Force inner layout chain to FILL so content reaches full table width.
  for (const fname of ['Section Content', 'Layout', 'Content', 'Title Row', 'Section Header', 'Section Info', 'Description Group']) {
    const node = inst.findOne(n => (n.type === 'FRAME' || n.type === 'INSTANCE') && n.name === fname);
    if (!node) continue;
    try { node.layoutSizingHorizontal = 'FILL'; } catch {}
    try { node.layoutAlign = 'STRETCH'; } catch {}
  }
  // __sectionSubTitle: wrap if needed (textAutoResize=HEIGHT lets parent FILL govern width).
  const sub = inst.findOne(n => n.type === 'TEXT' && n.name === '__sectionSubTitle');
  if (sub) {
    try { sub.textAutoResize = 'HEIGHT'; } catch {}
    try { sub.layoutSizingHorizontal = 'FILL'; } catch {}
  }
  const title = inst.findOne(n => n.type === 'TEXT' && n.name === '__sectionTitle');
  if (title) {
    try { title.textAutoResize = 'HEIGHT'; } catch {}
    try { title.layoutSizingHorizontal = 'FILL'; } catch {}
  }

  // Text content. tierLetter/title/purpose are typed component properties on
  // the master (bound to nodes named tierLetter / __sectionTitle /
  // $description internally — the property name and the node name differ,
  // so prefer setProperties() and only fall back to a direct node-name write
  // for fields with no property binding, e.g. __sectionSubTitle).
  // purpose = the description of the family text, guideline = its "Use:" /
  // "Avoid:" lines (both made Node-side from _docs.token_family_info).
  const want = {
    tierLetter: spec.section.tier || 'G',
    title:      spec.section.title || '',
    purpose:    spec.section.purpose || ''
  };
  // Only a family text with "Use:" / "Avoid:" writes the guideline; a bar
  // without one keeps its guideline layer as the master has it.
  if (spec.section.guideline) want.guideline = spec.section.guideline;
  const props = inst.componentProperties || {};
  const propUpdates = {};
  for (const [bare, value] of Object.entries(want)) {
    const key = Object.keys(props).find((k) => k === bare || k.split('#')[0] === bare);
    if (key) propUpdates[key] = String(value);
  }
  if (Object.keys(propUpdates).length) {
    try { inst.setProperties(propUpdates); } catch (e) { L('section bar setProperties failed: ' + e.message); }
  }

  const nodeFallback = {
    tierLetter:        'tierLetter',
    title:             '__sectionTitle',
    purpose:           '$description',
    guideline:         'guideline',
    __sectionSubTitle: '__sectionSubTitle'
  };
  const nodeWrites = { ...want, __sectionSubTitle: spec.section.subtitle || '' };
  for (const [bare, value] of Object.entries(nodeWrites)) {
    const nodeName = nodeFallback[bare];
    const node = inst.findOne((n) => n.type === 'TEXT' && n.name === nodeName);
    if (!node) {
      if (nodeName === '__sectionSubTitle' && value) L('warn: section bar has no __sectionSubTitle layer, so "' + value + '" is not shown');
      if (bare === 'guideline' && !Object.keys(props).some((k) => k.split('#')[0] === 'guideline')) {
        L('warn: section bar has no guideline property or layer, so "' + value + '" is not shown');
      }
      continue;
    }
    if (nodeName === 'tierLetter' && opts.suppressTier) {
      try { node.visible = false; } catch {}
      continue;
    }
    try { node.visible = true; } catch {}
    // tierLetter/title/purpose already landed via setProperties above when a
    // property binding exists — writing the same text again is harmless and
    // covers the case where the master doesn't expose that field as a prop.
    setText(node, value);
  }
}

async function buildSectionBar(spec, opts) {
  if (!components.sectionBar) return null;
  // _docs/shared/section_bar is a COMPONENT_SET with a "tier" variant — real
  // options are p / s1 / s2 / s, each baking its own accent-colour theme.
  // registry.json declares "G" (breakpoints/ranges/css_selectors) and "S"
  // (page_container) — "G" isn't a real option, so it falls back to "s"
  // (generic Semantic) rather than defaultVariant ("tier=p"), which would
  // silently render the Primitive theme regardless of what the tierLetter
  // text says. Same bug class fixed in dimension/build-dimension.js.
  let main = components.sectionBar;
  if (main.type === 'COMPONENT_SET') {
    const rawTier = String((spec.section && spec.section.tier) || 'G').toLowerCase();
    const wantTier = rawTier === 'g' ? 's' : rawTier;
    main = (main.children || []).find((c) => c.type === 'COMPONENT' && c.name === 'tier=' + wantTier)
        || main.defaultVariant
        || main.children[0];
  }
  const inst = main.createInstance();
  inst.name = registry.componentNames.sectionBar;
  await applySectionBarContent(inst, spec, opts);
  return inst;
}

// ── header rows ──────────────────────────────────────────────────────────────
async function buildHeaderRow(kind, modeOrder) {
  const comp = kind === 'multi' ? components.headerRow_multi : components.headerRow_single;
  if (!comp) { L('no headerRow component for kind=' + kind); return null; }
  const inst = comp.createInstance();
  if (kind === 'multi' && modeOrder && modeOrder.length) {
    // Multi-value header row has a 'Header: Value' frame with N 'mode' subframes.
    // Each 'mode' frame should contain a TEXT — populate with the mode label.
    const valueHeader = findChild(inst, 'Header: Value');
    if (valueHeader) {
      const modeCells = (valueHeader.children || []).filter(c => /mode/i.test(c.name) || /value/i.test(c.name));
      for (let i = 0; i < modeOrder.length && i < modeCells.length; i++) {
        const t = findFirstText(modeCells[i]);
        if (t) setText(t, modeOrder[i]);
      }
    } else {
      // Fallback: directly find N TEXT/FRAME children of 'Header: Value'-like names.
      const allModeCells = inst.findAll(n => /^(mode|Header: Value)$/.test(n.name));
      for (let i = 0; i < modeOrder.length && i < allModeCells.length; i++) {
        const t = findFirstText(allModeCells[i]);
        if (t) setText(t, modeOrder[i]);
      }
    }
  }
  return inst;
}

// ── data rows ────────────────────────────────────────────────────────────────
async function buildSingleRow(row) {
  if (!components.row_single) return null;
  const inst = components.row_single.createInstance();
  const nameNode = findFirstText(findChild(inst, 'Cell: Token Name'));
  const descNode = findFirstText(findChild(inst, 'Cell: Description'));
  const valNode  = findFirstText(findChild(inst, 'Cell: Value'));
  setText(nameNode, row.tokenName);
  setText(descNode, row.description || '');
  setText(valNode,  row.value || '');
  return inst;
}

async function buildMultiRow(row) {
  if (!components.row_multi) return null;
  const inst = components.row_multi.createInstance();
  const nameNode = findFirstText(findChild(inst, 'Cell: Token Name'));
  const descNode = findFirstText(findChild(inst, 'Cell: Description'));
  setText(nameNode, row.tokenName);
  setText(descNode, row.description || '');
  const valueCells = findAllChildren(inst, 'Cell: Value');
  for (let i = 0; i < row.modeOrder.length && i < valueCells.length; i++) {
    const t = findFirstText(valueCells[i]);
    if (t) setText(t, String(row.valuesByMode[row.modeOrder[i]] || ''));
  }
  return inst;
}

// ── per-table build ──────────────────────────────────────────────────────────
const BOX_OUTER_W = 1628;

async function buildTableBox(wrapper, spec, materialized, opts) {
  // One outer box-frame per table: white bg, no border, no radius, padding 22/0/24/0.
  // Children: section_bar (1580 wide), then inner table frame containing header + rows.
  // opts.suppressTier — hide the section bar's tier letter (table is inside a column).
  const box = figma.createFrame();
  box.name = spec.tableName;
  box.layoutMode = 'VERTICAL';
  box.itemSpacing = 14;
  box.paddingTop = 22; box.paddingBottom = 24;
  box.paddingLeft = 0; box.paddingRight = 0;
  box.cornerRadius = 0;
  box.strokes = [];
  box.fills = [await whiteBgFill()];
  box.primaryAxisSizingMode = 'AUTO';
  box.counterAxisSizingMode = 'FIXED';
  box.counterAxisAlignItems = 'CENTER';
  box.resize(BOX_OUTER_W, 100);
  wrapper.appendChild(box);

  // Section bar on top.
  const sb = await buildSectionBar(spec, opts);
  if (sb) {
    box.appendChild(sb);
    try { sb.resize(TABLE_WIDTH, sb.height); } catch {}
  }

  // Inner table: header row + data rows.
  const table = figma.createFrame();
  table.name = 'Table';
  table.layoutMode = 'VERTICAL';
  table.itemSpacing = 0;
  table.fills = [];
  table.resize(TABLE_WIDTH, 100);
  table.primaryAxisSizingMode = 'AUTO';
  table.counterAxisSizingMode = 'FIXED';
  box.appendChild(table);

  const hr = await buildHeaderRow(materialized.kind, materialized.modeOrder);
  if (hr) table.appendChild(hr);

  for (const row of materialized.rows) {
    const r = materialized.kind === 'multi' ? await buildMultiRow(row) : await buildSingleRow(row);
    if (r) table.appendChild(r);
  }

  await flushTextWrites();
  return box;
}

// ── tier grouping ────────────────────────────────────────────────────────────
// Tables are grouped by section.tier. A tier with more than one table becomes a
// vertical column: a tier-header bar on top, then each table box. A tier with a
// single table needs no column — the box sits directly in the wrapper and its
// own section bar carries the tier letter. Reproduces the hand-built
// "reference for build" layout (G column of 3 tables, S and C standalone).
const TIER_SEQUENCE = ['G', 'S', 'C'];

async function buildTierColumn(wrapper, tier, specs) {
  const col = figma.createFrame();
  col.name = 'Column: ' + tier;
  col.layoutMode = 'VERTICAL';
  col.itemSpacing = COLUMN_GAP;
  col.primaryAxisSizingMode = 'AUTO';
  col.counterAxisSizingMode = 'FIXED';
  col.primaryAxisAlignItems = 'MIN';
  col.counterAxisAlignItems = 'MIN';
  col.paddingLeft = col.paddingRight = col.paddingTop = col.paddingBottom = 0;
  col.fills = [];
  wrapper.appendChild(col);
  try { col.resize(BOX_OUTER_W, col.height); } catch {}

  // Tier-header bar — full column width, not wrapped in a table box.
  const headerBar = await buildSectionBar({
    section: {
      tier,
      title:    registry.foundationName || '',
      subtitle: (registry.tierSubtitles || {})[tier] || '',
      purpose:  ''
    }
  });
  if (headerBar) {
    col.appendChild(headerBar);
    try { headerBar.resize(BOX_OUTER_W, headerBar.height); } catch {}
  }

  for (const spec of specs) {
    // Per-table bars inside a column omit the tier letter — the column header has it.
    await buildTableBox(col, spec, spec._materialized, { suppressTier: true });
  }
  return col;
}

// Full rebuild: clear the wrapper, then lay tiers out G → S → C. Multi-table
// tiers become columns; single-table tiers sit directly in the wrapper.
async function buildAllTiers(wrapper, specs) {
  for (const ch of [...wrapper.children]) { try { ch.remove(); } catch {} }
  const byTier = {};
  for (const spec of specs) {
    const tier = String((spec.section && spec.section.tier) || 'G').toUpperCase();
    (byTier[tier] = byTier[tier] || []).push(spec);
  }
  const order = [...TIER_SEQUENCE, ...Object.keys(byTier).filter(t => !TIER_SEQUENCE.includes(t))];
  const built = [];
  const seen = new Set();
  for (const tier of order) {
    const group = byTier[tier];
    if (!group || !group.length || seen.has(tier)) continue;
    seen.add(tier);
    try {
      if (group.length > 1) await buildTierColumn(wrapper, tier, group);
      else                  await buildTableBox(wrapper, group[0], group[0]._materialized);
      for (const s of group) built.push({ id: s.id, ok: true, rows: s._materialized.rows.length });
    } catch (e) {
      for (const s of group) built.push({ id: s.id, ok: false, err: e.message });
    }
  }
  return built;
}

// Single-table refresh (--table <id>): replace just that box in place, wherever
// it sits — directly in the wrapper or inside a tier column.
async function replaceOneTable(wrapper, spec) {
  const existing = wrapper.findOne(c => c.name === spec.tableName);
  const parent = existing ? existing.parent : wrapper;
  const idx = existing ? parent.children.indexOf(existing) : -1;
  const inColumn = !!(parent && /^Column:/.test(parent.name || ''));
  if (existing) { try { existing.remove(); } catch {} }
  const fresh = await buildTableBox(parent, spec, spec._materialized, { suppressTier: inColumn });
  if (idx >= 0) { try { parent.insertChild(idx, fresh); } catch {} }
  return fresh;
}

// Single-row refresh (--token / --variable): rebuild just that row inside the
// existing table and put it back at the same position. If the row is missing it is
// inserted where the source order says it belongs. Nothing else on the page changes.
async function replaceOneRow(wrapper, spec, row, mustBeVariable) {
  if (mustBeVariable) {
    const vs = await figma.variables.getLocalVariablesAsync();
    if (!vs.some(v => v.name.replace(/\\//g, '.') === row.tokenName)) {
      throw new Error('no Figma variable named ' + row.tokenName.replace(/\\./g, '/') + ' in this file (use --token for a token that only exists in JSON)');
    }
  }
  const box = wrapper.findOne(c => c.name === spec.tableName);
  if (!box) throw new Error('table box not found: ' + spec.tableName + ' (build the table first with --table ' + spec.id + ')');
  const table = (box.children || []).find(c => c.type === 'FRAME' && c.name === 'Table');
  if (!table) throw new Error('inner Table frame missing in ' + spec.tableName);
  const isDataRow = c => c.type === 'INSTANCE' && /\\/row(_\\w+)?$/.test(c.name);
  const rowName = c => { const t = findFirstText(findChild(c, 'Cell: Token Name')); return t ? String(t.characters || '').trim() : ''; };
  const matches = (table.children || []).filter(c => isDataRow(c) && rowName(c) === row.tokenName);
  const fresh = spec._materialized.kind === 'multi' ? await buildMultiRow(row) : await buildSingleRow(row);
  if (!fresh) throw new Error('row component missing for ' + row.tokenName);
  table.appendChild(fresh);
  let idx;
  if (matches.length) {
    idx = table.children.indexOf(matches[0]);
  } else {
    const order = spec._materialized.rows.map(r => r.tokenName);
    const pos = order.indexOf(row.tokenName);
    const before = (table.children || []).filter(c => isDataRow(c) && c !== fresh && order.indexOf(rowName(c)) >= 0 && order.indexOf(rowName(c)) < pos).length;
    idx = 1 + before; // header row is child 0
  }
  for (const m of matches) { try { m.remove(); } catch {} }
  try { table.insertChild(Math.min(idx, table.children.length - 1), fresh); } catch (e) { L('reorder fail: ' + e.message); }
  await flushTextWrites();
  return { replaced: matches.length };
}

// ── validation ───────────────────────────────────────────────────────────────
function validatePage(page, wrapper) {
  const errors = [];
  const warns  = [];

  for (const spec of tables) {
    if (tableFilter && spec.id !== tableFilter) continue;
    const box = wrapper.findOne(c => c.name === spec.tableName);
    if (!box) { errors.push({ code: 'STRUCT', id: spec.id, msg: 'box missing: ' + spec.tableName }); continue; }

    // Exactly one section bar
    const sbs = (box.children || []).filter(c => c.type === 'INSTANCE' && /section_bar/.test(c.name));
    if (sbs.length !== 1) errors.push({ code: 'DUP', id: spec.id, msg: 'expected 1 section_bar, found ' + sbs.length });

    // Section bar content non-empty
    const sb = sbs[0];
    if (sb) {
      const title = sb.findOne(n => n.type === 'TEXT' && n.name === '__sectionTitle');
      if (!title || !String(title.characters || '').trim()) errors.push({ code: 'SECTBAR', id: spec.id, msg: '__sectionTitle empty' });
      if (sb.findAll((n) => /section_breadcrumb/.test(n.name) && n.visible !== false).length) errors.push({ code: 'SECTBAR', id: spec.id, msg: 'breadcrumb is visible' });
    }

    // Row count
    const table = (box.children || []).find(c => c.type === 'FRAME' && c.name === 'Table');
    if (!table) { errors.push({ code: 'STRUCT', id: spec.id, msg: 'inner Table frame missing' }); continue; }
    const dataRows = (table.children || []).filter(c => c.type === 'INSTANCE' && /\\/row(_\\w+)?$/.test(c.name));
    const expected = spec._expectedRowCount;
    if (expected != null && dataRows.length !== expected) {
      errors.push({ code: 'COUNT', id: spec.id, msg: 'rows ' + dataRows.length + ' != expected ' + expected });
    }

    // Token-name non-empty per row
    for (const r of dataRows) {
      const nameCell = findChild(r, 'Cell: Token Name');
      const t = findFirstText(nameCell);
      if (!t || !String(t.characters || '').trim()) {
        errors.push({ code: 'EMPTY', id: spec.id, msg: 'row token name empty' });
        break;
      }
    }
  }
  return { errors, warns };
}

// Page-chrome checks: the outer frame must own exactly one foundation bar, one
// tables wrapper and one applied-modes instance. Kept out of validatePage() so
// it does not feed the provenance row-count meta.
async function validateStructure(page, outer) {
  const errors = [];
  const warns  = [];
  const bars = (outer.children || []).filter(c => c.type === 'INSTANCE' && c.name === FOUNDATION_BAR_NAME);
  if (bars.length !== 1) {
    errors.push({ code: 'FBAR', id: 'page', msg: 'expected 1 ' + FOUNDATION_BAR_NAME + ', found ' + bars.length });
  } else {
    const meta = bars[0].findOne(n => n.type === 'TEXT' && n.name === '$build_generation_meta');
    if (!meta || !String(meta.characters || '').trim()) {
      warns.push({ code: 'FBAR', id: 'page', msg: '$build_generation_meta empty' });
    }
  }
  // Applied modes: one template/app1 frame per viewport mode on the page, its
  // width bound to min_width and equal to that mode's min_width value.
  const mw = await getMinWidthVar();
  if (!mw) {
    errors.push({ code: 'APPLIED', id: 'page', msg: 'variable ' + MIN_WIDTH_VAR_NAME + ' not found' });
  } else {
    const frames = appliedModeFrames(page, mw);
    for (const mode of mw.col.modes) {
      const f = frames.filter(x => x.explicitVariableModes[mw.col.id] === mode.modeId);
      if (f.length !== 1) {
        errors.push({ code: 'APPLIED', id: mode.name, msg: 'expected 1 ' + APPLIED_FRAME_NAME + ' in mode ' + mode.name + ', found ' + f.length });
        continue;
      }
      const want = mw.v.valuesByMode[mode.modeId];
      if (!(f[0].boundVariables && f[0].boundVariables.width)) {
        errors.push({ code: 'APPLIED', id: mode.name, msg: APPLIED_FRAME_NAME + ' (' + mode.name + ') width is not bound to min_width' });
      } else if (Math.round(f[0].width) !== Math.round(want)) {
        errors.push({ code: 'APPLIED', id: mode.name, msg: APPLIED_FRAME_NAME + ' (' + mode.name + ') width ' + f[0].width + ' is not ' + want });
      }
    }
  }
  const wraps = (outer.children || []).filter(c => c.type === 'FRAME' && c.name === registry.wrapperName);
  if (wraps.length !== 1) {
    errors.push({ code: 'WRAP', id: 'page', msg: 'expected 1 ' + registry.wrapperName + ', found ' + wraps.length });
  }
  return { errors, warns };
}

// Provenance string for the foundation bar's $build_generation_meta slot.
// Format matches the sibling builders:
//   Generated <ts> · build-viewport.js@<sha> · Source: <file> · N rows · M errors · Xs
function buildMetaText(built, v) {
  const prov = provenance || {};
  const scriptTag = (prov.scriptName || 'build-viewport.js') + (prov.gitSha ? '@' + prov.gitSha : '');
  const totalRows = (built || []).reduce((s, b) => s + (b && b.ok && b.rows ? b.rows : 0), 0);
  const errCount  = (v && v.errors) ? v.errors.length : 0;
  const durSec    = ((Date.now() - _startTime) / 1000).toFixed(1);
  const parts = [];
  if (prov.generatedAt) parts.push('Generated ' + prov.generatedAt);
  parts.push(scriptTag);
  parts.push('Source: ' + figma.root.name);
  parts.push(totalRows + ' rows');
  parts.push(errCount + ' error' + (errCount === 1 ? '' : 's'));
  parts.push(durSec + 's');
  return parts.join(' · ');
}

// ── orchestrate ──────────────────────────────────────────────────────────────
// Never write into another file than the one named: the env FIGMA_FILE_KEY (exact
// file key; a Figma branch has its own key and the branch name as file name) or else
// the file name in the registry (figmaFile).
if (fileKey ? figma.fileKey !== fileKey : (registry.figmaFile && figma.root.name !== registry.figmaFile)) {
  const msg = fileKey
    ? 'the open file has the key "' + figma.fileKey + '", FIGMA_FILE_KEY expects "' + fileKey + '". Nothing was written.'
    : 'the open file is "' + figma.root.name + '", the registry expects "' + registry.figmaFile + '". Nothing was written.';
  return JSON.stringify({ ok: false, built: [], errors: [{ code: 'FILE', id: 'file', msg }], warns: [], log });
}
await discoverComponents();
if (!validateOnly) await ensureSectionBarSubtitleLayer();
try { await figma.loadFontAsync({ family: 'Noto Sans', style: 'ExtraBold' }); } catch (e) {}
try { await figma.loadFontAsync({ family: 'Noto Sans', style: 'Medium' }); } catch (e) {}
try { await figma.loadFontAsync({ family: 'Noto Sans', style: 'Regular' }); } catch (e) {}

const page    = await ensurePage();
const outer   = await ensureOuter(page);
const wrapper = await ensureWrapper(outer);

let result;
if (validateOnly) {
  const v = validatePage(page, wrapper);
  const s = await validateStructure(page, outer);
  const errors = v.errors.concat(s.errors).concat(pageIntroProblems.map(p => ({ code: 'INTRO', id: 'page', msg: p })));
  const warns  = v.warns.concat(s.warns);
  result = { ok: errors.length === 0, errors, warns, log };
} else if (rowFilter) {
  // Single-row refresh (--token / --variable) — replace just that row, leave everything else.
  let built;
  const spec = tables.find(s => s.id === rowFilter.tableId);
  const row = spec && spec._materialized.rows.find(r => r.tokenName === rowFilter.tokenName);
  if (!spec || !row) {
    built = [{ id: rowFilter.tableId, ok: false, err: 'row not found in the source: ' + rowFilter.tokenName }];
  } else {
    try {
      const r = await replaceOneRow(wrapper, spec, row, rowFilter.mustBeVariable);
      built = [{ id: spec.id, ok: true, rows: 1, row: rowFilter.tokenName, replaced: r.replaced }];
    } catch (e) {
      built = [{ id: spec.id, ok: false, err: e.message }];
    }
  }
  await flushTextWrites();
  const v = validatePage(page, wrapper);
  result = { ok: built.every(b => b.ok) && v.errors.length === 0, built, errors: v.errors, warns: v.warns, log };
} else if (tableFilter) {
  // Single-table refresh — replace just that box, leave page chrome intact.
  let built;
  const spec = tables.find(s => s.id === tableFilter);
  if (!spec) {
    built = [{ id: tableFilter, ok: false, err: 'unknown table id' }];
  } else {
    try {
      await replaceOneTable(wrapper, spec);
      built = [{ id: spec.id, ok: true, rows: spec._materialized.rows.length }];
    } catch (e) {
      built = [{ id: spec.id, ok: false, err: e.message }];
    }
  }
  await flushTextWrites();
  const v = validatePage(page, wrapper);
  result = { ok: built.every(b => b.ok) && v.errors.length === 0, built, errors: v.errors, warns: v.warns, log };
} else {
  // Full rebuild — the builder owns the whole page: foundation bar, the
  // tier-grouped tables (G column, S and C standalone), and the applied-modes
  // illustration instance.
  const built = await buildAllTiers(wrapper, tables);
  await flushTextWrites();
  const v = validatePage(page, wrapper);
  const metaText = buildMetaText(built, v);
  await ensureFoundationBar(outer, metaText);
  await ensureAppliedViewportModes(page, outer);
  enforceOuterOrder(outer);
  await flushTextWrites();
  const s = await validateStructure(page, outer);
  const errors = v.errors.concat(s.errors).concat(pageIntroProblems.map(p => ({ code: 'INTRO', id: 'page', msg: p })));
  const warns  = v.warns.concat(s.warns);
  result = { ok: built.every(b => b.ok) && errors.length === 0, built, errors, warns, log };
}
return JSON.stringify(result);
`;

// ── orchestrator ─────────────────────────────────────────────────────────────

function main() {
  // Family texts first: a missing one stops the run before Figma is touched.
  const family = loadFamilyTexts(registry.tables);
  if (family.missing.length) {
    console.error('Family text missing, nothing was sent to Figma (' + family.missing.length + '):\n  ' + family.missing.join('\n  '));
    process.exit(1);
  }

  // Build materialized data Node-side so the plugin code receives flat row arrays.
  // The section bar gets the family text: its description as purpose, its
  // "Use:" / "Avoid:" lines as guideline.
  const tables = registry.tables.map(spec => {
    const mat = materializeTable(spec);
    const parts = fdSplit(family.texts[spec.id]);
    return Object.assign({}, spec, {
      section: Object.assign({}, spec.section, { purpose: parts.intro, guideline: fdGuideline(parts) }),
      _materialized: mat,
      _expectedRowCount: mat.rows.length
    });
  });
  for (const w of sourceWarnings) console.warn('Warning: ' + w);

  // --token / --variable: find which table the row belongs to before anything touches Figma.
  let ROW_FILTER = null;
  if (TOKEN_ARG && VARIABLE_ARG) { console.error('Use either --token or --variable, not both.'); process.exit(2); }
  if (TOKEN_ARG || VARIABLE_ARG) {
    const wanted = normalizeTokenName(TOKEN_ARG || VARIABLE_ARG);
    const hits = [];
    for (const t of tables) for (const r of t._materialized.rows) if (r.tokenName === wanted) hits.push({ tableId: t.id, tokenName: r.tokenName });
    if (hits.length !== 1) {
      const all = []; for (const t of tables) for (const r of t._materialized.rows) all.push(r.tokenName);
      const near = all.filter(n => n.includes(wanted.split('.').slice(-2).join('.'))).slice(0, 8);
      console.error(hits.length ? ('Ambiguous: ' + hits.length + ' rows named ' + wanted) : ('No row named ' + wanted + ' in the viewport tables.'));
      if (near.length) console.error('Closest rows:\n  ' + near.join('\n  '));
      process.exit(2);
    }
    ROW_FILTER = Object.assign({ mustBeVariable: !!VARIABLE_ARG }, hits[0]);
    console.log('Row refresh: ' + ROW_FILTER.tokenName + ' in table ' + ROW_FILTER.tableId + (VARIABLE_ARG ? ' (checked as a Figma variable)' : ''));
  }

  if (!VALIDATE_ONLY) {
    console.log('Source rows per table:');
    for (const t of tables) {
      if (TABLE_FILTER && t.id !== TABLE_FILTER) continue;
      console.log(`  ${t.id}: ${t._materialized.rows.length} rows (${t._materialized.kind})`);
    }
  }

  // Provenance for the foundation bar's $build_generation_meta — git SHA +
  // ISO-ish timestamp with TZ. Soft failures: meta still renders without git
  // info if not in a repo.
  let gitSha = null;
  try {
    gitSha = require('child_process').execSync('git rev-parse --short HEAD', { cwd: HERE, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {}
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const tzPart = new Intl.DateTimeFormat('en', { timeZoneName: 'short' }).formatToParts(now).find(p => p.type === 'timeZoneName');
  const generatedAt = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}${tzPart ? ' ' + tzPart.value : ''}`;

  const payload = {
    registry,
    tables,
    tableFilter: ROW_FILTER ? ROW_FILTER.tableId : TABLE_FILTER,
    rowFilter: ROW_FILTER,
    pageOverride: PAGE_OVER,
    validateOnly: VALIDATE_ONLY,
    fileKey: process.env.FIGMA_FILE_KEY || '',
    provenance: { gitSha, generatedAt, scriptName: 'build-viewport.js' }
  };
  const script = '(async () => {\nconst PAYLOAD = ' + JSON.stringify(payload) + ';\n' + PAGE_INTRO_CODE + '\n' + PLUGIN_CODE + '\n})()';
  const r = runEval(script);

  if (r.stderr) process.stderr.write(r.stderr);
  const parsed = extractResult(r.stdout);
  if (!parsed) {
    console.error('FAILED: could not parse plugin result');
    console.error('stdout (first 2000):', r.stdout.slice(0, 2000));
    process.exit(2);
  }

  if (parsed.log && parsed.log.length) {
    for (const line of parsed.log) console.log('  [plugin] ' + line);
  }
  if (parsed.built) {
    console.log('Built tables:');
    for (const b of parsed.built) console.log(`  ${b.id}: ${b.ok ? 'ok (' + b.rows + ' rows)' : 'FAIL — ' + b.err}`);
  }
  if (parsed.errors && parsed.errors.length) {
    console.log('Validation errors:');
    for (const e of parsed.errors) console.log(`  [${e.code}] ${e.id}: ${e.msg}`);
  }
  if (parsed.warns && parsed.warns.length) {
    console.log('Validation warnings:');
    for (const w of parsed.warns) console.log(`  [${w.code}] ${w.id}: ${w.msg}`);
  }

  process.exit(parsed.ok ? 0 : 1);
}

main();
