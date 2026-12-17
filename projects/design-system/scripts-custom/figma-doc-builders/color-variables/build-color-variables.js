#!/usr/bin/env node
/**
 * build-color-variables.js — Color documentation builder, Figma-variables-only.
 *
 * Reads every color token (primitive, s1, s2, s3) and every family-doc string
 * from Figma variables in a single eval. Eval payload contains only the
 * registry (~5 KB) — no JSON-source dependency.
 *
 * Source-of-truth contract:
 *   - Primitives: `static` Figma collection, vars matching `^ob/p/color/...`
 *   - s1:         `s1_lightness` collection (modes: light, dark)
 *   - s2:         `s2_emphasis`  collection (modes: high, low)
 *   - s3:         `semantic`     collection (single mode; resolves both
 *                                                lightness and emphasis)
 *   - Family docs: STRING vars at `<family>/_docs/token_family_info` in the
 *                  same collection as the family's leaves, read with
 *                  ../_shared/family-docs.plugin.js. They give the texts of the
 *                  tier bars and the set headings (no copy in registry.json);
 *                  a missing one stops the build before any write.
 *   - Per-leaf descriptions: `variable.description`.
 *
 * Usage:
 *   node build-color-variables.js                 # build all tables
 *   node build-color-variables.js --table <id>    # build one table (e.g. --table s1-status)
 *   node build-color-variables.js --tier <name>   # build all tables in a tier (s1|s2|s3|primitive)
 *   node build-color-variables.js --page <name>   # override target Figma page
 *   node build-color-variables.js --validate      # read existing page, run checks, no writes (exit 1 on errors)
 *
 * Validation runs automatically at the end of every regular build. Use --validate
 * to run checks against the current page without rebuilding.
 */
'use strict';

// 30-min eval ceiling — color-variables builds 14 tables and can exceed
// 10 min on the first run against a fresh timestamped page.
process.env.FIG_EVAL_TIMEOUT_MS = process.env.FIG_EVAL_TIMEOUT_MS || '1800000';

const fs            = require('fs');
const os            = require('os');
const path          = require('path');
const { spawnSync } = require('child_process');

const CLI         = process.env.FIG_CLI || process.execPath;
const HERE        = __dirname;
const REGISTRY    = path.join(HERE, 'registry.json');
// Figma-side code shared by the builders (page intro, family texts); inlined into the eval script.
const PAGE_INTRO_CODE  = fs.readFileSync(path.join(HERE, '..', '_shared', 'page-intro.plugin.js'), 'utf8');
const FAMILY_DOCS_CODE = fs.readFileSync(path.join(HERE, '..', '_shared', 'family-docs.plugin.js'), 'utf8');
// figma-ds-cli's `run` shim uses `process.cwd() + /src/figma-client.js` to import
// its client; without this cwd it ENOENTs against the design-system tree.
const FIG_CLI_DIR = process.env.FIG_CLI_DIR || path.join(os.homedir(), 'figma-cli');
// figma-ds-cli is started as `node <FIG_CLI_DIR>/src/index.js`, not as the global
// `figma-ds-cli` command: on Windows that command is a .cmd file, which Node
// cannot start without a shell. FIG_CLI (a full command) still replaces both.
const CLI_ARGS = process.env.FIG_CLI ? [] : [path.join(FIG_CLI_DIR, 'src', 'index.js')];
// Discovery cache — components/collections by id, keyed by Figma file name.
// First run does the slow walk; subsequent runs hydrate via getNodeByIdAsync.
const CACHE_DIR   = path.resolve(HERE, '..', '..', '..', '_private', '.cache');
const CACHE_FILE  = path.join(CACHE_DIR, 'v2-discovery.json');

function readCache() {
  try { return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')); } catch { return null; }
}
function writeCache(data) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2));
  } catch (e) { /* best-effort */ }
}

// ─── figma-ds-cli wrapper ───────────────────────────────────────────────────

function runEval(scriptText) {
  const tmp = path.join(os.tmpdir(), `build-color-v2-${process.pid}-${Date.now()}.js`);
  fs.writeFileSync(tmp, scriptText);
  try {
    const res = spawnSync(CLI, [...CLI_ARGS, 'run', tmp], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      cwd: FIG_CLI_DIR,
      env: { ...process.env, FIG_EVAL_TIMEOUT_MS: process.env.FIG_EVAL_TIMEOUT_MS }
    });
    if (res.error) throw res.error;
    return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '' };
  } finally {
    try { fs.unlinkSync(tmp); } catch {}
  }
}

function extractJson(stdout) {
  const i = stdout.search(/[{[]/);
  if (i < 0) return null;
  for (let end = stdout.length; end > i; end--) {
    try { return JSON.parse(stdout.slice(i, end)); } catch {}
  }
  return null;
}

// ─── In-Figma plugin code (assembled as a string) ───────────────────────────
// PAYLOAD = { registry, tableFilter, pageOverride, validateOnly }
// Everything else (docs, primitives, descriptions) is read from Figma variables.

const PLUGIN_CODE = `
const { registry, tableFilter, rowFilter, pageOverride, validateOnly, provenance } = PAYLOAD;
const log = [];
const results = [];
const _startTime = Date.now();

function L(msg) { log.push(msg); }
function titleCase(s) { return s.replace(/(^|_)([a-z])/g, (_, p, c) => (p ? ' ' : '') + c.toUpperCase()); }
const ROLE_LABELS = {
  bg: 'Background', fg: 'Foreground', border: 'Border', shadow: 'Shadow',
  focus_ring: 'Focus Ring', no_color: 'No Color',
  bg_disabled: 'Background Disabled', fg_disabled: 'Foreground Disabled'
};
function prettifyGroup(key) { return ROLE_LABELS[key] || titleCase(key); }
function tokenPathToVarName(p) { return p.replace(/\\./g, '/'); }

// ─── Discover ──────────────────────────────────────────────────────────────
async function loadFonts() {
  // Daemon/sandbox limit: 7 sequential loadFontAsync calls hangs the eval (1ms
  // each individually, but queue stalls at the 7th). 5 reliably works. We pick
  // the most-used Noto Sans styles for body text. Section-bar text loads its
  // specific font on-demand inside customizeSectionBar.
  for (const style of ['Regular','Medium','SemiBold','Bold','ExtraBold']) {
    try { await figma.loadFontAsync({ family: 'Noto Sans', style }); } catch {}
  }
}

async function discoverComponents() {
  const cn = registry.componentNames;
  const targetNames = [
    cn.rowSet['2-mode'], cn.rowSet['4-mode'], cn.rowSet.rowLow, cn.rowSet.primitive,
    cn.headerSet['2-mode'], cn.headerSet['4-mode'], cn.headerSet.primitive,
    cn.groupHeaderSet, cn.separatorComponent, cn.setHeadingComponent, cn.swatchSet,
    cn.foundationIntro,
    '_docs/shared/section_bar'
  ].filter(Boolean);
  const targetSet = new Set(targetNames);
  const found = {};
  function walkPage(page) {
    function walk(node) {
      if (!node) return;
      if ((node.type === 'COMPONENT_SET' || node.type === 'COMPONENT') && targetSet.has(node.name)) {
        if (node.type === 'COMPONENT' && node.parent && node.parent.type === 'COMPONENT_SET') {
          // skip — handled via set
        } else {
          if (!found[node.name]) found[node.name] = node;
        }
      }
      if (node.type === 'COMPONENT_SET') return;
      if (node.children) for (const c of node.children) walk(c);
    }
    walk(page);
  }
  const pages = [...figma.root.children];
  pages.sort((a, b) => (a.name === registry.page ? -1 : (b.name === registry.page ? 1 : 0)));
  for (const page of pages) {
    await page.loadAsync();
    walkPage(page);
    if (Object.keys(found).length >= targetNames.length) break;
  }

  function setOrComp(name) { return found[name] || null; }
  return {
    rowSet: {
      '2-mode':   setOrComp(cn.rowSet['2-mode']),
      '4-mode':   setOrComp(cn.rowSet['4-mode']),
      rowLow:     setOrComp(cn.rowSet.rowLow),
      primitive:  setOrComp(cn.rowSet.primitive)
    },
    headerSet: {
      '2-mode':   setOrComp(cn.headerSet['2-mode']),
      '4-mode':   setOrComp(cn.headerSet['4-mode']),
      primitive:  setOrComp(cn.headerSet.primitive)
    },
    groupHeaderSet:  setOrComp(cn.groupHeaderSet),
    separator:       setOrComp(cn.separatorComponent),
    setHeading:      setOrComp(cn.setHeadingComponent),
    swatchSet:       setOrComp(cn.swatchSet),
    foundationIntro: setOrComp(cn.foundationIntro),
    sectionBar: setOrComp('_docs/shared/section_bar')
  };
}

async function discoverCollections() {
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const map = {};
  for (const c of cols) {
    map[c.name] = { id: c.id, modes: {}, node: c, defaultModeId: c.defaultModeId };
    for (const m of c.modes) map[c.name].modes[m.name] = m.modeId;
  }
  const aliases = {
    'static':       map['static']       || null,
    's1-lightness': map['s1-lightness'] || map['s1_lightness'] || map['Lightness'] || map['lightness'] || null,
    's2-emphasis':  map['s2-emphasis']  || map['s2_emphasis']  || map['Emphasis']  || map['emphasis']  || null,
    'semantic':     map['semantic']     || map['Semantic']     || null
  };
  return { all: map, aliases };
}

// Legacy collections that are 100%-duplicate-by-name copies of a current
// collection — verified live: every single variable in each of these
// collides by exact name with a variable in a current collection (290/290
// for s1_lightness/light, 18/18 for s2_emphasis/high). Excluding them
// removes only genuine duplicates, which is what caused duplicate table
// rows and swatches resolving to a stale legacy color (byName was
// last-write-wins with zero collection filtering, so whichever variable
// Figma enumerated last silently won).
//
// Deliberately NOT included: 03_semantic/color/compiled. It looks legacy
// by name but 0 of its 259 variables collide by name with anything in a
// current collection — it holds the OLD trimmed naming ("color/status/…",
// no "ob/s/" prefix) that the S3-tier table regexes in registry.json
// ("^color/…") actually match, while the current "semantic" collection's
// variables still carry the untrimmed "ob/s/…" prefix and match nothing.
// Excluding "compiled" here silently empties every S3 table (confirmed:
// 257 new [TOKEN]-not-found warnings, all on ob.s.* tables, the moment
// this collection was excluded in an earlier draft of this fix). It is not
// a duplicate — it is the S3 tier's only working data source right now.
// A denylist of proven-100%-duplicate collections, not an allowlist of
// "looks current", on purpose: this only ever removes what is provably
// redundant, never something merely differently-named.
const LEGACY_DUPLICATE_COLLECTION_NAMES = new Set([
  '03_semantic/color/s1_lightness/light',
  '03_semantic/color/s2_emphasis/high',
]);

// Discover both COLOR and STRING vars. Build:
//   varMap.byName / byId / list — color vars only (used for swatch binding)
//   docMap.byPath               — family-doc string vars: stripped path → text
async function discoverVariables(collections) {
  const colorVars  = await figma.variables.getLocalVariablesAsync('COLOR');
  const stringVars = await figma.variables.getLocalVariablesAsync('STRING');

  // id -> collection name, from the same collections this run already
  // discovered via discoverCollections(). collections.all holds every local
  // collection (current AND legacy) unfiltered — LEGACY_DUPLICATE_COLLECTION_NAMES
  // above, not this map, is what actually filters.
  const colIdToName = {};
  for (const [name, c] of Object.entries(collections.all || {})) colIdToName[c.id] = name;

  const byName = {}, byId = {};
  const list = [];
  const seenNames = new Set(); // every non-docs COLOR var name, any collection
  let legacySkipped = 0;
  for (const v of colorVars) {
    // Skip metadata namespace
    if (v.name.includes('/_docs/')) continue;
    seenNames.add(v.name);
    if (LEGACY_DUPLICATE_COLLECTION_NAMES.has(colIdToName[v.variableCollectionId])) { legacySkipped++; continue; }
    byName[v.name] = v; byId[v.id] = v; list.push(v);
  }
  // A name that exists ONLY inside an excluded collection (never migrated /
  // duplicated into a current one) would otherwise vanish from every
  // generated table with zero warning. Surface it instead of failing silent.
  // Expected to stay empty given the 100%-duplicate verification above —
  // kept as a safety net, not a normal-case signal.
  const orphanedNames = [...seenNames].filter(n => !Object.prototype.hasOwnProperty.call(byName, n));
  if (orphanedNames.length) {
    L('discoverVariables: ' + orphanedNames.length + ' color var name(s) exist only in an excluded legacy-duplicate collection and were dropped: ' +
      orphanedNames.slice(0, 20).join(', ') + (orphanedNames.length > 20 ? ', …' : ''));
  }

  // Family-doc map: family path (dots) → text, from the STRING vars <family-path>/_docs/token_family_info
  // (_shared/family-docs.plugin.js). Compiled-tier (S3) names may be cosmetic-trimmed (run-cosmetics.js):
  // "ob/s/color/" is dropped, so the tier root doc is just "_docs/token_family_info" and a family doc is
  // "interaction/_docs/token_family_info"; fdFamilyPath gives them their full "ob.s.color..." path back.
  // The value comes from the default mode of the variable's own collection (the text is the same in
  // every mode). The legacy duplicate collections are skipped, as for the color vars.
  const docMap = await fdLoadDocs(LEGACY_DUPLICATE_COLLECTION_NAMES);

  return { byName, byId, list, docMap, colorCount: colorVars.length, stringCount: stringVars.length, legacySkipped };
}

function descAt(p, varMap) { return (varMap.docMap && varMap.docMap[p]) || ''; }

// ─── Page + structure (unchanged from v1) ──────────────────────────────────
// Canvas (page background) color for newly-created builder output pages.
// Hex F0F4F7 = light cool-grey.
const _PAGE_BG = { type: 'SOLID', color: { r: 0xF0/255, g: 0xF4/255, b: 0xF7/255 } };

// Resolved page name: pageOverride wins; otherwise '<base> YYYY-MM-DD HH:MM'.
// Computed once per run (provenance.pageTs is fixed at Node-side launch) so
// every call sites land on the same page, even if a minute boundary is
// crossed mid-build.
function resolvedPageName() {
  if (pageOverride) return pageOverride;
  const ts = (provenance && provenance.pageTs) ? provenance.pageTs : '';
  return ts ? (registry.page + ' ' + ts) : registry.page;
}

async function ensurePage(name) {
  let page = figma.root.children.find(p => p.name === name);
  if (page) { await page.loadAsync(); return page; }
  page = figma.createPage();
  page.name = name;
  try { page.backgrounds = [_PAGE_BG]; } catch (e) { log.push('canvas bg set failed: ' + e.message); }
  return page;
}

// After a successful scratch build (no --page override), mark older
// timestamped pages for this doc as deprecated so they don't pile up.
// Never touches the canonical (un-timestamped) page or the page just built.
// Also moves each newly-deprecated page below the "______..." separator
// page, if one exists, so deprecated pages stay grouped at the bottom of
// the page list instead of scattered wherever they happened to be created.
async function deprecateOldScratchPages(basePageName, currentPageId) {
  const SEPARATOR_NAME = '_________________________________';
  const prefix = basePageName + ' ';
  const pages = [...figma.root.children]; // snapshot — we reorder children below
  for (const p of pages) {
    if (p.type !== 'PAGE') continue;
    if (p.id === currentPageId) continue;
    if (p.name === basePageName) continue;
    if (!p.name.startsWith(prefix)) continue;
    if (p.name.endsWith('_deprecated')) continue;
    p.name = p.name + '_deprecated';
    const sep = figma.root.children.find((x) => x.name === SEPARATOR_NAME);
    if (sep) {
      try { figma.root.insertChild(figma.root.children.indexOf(sep) + 1, p); }
      catch (e) { L('move below separator failed: ' + e.message); }
    }
  }
}

function findFrameByName(parent, name) {
  if (!parent || !parent.children) return null;
  return parent.children.find(c => c.type === 'FRAME' && c.name === name) || null;
}

const TIER_SECTIONS = {
  primitive: { name: 'Section: Primitive Colors', tablesLayout: 'VERTICAL'   },
  s1:        { name: 'Section: Semantic S1 — Lightness', tablesLayout: 'HORIZONTAL', tablesName: 'S1 Tables' },
  s2:        { name: 'Section: Semantic S2 — Emphasis',  tablesLayout: 'HORIZONTAL', tablesName: 'S2 Tables' },
  s3:        { name: 'Section: Semantic S3 — Compiled',  tablesLayout: 'HORIZONTAL', tablesName: 'S3 Tables' }
};

// Component now bakes in tierLetter, __sectionTitle, badges, and breadcrumb per
// variant (tier = p | s1 | s2 | s). Script only fills $description and only
// switches the variant when *creating* a new instance — existing instances keep
// whatever variant the user picked manually. Description text: the whole family
// text of the tier root (docPath), "Use:" and "Avoid:" included, from its
// _docs/token_family_info STRING variable (default-mode value). main() stops
// the build before any write when one of the four is missing.
const TIER_BAR = {
  primitive: { instanceName: 'Section Bar: Tier P',  variant: 'p',  docPath: 'ob.p.color'  },
  s1:        { instanceName: 'Section Bar: Tier S1', variant: 's1', docPath: 'ob.s1.color' },
  s2:        { instanceName: 'Section Bar: Tier S2', variant: 's2', docPath: 'ob.s2.color' },
  s3:        { instanceName: 'Section Bar: Tier S3', variant: 's',  docPath: 'ob.s.color'  }
};

async function customizeSectionBar(instance, tier, varMap) {
  const meta = TIER_BAR[tier];
  if (!meta) return;
  instance.name = meta.instanceName;
  try { instance.layoutSizingHorizontal = 'FILL'; } catch {}
  function findText(node, name) {
    if (node.type === 'TEXT' && node.name === name) return node;
    if (node.children) for (const c of node.children) { const t = findText(c, name); if (t) return t; }
    return null;
  }
  const t = findText(instance, '$description');
  const desc = descAt(meta.docPath, varMap);
  if (t && desc) {
    try {
      const fn = t.fontName;
      if (fn && fn !== figma.mixed) await figma.loadFontAsync(fn);
      t.characters = String(desc);
    } catch {}
  }
}

const WRAPPER_BG_VAR_NAME = 'ob/s/color/neutral/bg/contrast_highest/inversity_normal';
const WRAPPER_BG_FALLBACK_HEX = '#FFFFFF';

function applyWrapperBg(node, varMap) {
  try {
    // Live name is the full path or the cosmetic-trimmed one, without
    // "ob/s/color/" (run-cosmetics.js) or, in the older form, "ob/s/".
    const v = varMap && varMap.byName && (varMap.byName[WRAPPER_BG_VAR_NAME] || varMap.byName[WRAPPER_BG_VAR_NAME.slice(11)] || varMap.byName[WRAPPER_BG_VAR_NAME.slice(5)]);
    const paint = figma.util.solidPaint(WRAPPER_BG_FALLBACK_HEX);
    if (v) {
      node.fills = [figma.variables.setBoundVariableForPaint(paint, 'color', v)];
    } else {
      node.fills = [paint];
    }
  } catch {}
}

async function ensurePageStructure(page, components, varMap) {
  for (const c of [...page.children]) {
    if (c.type !== 'FRAME') continue;
    if (c.name === 'Color Tokens') continue;
    if (c.name === 'Color Variables Output') continue;
    if (/^Token Set:/.test(c.name) || /^Section: /.test(c.name) || /^Token Table/.test(c.name)) {
      c.remove();
    }
  }

  // findOne (not children.find) so the container is located even when nested
  // inside the outer 'Color Variables Output' frame from a prior run.
  let container = page.findOne(c => c.type === 'FRAME' && c.name === 'Color Tokens');
  if (!container) {
    container = figma.createFrame();
    container.name = 'Color Tokens';
    container.layoutMode = 'HORIZONTAL';
    container.itemSpacing = 256;
    container.paddingTop = 32; container.paddingBottom = 32;
    container.paddingLeft = 0; container.paddingRight = 0;
    container.layoutSizingHorizontal = 'HUG';
    container.layoutSizingVertical = 'HUG';
    container.fills = [];
    page.appendChild(container);
  }

  const tierSections = {};
  const tablesContainers = {};
  for (const [tier, spec] of Object.entries(TIER_SECTIONS)) {
    let section = container.children.find(c => c.type === 'FRAME' && c.name === spec.name);
    if (!section) {
      section = figma.createFrame();
      section.name = spec.name;
      section.layoutMode = 'VERTICAL';
      section.itemSpacing = 24;
      section.layoutSizingHorizontal = 'HUG';
      section.layoutSizingVertical = 'HUG';
      section.fills = [];
      container.appendChild(section);
    }
    tierSections[tier] = section;

    const sbComp = components.sectionBar;
    const expectedName = TIER_BAR[tier]?.instanceName;
    if (sbComp && expectedName) {
      let inst = section.children.find(c => c.type === 'INSTANCE' && c.name === expectedName);
      if (!inst) {
        let variantComp = sbComp;
        if (sbComp.type === 'COMPONENT_SET') {
          const v = TIER_BAR[tier]?.variant;
          variantComp = (v && sbComp.children.find(c => c.type === 'COMPONENT' && c.name === 'tier=' + v)) || sbComp.defaultVariant;
        }
        inst = variantComp.createInstance();
        section.insertChild(0, inst);
      }
      await customizeSectionBar(inst, tier, varMap);
    }

    if (spec.tablesLayout === 'HORIZONTAL') {
      let tables = section.children.find(c => c.type === 'FRAME' && c.name === spec.tablesName);
      if (!tables) {
        tables = figma.createFrame();
        tables.name = spec.tablesName;
        tables.layoutMode = 'HORIZONTAL';
        tables.itemSpacing = 32;
        tables.layoutSizingHorizontal = 'HUG';
        tables.layoutSizingVertical = 'HUG';
        tables.fills = [];
        section.appendChild(tables);
      }
      tablesContainers[tier] = tables;
    } else {
      tablesContainers[tier] = section;
    }
  }

  return { container, tierSections, tablesContainers };
}

function ensureWrapper(parent, wrapperName, tier, varMap, formerName) {
  // Direct-child lookup only. Wrappers are always direct children of their
  // tablesContainer; recursion through accumulated rebuilds (114k+ nodes seen
  // in practice) caused 10-min hangs.
  let wrapper = (parent.children || []).find(c => c.type === 'FRAME' && c.name === wrapperName) || null;
  // A wrapper built under the table's former name (registry formerWrapperName) is renamed
  // and reused in its place, so a build on an existing page does not add a second table.
  if (!wrapper && formerName) {
    wrapper = (parent.children || []).find(c => c.type === 'FRAME' && c.name === formerName) || null;
    if (wrapper) wrapper.name = wrapperName;
  }
  if (!wrapper) {
    wrapper = figma.createFrame();
    wrapper.name = wrapperName;
    wrapper.layoutMode = 'VERTICAL';
    wrapper.itemSpacing = 16;
    wrapper.paddingLeft = 24; wrapper.paddingRight = 24;
    wrapper.paddingTop = 24; wrapper.paddingBottom = 24;
    wrapper.layoutSizingHorizontal = 'HUG';
    wrapper.layoutSizingVertical = 'HUG';
    parent.appendChild(wrapper);
  }
  applyWrapperBg(wrapper, varMap);
  return { wrapper, created: true };
}

function ensureTableFrame(wrapper, tableFrameName, tierWidth) {
  let frame = findFrameByName(wrapper, tableFrameName);
  if (!frame) {
    frame = findFrameByName(wrapper, 'Token Table Left') || findFrameByName(wrapper, 'Token Table');
    if (frame) frame.name = tableFrameName;
  }
  if (!frame) {
    frame = figma.createFrame();
    frame.name = tableFrameName;
    frame.layoutMode = 'VERTICAL';
    frame.layoutSizingHorizontal = 'FIXED';
    frame.layoutSizingVertical = 'HUG';
    frame.fills = [];
    frame.resize(tierWidth, 1);
    wrapper.appendChild(frame);
  } else {
    if (Math.abs(frame.width - tierWidth) > 0.5) frame.resize(tierWidth, frame.height);
    if (frame.layoutSizingHorizontal !== 'FIXED') frame.layoutSizingHorizontal = 'FIXED';
    if (frame.layoutSizingVertical !== 'HUG') frame.layoutSizingVertical = 'HUG';
  }
  return frame;
}

// Family text → set heading parts: intro, recommended ("Use:", or "Do:" in older
// texts) and notRecommended ("Avoid:"). Split by fdSplit (_shared/family-docs.plugin.js).
function parseFamilyDoc(text) {
  const parts = fdSplit(text);
  return { intro: parts.intro, recommended: parts.use, notRecommended: parts.avoid };
}

function deriveReadableName(wrapperName) {
  const path = wrapperName.replace(/^Token Set: /, '');
  const segs = path.split('.');
  const tail = segs.slice(3);
  if (tail.length === 0) return 'Primitive Color';
  return tail.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
}

function ensureSetHeading(wrapper, components, tierWidth, info) {
  const expectedName = components.setHeading ? components.setHeading.name : null;
  // Look for an existing instance by current expected name OR the legacy name to
  // catch instances created before any rename. Anything else is a stray duplicate.
  const matches = wrapper.children.filter(c =>
    c.type === 'INSTANCE' && (c.name === expectedName || c.name === '_Set Heading')
  );
  let heading = matches[0] || null;
  // Drop any extra duplicates beyond the first (created by prior runs after a rename).
  for (let i = 1; i < matches.length; i++) { try { matches[i].remove(); } catch {} }
  if (!heading && components.setHeading) {
    heading = components.setHeading.createInstance();
    wrapper.insertChild(0, heading);
  }
  if (!heading) return null;
  if (Math.abs(heading.width - tierWidth) > 0.5) heading.resize(tierWidth, heading.height);
  if (heading.layoutSizingHorizontal !== 'FIXED') heading.layoutSizingHorizontal = 'FIXED';

  function findText(node, name) {
    if (node.type === 'TEXT' && node.name === name) return node;
    if (node.children) for (const c of node.children) { const t = findText(c, name); if (t) return t; }
    return null;
  }
  const setIf = (n, v, force) => {
    const t = findText(heading, n);
    if (t && v != null && (v !== '' || force)) try { t.characters = String(v); } catch {}
  };
  setIf('__readableName', info.readableName);
  setIf('__token_path', info.tokenPath);
  setIf('__page_intro', info.intro || info.description, info.emptyIntro);
  // empty parts are written too (a family text without "Use:" or "Avoid:"), so the text of an
  // earlier build or of the main component does not stay
  setIf('__recommended', info.recommended, true);
  setIf('__not_recommended', info.notRecommended, true);
  if (info.tokenCount != null) setIf('__tokenCount', info.tokenCount + ' tokens');
  return heading;
}

// The set headings of one tier stand side by side. They get the same height, so the
// tables of the tier start at the same y: a family text with one more line makes its
// heading taller than the others. A rebuild reuses the headings, so the old minimum
// is cleared first.
function alignSetHeadings(containers, components) {
  const headingName = components.setHeading ? components.setHeading.name : null;
  for (const container of Object.values(containers || {})) {
    if (!container || container.type === 'PAGE' || !container.children) continue;
    const heads = [];
    for (const wrapper of container.children) {
      if (wrapper.type !== 'FRAME' || !wrapper.children) continue;
      const h = wrapper.children.find(c => c.type === 'INSTANCE' && (c.name === headingName || c.name === '_Set Heading'));
      if (h) heads.push(h);
    }
    for (const h of heads) { try { h.minHeight = null; } catch {} }
    if (heads.length < 2) continue;
    const max = Math.max(...heads.map(h => h.height));
    for (const h of heads) { if (h.height < max) { try { h.minHeight = max; } catch {} } }
  }
}

// ─── Cell helpers ──────────────────────────────────────────────────────────
function findChild(node, name) { return (node && node.children) ? node.children.find(c => c.name === name) || null : null; }
function findFirstText(node) {
  if (!node) return null;
  if (node.type === 'TEXT') return node;
  if (node.children) for (const c of node.children) { const t = findFirstText(c); if (t) return t; }
  return null;
}
function findAllByType(node, type) {
  const out = [];
  function w(n) { if (!n) return; if (n.type === type) out.push(n); if (n.children) for (const c of n.children) w(c); }
  w(node);
  return out;
}
const _pendingTextWrites = [];
function setText(textNode, value) {
  if (!textNode || textNode.type !== 'TEXT') return false;
  const p = (async () => {
    try {
      if (textNode.fontName && textNode.fontName !== figma.mixed) {
        await figma.loadFontAsync(textNode.fontName);
      }
      textNode.characters = String(value == null ? '' : value);
      return true;
    } catch { return false; }
  })();
  _pendingTextWrites.push(p);
  return p;
}
async function flushTextWrites() {
  if (_pendingTextWrites.length === 0) return;
  await Promise.all(_pendingTextWrites);
  _pendingTextWrites.length = 0;
}

async function bindSwatchToVariable(rect, variable) {
  if (!rect || rect.type !== 'RECTANGLE' || !variable) return false;
  try {
    const currentPaint = (rect.fills && rect.fills[0]) || figma.util.solidPaint('#808080');
    const bound = figma.variables.setBoundVariableForPaint(currentPaint, 'color', variable);
    rect.fills = [bound];
    return true;
  } catch { return false; }
}

function setSolidFill(rect, hex) {
  if (!rect || rect.type !== 'RECTANGLE') return false;
  try {
    const paint = figma.util.solidPaint(hex || '#808080');
    rect.fills = [paint];
    return true;
  } catch { return false; }
}

function applyModeOverrides(swatchInst, modeMap, collectionsByAlias) {
  if (!swatchInst || swatchInst.type !== 'INSTANCE' || !modeMap) return;
  for (const [alias, modeName] of Object.entries(modeMap)) {
    const col = collectionsByAlias[alias];
    if (!col) continue;
    const modeId = col.modes[modeName];
    if (!modeId) continue;
    try { swatchInst.setExplicitVariableModeForCollection(col.node, modeId); } catch {}
  }
}

function alphaVariantFor(tokenName) {
  if (!tokenName) return 'None';
  if (tokenName.includes('white_alpha')) return 'Dark';
  if (tokenName.includes('_alpha')) return 'Light';
  return 'None';
}

function setAlphaVariant(swatchInst, tokenName) {
  if (!swatchInst || swatchInst.type !== 'INSTANCE') return;
  try { swatchInst.setProperties({ Alpha: alphaVariantFor(tokenName) }); } catch {}
  // Figma preserves per-instance fill overrides across variant swaps. A swatch that
  // once had its own container painted solid keeps masking the checkerboard/alpha
  // backdrop even after switching variants — reset it to the new variant's default.
  try {
    const main = swatchInst.mainComponent;
    if (main && Array.isArray(main.fills)) swatchInst.fills = main.fills;
  } catch {}
}

function getRoleSegment(tokenName) {
  const parts = tokenName.split(/[./]/);
  const ROLE_PARTS = ['bg','fg','border','shadow','focus_ring','no_color','bg_disabled','fg_disabled'];
  return parts.find(p => ROLE_PARTS.includes(p)) || '';
}

function deriveGroups(tokens, prefixSegmentCount) {
  const groups = new Map();
  for (const t of tokens) {
    const segs = t.dotPath.split('.');
    const groupKey = segs[prefixSegmentCount] || '_';
    if (!groups.has(groupKey)) groups.set(groupKey, []);
    groups.get(groupKey).push(t);
  }
  return groups;
}

// ─── Hex resolution ─────────────────────────────────────────────────────────
function rgbaToHex(c) {
  const r = Math.round((c.r || 0) * 255);
  const g = Math.round((c.g || 0) * 255);
  const b = Math.round((c.b || 0) * 255);
  const hex = '#' + [r, g, b].map(n => n.toString(16).padStart(2, '0')).join('');
  if (c.a !== undefined && c.a < 1) {
    const a = Math.round(c.a * 255).toString(16).padStart(2, '0');
    return hex + a;
  }
  return hex;
}

async function resolveValueForVariable(variable, modeId, varMap) {
  if (!variable) return null;
  let val = variable.valuesByMode[modeId];
  if (val === undefined) {
    const collection = await getCollectionByIdCached(variable.variableCollectionId);
    if (collection && collection.defaultModeId) val = variable.valuesByMode[collection.defaultModeId];
  }
  while (val && val.type === 'VARIABLE_ALIAS') {
    const next = await getVariableByIdCached(val.id, varMap);
    if (!next) return null;
    val = next.valuesByMode[modeId];
    if (val === undefined) {
      const collection = await getCollectionByIdCached(next.variableCollectionId);
      if (collection && collection.defaultModeId) val = next.valuesByMode[collection.defaultModeId];
    }
  }
  return val;
}

async function resolveHexForVariable(variable, collectionAlias, modeName, collectionsByAlias, varMap) {
  if (!variable) return '';
  const col = collectionsByAlias[collectionAlias];
  if (!col) return '';
  const modeId = col.modes[modeName];
  if (!modeId) return '';
  const v = await resolveValueForVariable(variable, modeId, varMap);
  if (v && typeof v === 'object' && 'r' in v) return rgbaToHex(v);
  return '';
}

async function resolveHexFor4Mode(variable, lightMode, emphasisMode, collectionsByAlias, varMap) {
  if (!variable) return '';
  const lightCol = collectionsByAlias['s1-lightness'];
  const emphCol  = collectionsByAlias['s2-emphasis'];
  if (!lightCol || !emphCol) return '';
  let cur = variable;
  let modeId;
  for (let depth = 0; depth < 10; depth++) {
    const colId = cur.variableCollectionId;
    if (colId === lightCol.id) modeId = lightCol.modes[lightMode];
    else if (colId === emphCol.id) modeId = emphCol.modes[emphasisMode];
    else {
      const col = await getCollectionByIdCached(colId);
      modeId = col ? col.defaultModeId : null;
    }
    let val = cur.valuesByMode[modeId];
    if (val === undefined) val = cur.valuesByMode[Object.keys(cur.valuesByMode)[0]];
    if (val && val.type === 'VARIABLE_ALIAS') {
      const next = await getVariableByIdCached(val.id, varMap);
      if (!next) return '';
      cur = next;
      continue;
    }
    if (val && typeof val === 'object' && 'r' in val) return rgbaToHex(val);
    return '';
  }
  return '';
}

// Cross-file alias resolver — varMap.byId only has local vars; SHA-prefixed
// ids need async getVariableByIdAsync fallback. Two caches:
//   aliasNameCache  — id → name (used by reference text builders)
//   aliasVarCache   — id → Variable object (used by hex resolvers)
//   collCache       — id → Collection (avoids re-fetching collections per alias hop)
const aliasNameCache = new Map();
const aliasVarCache  = new Map();
const collCache      = new Map();

async function getVariableByIdCached(id, varMap) {
  if (aliasVarCache.has(id)) return aliasVarCache.get(id);
  let v = (varMap && varMap.byId && varMap.byId[id]) || null;
  if (!v) {
    try { v = await figma.variables.getVariableByIdAsync(id); } catch { v = null; }
  }
  aliasVarCache.set(id, v);
  return v;
}

async function getCollectionByIdCached(id) {
  if (collCache.has(id)) return collCache.get(id);
  let c = null;
  try { c = await figma.variables.getVariableCollectionByIdAsync(id); } catch { c = null; }
  collCache.set(id, c);
  return c;
}

async function aliasIdToName(id, varMap) {
  if (aliasNameCache.has(id)) return aliasNameCache.get(id);
  const v = await getVariableByIdCached(id, varMap);
  const name = v ? v.name : '';
  aliasNameCache.set(id, name);
  return name;
}

async function refTokenForVariable(variable, collectionAlias, modeName, collectionsByAlias, varMap, dotPath) {
  if (!variable) return '';
  const col = collectionsByAlias[collectionAlias];
  if (!col) return '';
  let modeId;
  if (variable.variableCollectionId === col.id) {
    modeId = col.modes[modeName];
  } else {
    const ownCol = await getCollectionByIdCached(variable.variableCollectionId);
    modeId = ownCol ? ownCol.defaultModeId : null;
  }
  if (!modeId) return '';
  const val = variable.valuesByMode[modeId];
  if (val && val.type === 'VARIABLE_ALIAS') {
    const name = await aliasIdToName(val.id, varMap);
    if (name) return '{' + name.replace(/\\//g, '.') + '}';
  }
  // Reference + modify: Token Studio bakes this into a literal color, so
  // there's no alias to walk here. Fall back to the JSON source's modify
  // record (see PAYLOAD.s1ModifyMap, loaded Node-side).
  if (dotPath && typeof PAYLOAD !== 'undefined' && PAYLOAD.s1ModifyMap) {
    const entry = PAYLOAD.s1ModifyMap[modeName] && PAYLOAD.s1ModifyMap[modeName][dotPath];
    if (entry) return entry.ref + ' · alpha ' + entry.alpha;
  }
  return '';
}

async function refTokenFor4Mode(variable, emphasisMode, collectionsByAlias, varMap) {
  if (!variable) return '';
  const emphCol = collectionsByAlias['s2-emphasis'];
  if (!emphCol) return '';
  const colId = variable.variableCollectionId;
  let modeId;
  if (colId === emphCol.id) {
    modeId = emphCol.modes[emphasisMode];
  } else {
    const col = await getCollectionByIdCached(colId);
    modeId = col ? col.defaultModeId : null;
  }
  if (!modeId) return '';
  const val = variable.valuesByMode[modeId];
  if (val && val.type === 'VARIABLE_ALIAS') {
    const name = await aliasIdToName(val.id, varMap);
    if (name) return '{' + name.replace(/\\//g, '.') + '}';
  }
  return '';
}

// ─── Row builders ──────────────────────────────────────────────────────────
function populateReferences(row, lightRef, darkRef) {
  const refCell = findChild(row, 'Cell: Reference');
  if (!refCell) return;
  const lightLine = findChild(refCell, 'refLine-light');
  const darkLine = findChild(refCell, 'refLine-dark');
  function setLine(line, refText) {
    if (!line) return;
    const t = line.children?.find(c => c.name === 'tokenReference' && c.type === 'TEXT');
    if (t) setText(t, refText || '');
  }
  setLine(lightLine, lightRef || '');
  setLine(darkLine,  darkRef  || '');
}

async function build2ModeRow(table, token, components, varMap, collectionsByAlias) {
  const rowSet = components.rowSet['2-mode'];
  if (!rowSet) return { error: 'no 2-mode row set' };
  const variant = rowSet.children.find(c => c.name === 'Role=' + (table.showRoleColumn ? 'true' : 'false'))
    || rowSet.defaultVariant;
  const row = variant.createInstance();
  return { row, populate: async () => {
    row.layoutSizingHorizontal = 'FILL';
    const nameCell = findChild(row, 'Cell: Name');
    if (nameCell) setText(findFirstText(nameCell), token.dotPath);
    if (table.showRoleColumn) {
      const roleCell = findChild(row, 'Cell: Role');
      if (roleCell) setText(findFirstText(roleCell), getRoleSegment(token.dotPath));
    }
    const descCell = findChild(row, 'Cell: $description') || findChild(row, 'Cell: Description');
    if (descCell) setText(findFirstText(descCell), token.description || '');
    populateReferences(row, token.referenceLight, token.referenceDark);

    for (const mode of ['light','dark']) {
      const cellName = mode === 'light' ? 'Cell: Light' : 'Cell: Dark';
      const cell = findChild(row, cellName);
      if (!cell) continue;
      const swInst = cell.children.find(c => c.type === 'INSTANCE') || null;
      const swRect = swInst ? findChild(swInst, 'swatch') : null;
      const hexNode = findChild(cell, 'hex' + (mode === 'light' ? 'Light' : 'Dark'))
        || findAllByType(cell, 'TEXT').find(t => /hex/i.test(t.name));

      if (token.kind === 'figma-var') {
        const v = varMap.byName[token.varName];
        if (v) await bindSwatchToVariable(swRect, v);
        applyModeOverrides(swInst, { [table.modeCollection]: mode }, collectionsByAlias);
        if (hexNode) {
          const hex = await resolveHexForVariable(v, table.modeCollection, mode, collectionsByAlias, varMap);
          setText(hexNode, hex || '');
        }
      } else {
        // primitive — use Figma var if available; fall back to plain hex
        const v = token.varName ? varMap.byName[token.varName] : null;
        if (v) {
          await bindSwatchToVariable(swRect, v);
        } else {
          setSolidFill(swRect, token.value);
        }
        if (hexNode) setText(hexNode, token.value || '');
      }
      const refForMode = mode === 'light' ? token.referenceLight : token.referenceDark;
      setAlphaVariant(swInst, refForMode || token.dotPath);
    }
  } };
}

async function build4ModeRows(table, token, components, varMap, collectionsByAlias) {
  const rowSet  = components.rowSet['4-mode'];
  const lowSet  = components.rowSet.rowLow;
  if (!rowSet) return { error: 'no 4-mode row set' };
  const variantName = 'Role=' + (table.showRoleColumn ? 'true' : 'false');
  const highVariant = rowSet.children.find(c => c.name === variantName) || rowSet.defaultVariant;
  const lowVariant  = lowSet ? (lowSet.children.find(c => c.name === variantName) || lowSet.defaultVariant) : null;

  const high = highVariant.createInstance();
  const low  = lowVariant ? lowVariant.createInstance() : null;
  return { rows: [high, low].filter(Boolean), populate: async () => {
    for (const [row, emphasis] of [[high,'high'], [low,'low']]) {
      if (!row) continue;
      row.layoutSizingHorizontal = 'FILL';
      const nameCell = findChild(row, 'Cell: Name');
      if (nameCell) setText(findFirstText(nameCell), token.dotPath);
      if (table.showRoleColumn) {
        const roleCell = findChild(row, 'Cell: Role');
        if (roleCell) setText(findFirstText(roleCell), getRoleSegment(token.dotPath));
      }
      const emCell = findChild(row, 'Cell: Emphasis');
      if (emCell) setText(findFirstText(emCell), emphasis);
      const descCell = findChild(row, 'Cell: $description') || findChild(row, 'Cell: Description');
      if (descCell) setText(findFirstText(descCell), token.description || '');
      const refForRow = emphasis === 'high' ? token.referenceHigh : token.referenceLow;
      populateReferences(row, refForRow, refForRow);

      for (const lightMode of ['light','dark']) {
        const cellName = 'Cell: ' + (lightMode === 'light' ? 'Light' : 'Dark') + '/' + (emphasis === 'high' ? 'High' : 'Low');
        const cell = findChild(row, cellName);
        if (!cell) continue;
        const swInst = cell.children.find(c => c.type === 'INSTANCE');
        const swRect = swInst ? findChild(swInst, 'swatch') : null;
        if (token.kind === 'figma-var') {
          const v = varMap.byName[token.varName];
          if (v) await bindSwatchToVariable(swRect, v);
          applyModeOverrides(swInst, {
            's1-lightness': lightMode,
            's2-emphasis':  emphasis
          }, collectionsByAlias);
        } else {
          setSolidFill(swRect, token.value);
        }
        setAlphaVariant(swInst, refForRow || token.dotPath);
        const hexNode = findAllByType(cell, 'TEXT').find(t => /hex/i.test(t.name));
        if (hexNode && token.kind === 'figma-var') {
          const v = varMap.byName[token.varName];
          const hex = await resolveHexFor4Mode(v, lightMode, emphasis, collectionsByAlias, varMap);
          if (hex) setText(hexNode, hex);
        } else if (hexNode) {
          setText(hexNode, token.value);
        }
      }
    }
  } };
}

async function buildPrimitiveRow(table, token, components, varMap) {
  const comp = components.rowSet.primitive;
  if (!comp) return { error: 'no primitive row component' };
  const row = comp.createInstance();
  return { row, populate: async () => {
    row.layoutSizingHorizontal = 'FILL';
    const nameCell = findChild(row, 'Cell: Name') || findChild(row, 'Cell: Token Name');
    if (nameCell) setText(findFirstText(nameCell), token.dotPath);
    const cell = findChild(row, 'Cell: Swatch');
    let swInst = null, swRect = null, hexNode = null;
    if (cell) {
      const wrapper = findChild(cell, 'Swatch Wrapper');
      swInst = wrapper ? (wrapper.children.find(c => c.type === 'INSTANCE') || null) : (cell.children.find(c => c.type === 'INSTANCE') || null);
      swRect = swInst ? findChild(swInst, 'swatch') : findAllByType(cell, 'RECTANGLE')[0];
      hexNode = findAllByType(cell, 'TEXT').find(t => /hex/i.test(t.name)) || findAllByType(cell, 'TEXT').pop();
    }
    // Match v1: primitives are solid-filled (not bound). Var-binding could be
    // a future optimization to track palette changes, but parity with v1 wins
    // for the A/B test.
    setSolidFill(swRect, token.value);
    setAlphaVariant(swInst, token.dotPath);
    if (hexNode) setText(hexNode, token.value || '');
    const descCell = findChild(row, 'Cell: $description') || findChild(row, 'Cell: Description');
    if (descCell) setText(findFirstText(descCell), token.description || '');
  } };
}

// ─── Build a single table ──────────────────────────────────────────────────
async function buildTable(spec, ctx, onlyDotPath) {
  const t0 = Date.now();
  const out = { id: spec.id, ok: false, info: {}, issues: [] };

  const page = await ensurePage(resolvedPageName());
  const tierWidth = registry.tableWidths[spec.tier] || 1500;
  const tablesContainer = ctx.structure.tablesContainers[spec.tier] || page;
  const { wrapper } = ensureWrapper(tablesContainer, spec.wrapperName, spec.tier, ctx.varMap, spec.formerWrapperName);
  const tableFrame = ensureTableFrame(wrapper, spec.tableFrameName, tierWidth);

  // Drop any "Token Table Right" siblings (legacy left/right split)
  const oldRight = wrapper.children.find(c => c.type === 'FRAME' && /Token Table Right|Token Table: .* right/i.test(c.name));
  if (oldRight) { oldRight.remove(); out.info.removedRight = true; }

  // Gather tokens
  const tokens = [];
  const isPrimitiveTable = spec.source === 'primitive-json' || spec.tier === 'primitive';

  if (isPrimitiveTable) {
    // v2: primitives sourced from Figma vars in the static collection,
    // filtered by family path. Family list comes from registry.
    const fams = spec.primitiveFamilies || [];
    for (const fam of fams) {
      const prefix = 'ob/p/color/' + fam + '/';
      for (const v of ctx.varMap.list) {
        if (!v.name.startsWith(prefix)) continue;
        // Each primitive family lives flat under its name (e.g. ob/p/color/red/50)
        const dotPath = v.name.replace(/\\//g, '.');
        // Resolve hex via default mode of the variable's own collection (static is single-mode)
        const ownCol = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
        const modeId = ownCol ? ownCol.defaultModeId : Object.keys(v.valuesByMode)[0];
        const val = v.valuesByMode[modeId];
        const hex = (val && typeof val === 'object' && 'r' in val) ? rgbaToHex(val) : '';
        tokens.push({
          kind: 'primitive',
          dotPath,
          varName: v.name,
          value: hex,
          description: v.description || '',
          variable: v
        });
      }
    }
  } else if (spec.source === 'figma-vars') {
    const filterRe = new RegExp(spec.matches);
    for (const v of ctx.varMap.list) {
      // Compiled-tier (S3) variables may be stored in Figma with the
      // "ob/s/color/" prefix trimmed for panel usability (run-cosmetics.js,
      // variables step), or in the older form with only "ob/s/" trimmed.
      // spec.matches is written against the real name, and the doc must show
      // the real JSON token path, so reconstruct the full name first.
      const fullName = v.name.startsWith('ob/') ? v.name
        : v.name.startsWith('color/') ? 'ob/s/' + v.name
        : 'ob/s/color/' + v.name;
      if (!filterRe.test(fullName)) continue;
      const dotPath = fullName.replace(/\\//g, '.');
      tokens.push({
        kind: 'figma-var',
        varName: v.name,
        dotPath,
        description: v.description || '',
        variable: v
      });
    }
    if (spec.rowComponent === '2-mode') {
      await Promise.all(tokens.map(async t => {
        const [light, dark] = await Promise.all([
          refTokenForVariable(t.variable, spec.modeCollection, 'light', ctx.collections.aliases, ctx.varMap, t.dotPath),
          refTokenForVariable(t.variable, spec.modeCollection, 'dark',  ctx.collections.aliases, ctx.varMap, t.dotPath)
        ]);
        t.referenceLight = light;
        t.referenceDark  = dark;
      }));
    } else if (spec.rowComponent === '4-mode') {
      await Promise.all(tokens.map(async t => {
        const [high, low] = await Promise.all([
          refTokenFor4Mode(t.variable, 'high', ctx.collections.aliases, ctx.varMap),
          refTokenFor4Mode(t.variable, 'low',  ctx.collections.aliases, ctx.varMap)
        ]);
        t.referenceHigh = high;
        t.referenceLow  = low;
      }));
    }
  }
  out.info.tokenCount = tokens.length;

  // Single-row refresh (--token / --variable): rebuild just that token's rows in place and
  // return. Group headers, separators, the heading and every other row stay untouched.
  if (onlyDotPath) {
    const tok = tokens.find(t => t.dotPath === onlyDotPath);
    if (!tok) { out.ok = true; out.info.rowNotInTable = true; return out; }
    const nameOf = (n) => {
      const c = findChild(n, 'Cell: Name') || findChild(n, 'Cell: Token Name');
      const t = c ? findFirstText(c) : null;
      return t ? String(t.characters || '').trim() : '';
    };
    const oldRows = tableFrame.children.filter(c => c.type === 'INSTANCE' && nameOf(c) === onlyDotPath);
    if (!oldRows.length) {
      out.issues.push('row for ' + onlyDotPath + ' is not on the page yet; rebuild the table with --table ' + spec.id);
      return out;
    }
    const idx = tableFrame.children.indexOf(oldRows[0]);
    let fresh = [];
    try {
      if (spec.rowComponent === '2-mode') {
        const r = await build2ModeRow(spec, tok, ctx.components, ctx.varMap, ctx.collections.aliases);
        if (r.error) throw new Error(r.error);
        tableFrame.appendChild(r.row); await r.populate(); fresh = [r.row];
      } else if (spec.rowComponent === '4-mode') {
        const r = await build4ModeRows(spec, tok, ctx.components, ctx.varMap, ctx.collections.aliases);
        if (r.error) throw new Error(r.error);
        for (const row of r.rows) tableFrame.appendChild(row);
        await r.populate(); fresh = r.rows;
      } else if (spec.rowComponent === 'primitive') {
        const r = await buildPrimitiveRow(spec, tok, ctx.components, ctx.varMap);
        if (r.error) throw new Error(r.error);
        tableFrame.appendChild(r.row); await r.populate(); fresh = [r.row];
      }
    } catch (e) { out.issues.push('row error for ' + onlyDotPath + ': ' + e.message); for (const f of fresh) { try { f.remove(); } catch {} } return out; }
    await flushTextWrites();
    for (let i = 0; i < fresh.length; i++) { try { tableFrame.insertChild(idx + i, fresh[i]); } catch (e) { out.issues.push('reorder: ' + e.message); } }
    for (const o of oldRows) { try { o.remove(); } catch {} }
    out.info.rowReplaced = onlyDotPath;
    out.info.rowsRebuilt = fresh.length;
    const v = validateTableFrame(tableFrame, tierWidth);
    out.validation = v;
    out.ok = out.issues.length === 0 && v.errors.length === 0;
    return out;
  }

  // Heading: the family text of the set (wrapperName without "Token Set: "), split into
  // intro, recommended and not recommended. main() checked that it exists before any write.
  const wrapperPath = spec.wrapperName.replace(/^Token Set: /, '');
  const fullDesc = descAt(wrapperPath, ctx.varMap);
  // A set that is also its tier root (ob.p.color) does not repeat the family text:
  // the tier bar above the set already shows it, so the heading parts stay empty.
  const tierRoot = Object.values(TIER_BAR).some(m => m.docPath === wrapperPath);
  const parsedDoc = tierRoot ? { intro: '', recommended: '', notRecommended: '' } : parseFamilyDoc(fullDesc);
  ensureSetHeading(wrapper, ctx.components, tierWidth, {
    description: tierRoot ? '' : fullDesc,
    emptyIntro: tierRoot,
    intro: parsedDoc.intro,
    recommended: parsedDoc.recommended,
    notRecommended: parsedDoc.notRecommended,
    readableName: deriveReadableName(spec.wrapperName),
    tokenPath: wrapperPath,
    tokenCount: tokens.length
  });

  // Group tokens by the segment after the prefix. dotPath always normalizes to
  // the full "ob.<tier>.color.<family>...." form (see the dotPath branch above
  // this function, ~line 1033) regardless of whether the live Figma variable
  // name itself carries that prefix or was trimmed — so the group segment's
  // index in dotPath is exactly spec.matches's own segment count, for every
  // tier, as long as matches is written against the real (untrimmed) variable
  // name. No per-tier offset needed.
  //
  // CAUTION: this used to carry a "+2 for s3" fudge factor, because the S3
  // registry entries' matches were written against an old, already-trimmed
  // form of the variable name (e.g. "^color/neutral/", 2 segments) while S1's
  // were always written against the untrimmed form. Once the S3 matches
  // values were corrected to the real untrimmed names (e.g.
  // "^ob/s/color/neutral/", 4 segments — see ../FIGMA-WORKFLOW.md and the
  // token-only variable-origin rule this fixed for), the old fudge factor
  // started double-counting the "ob/s/" it now already included, and every
  // S3 table's group header showed the wrong title (e.g. "Contrast Low"
  // instead of "Pink" on the free/pink group) — caught 2026-09-22, right
  // after that matches fix.
  const prefixSegments = spec.matches
    ? spec.matches.replace(/^\\^/, '').split('/').length - 1
    : 3;
  const groups = deriveGroups(tokens, prefixSegments);

  // Wipe existing children of the table frame
  for (const c of [...tableFrame.children]) c.remove();

  // Header
  const headerComp = ctx.components.headerSet[spec.rowComponent];
  if (headerComp) {
    let headerInst;
    if (headerComp.type === 'COMPONENT_SET') {
      const v = headerComp.children.find(c => c.name === 'Role=' + (spec.showRoleColumn ? 'true' : 'false')) || headerComp.defaultVariant;
      headerInst = v.createInstance();
    } else {
      headerInst = headerComp.createInstance();
    }
    tableFrame.appendChild(headerInst);
    headerInst.layoutSizingHorizontal = 'FILL';
  }

  // Group iteration (preserve insertion order)
  let bindCount = 0, bindFail = 0;
  for (const [groupKey, groupTokens] of groups) {
    if (ctx.components.groupHeaderSet) {
      const ghComp = ctx.components.groupHeaderSet;
      const ghInst = (ghComp.type === 'COMPONENT_SET' ? ghComp.defaultVariant : ghComp).createInstance();
      tableFrame.appendChild(ghInst);
      ghInst.layoutSizingHorizontal = 'FILL';
      function findNamedText(node, name) {
        if (node.type === 'TEXT' && node.name === name) return node;
        if (node.children) for (const c of node.children) { const t = findNamedText(c, name); if (t) return t; }
        return null;
      }
      const txts = findAllByType(ghInst, 'TEXT');
      const titleNode = findNamedText(ghInst, 'groupTitle') || txts[0];
      const descNode  = findNamedText(ghInst, 'groupDescription') || txts[1];
      if (titleNode) setText(titleNode, prettifyGroup(groupKey));
      const groupDescPath = (groupTokens[0].dotPath.split('.').slice(0, prefixSegments + 1).join('.'));
      const groupDesc = descAt(groupDescPath, ctx.varMap);
      if (descNode) setText(descNode, groupDesc);
    }

    for (let i = 0; i < groupTokens.length; i++) {
      const tok = groupTokens[i];
      try {
        if (spec.rowComponent === '2-mode') {
          const r = await build2ModeRow(spec, tok, ctx.components, ctx.varMap, ctx.collections.aliases);
          if (r.error) throw new Error(r.error);
          tableFrame.appendChild(r.row);
          await r.populate();
          if (tok.kind === 'figma-var') bindCount += 2;
        } else if (spec.rowComponent === '4-mode') {
          const r = await build4ModeRows(spec, tok, ctx.components, ctx.varMap, ctx.collections.aliases);
          if (r.error) throw new Error(r.error);
          for (const row of r.rows) tableFrame.appendChild(row);
          await r.populate();
          if (tok.kind === 'figma-var') bindCount += 4;
          if (ctx.components.separator && i < groupTokens.length - 1) {
            const sep = ctx.components.separator.createInstance();
            tableFrame.appendChild(sep);
            sep.layoutSizingHorizontal = 'FILL';
          }
        } else if (spec.rowComponent === 'primitive') {
          const r = await buildPrimitiveRow(spec, tok, ctx.components, ctx.varMap);
          if (r.error) throw new Error(r.error);
          tableFrame.appendChild(r.row);
          await r.populate();
        }
      } catch (e) {
        bindFail++;
        out.issues.push('row error for ' + tok.dotPath + ': ' + e.message);
      }
    }
  }
  out.info.bindCount = bindCount;
  out.info.bindFail = bindFail;
  out.info.elapsedMs = Date.now() - t0;

  const v = validateTableFrame(tableFrame, tierWidth);
  out.validation = v;
  if (v.repaired.length) out.info.repaired = v.repaired;
  out.ok = bindFail === 0 && v.errors.length === 0;
  return out;
}

function validateTableFrame(frame, tierWidth) {
  const errors = [], warnings = [], repaired = [];
  if (!frame) { errors.push('table frame missing'); return { errors, warnings, repaired }; }
  if (Math.abs(frame.width - tierWidth) > 0.5) {
    try { frame.resize(tierWidth, frame.height); repaired.push('width to ' + tierWidth); } catch (e) { errors.push('cannot resize: ' + e.message); }
  }
  if (frame.layoutSizingHorizontal !== 'FIXED') { try { frame.layoutSizingHorizontal = 'FIXED'; repaired.push('lsH=FIXED'); } catch {} }
  if (frame.layoutSizingVertical !== 'HUG') { try { frame.layoutSizingVertical = 'HUG'; repaired.push('lsV=HUG'); } catch {} }
  if (frame.height > 80000) errors.push('table height ' + frame.height + ' looks runaway');
  if (frame.children.length === 0) warnings.push('empty table frame');
  for (const c of frame.children) {
    if (c.layoutSizingHorizontal !== 'FILL') {
      try { c.layoutSizingHorizontal = 'FILL'; repaired.push('child lsH=FILL on ' + c.name); } catch {}
    }
  }
  return { errors, warnings, repaired };
}

// ── validation ─────────────────────────────────────────────────────────────
const DEFAULT_PLACEHOLDERS = ['Tier title', 'Group Title', 'Group description', 'Purpose: Description text', 'Guideline: Description text', '{token reference}'];

// Page header: instance of _building_blocks/shared/foundation_intro pinned at
// the top of the build page. Holds the foundation name, the page intro
// (registry.json pageIntro, filled by _shared/page-intro.plugin.js) and the
// provenance meta string ($build_generation_meta).
const _CV_OUTER_NAME              = 'Color Variables Output';
const _CV_FOUNDATION_NAME         = registry.foundationName || 'Colors';

// SemiBold __sectionTitle = "Name of Foundation" slot; ExtraLight one is the
// fixed 'Oblique Foundations' branding.
function _cvFindFoundationNameNode(inst) {
  if (!inst) return null;
  const titles = inst.findAll(n => n.type === 'TEXT' && n.name === '__sectionTitle');
  for (const t of titles) {
    const fn = t.fontName;
    if (fn && fn !== figma.mixed && /SemiBold/i.test(fn.style)) return t;
  }
  return titles.length ? titles[titles.length - 1] : null;
}

async function ensureCvHeaderAndOuter(page, container, metaText, components) {
  let outer = page.children.find(c => c.type === 'FRAME' && c.name === _CV_OUTER_NAME);
  if (!outer) {
    outer = figma.createFrame();
    outer.name = _CV_OUTER_NAME;
    page.appendChild(outer);
  }
  outer.layoutMode = 'VERTICAL';
  outer.itemSpacing = 24;
  outer.primaryAxisSizingMode = 'AUTO';
  outer.counterAxisSizingMode = 'AUTO';
  outer.primaryAxisAlignItems = 'MIN';
  outer.counterAxisAlignItems = 'MIN';
  outer.paddingLeft = outer.paddingRight = outer.paddingTop = outer.paddingBottom = 0;
  outer.fills = [];
  outer.opacity = 1;
  try { outer.x = 0; outer.y = 0; } catch {}

  if (container && container.parent !== outer) { try { outer.appendChild(container); } catch {} }

  // Drop legacy __build_header TEXT node from prior runs.
  for (const c of [...outer.children]) {
    if (c.type === 'TEXT' && c.name === '__build_header') { try { c.remove(); } catch {} }
  }

  // Header instance: find (or swap the old __foundation_bar) or create.
  if (!components || !components.foundationIntro) { pageIntroProblems.push('component ' + registry.componentNames.foundationIntro + ' not found'); return outer; }
  let bar;
  try { bar = await pageIntroEnsureInstance(outer, components.foundationIntro); }
  catch (e) { pageIntroProblems.push('header instance failed: ' + e.message); return outer; }
  try { outer.insertChild(0, bar); } catch {}
  try { bar.layoutSizingHorizontal = 'FILL'; } catch (e) { L('foundation_intro FILL failed: ' + e.message); }
  try { bar.layoutAlign = 'STRETCH'; } catch {}

  // SemiBold __sectionTitle ← foundation name; intro + two columns ←
  // registry.pageIntro; $build_generation_meta ← meta. ExtraLight
  // __sectionTitle (branding) stays at master default.
  const nameNode = _cvFindFoundationNameNode(bar);
  if (nameNode) await setText(nameNode, _CV_FOUNDATION_NAME);
  for (const p of await pageIntroFill(bar, registry.pageIntro)) pageIntroProblems.push(p);
  const metaNode = bar.findOne(n => n.type === 'TEXT' && n.name === '$build_generation_meta');
  if (metaNode) await setText(metaNode, metaText);
  return outer;
}

async function validatePage(targetPage, varMap, components) {
  const errors = [];
  const warnings = [];
  const stats = { totalRows: 0, byTable: {} };
  const sbName = components.sectionBar ? components.sectionBar.name : '_docs/shared/section_bar';
  const shName = components.setHeading ? components.setHeading.name : '_docs/color-variables/set_heading';

  // findAll so the container is located even when wrapped in the outer
  // 'Color Variables Output' frame (which hosts the build-info header).
  const containers = targetPage.findAll(c => c.type === 'FRAME' && c.name === 'Color Tokens');
  if (containers.length !== 1) {
    errors.push({ code: 'DUP', msg: 'expected 1 Color Tokens container, got ' + containers.length });
    return { errors, warnings, stats };
  }
  const container = containers[0];

  for (const section of container.children) {
    if (section.type !== 'FRAME' || !/^Section:/.test(section.name)) continue;
    // Section bar instances are renamed by the script to 'Section Bar: Tier P' etc.,
    // so we accept both the renamed pattern and the component-name fallback.
    const bars = section.findAll(n => n.type === 'INSTANCE' && (/^Section Bar:/.test(n.name) || n.name === sbName));
    if (bars.length !== 1) errors.push({ code: 'DUP', section: section.name, msg: 'expected 1 section bar, got ' + bars.length });
    if (bars[0]) {
      const sb = bars[0];
      for (const tn of ['__sectionTitle', '$description']) {
        const node = sb.findOne(n => n.type === 'TEXT' && n.name === tn);
        const txt = node ? String(node.characters || '').trim() : '';
        if (!txt) errors.push({ code: 'SECTBAR', section: section.name, msg: tn + ' empty' });
        else if (DEFAULT_PLACEHOLDERS.indexOf(txt) >= 0) errors.push({ code: 'SECTBAR', section: section.name, msg: tn + ' is default placeholder: "' + txt + '"' });
      }
    }
    for (const setFrame of section.findAll(n => n.type === 'FRAME' && /^Token Set:/.test(n.name))) {
      const heads = setFrame.children.filter(c => c.type === 'INSTANCE' && (c.name === shName || c.name === '_Set Heading'));
      if (heads.length !== 1) errors.push({ code: 'DUP', set: setFrame.name, msg: 'expected 1 set heading, got ' + heads.length });
    }
  }

  // Per-table row validation: token name + description match variable
  function findText(node, name) {
    if (!node) return null;
    if (node.type === 'TEXT' && node.name === name) return node;
    if (node.children) for (const c of node.children) { const f = findText(c, name); if (f) return f; }
    return null;
  }
  function firstText(node) {
    if (!node) return null;
    if (node.type === 'TEXT') return node;
    if (node.children) for (const c of node.children) { const f = firstText(c); if (f) return f; }
    return null;
  }
  function findCell(row, names) {
    for (const n of names) {
      const c = row.children && row.children.find(x => x.name === n);
      if (c) return c;
    }
    return null;
  }
  // Strict anchored match — must NOT match 'header_row_*' or similar.
  const rowMatch = /^(_Color Token Row \\/ (?:2-Mode|4-Mode|4-Mode-Low)|_Primitive Color Row|_docs\\/color-variables\\/row_(?:2mode|4mode|4mode_low|primitive))$/;
  const tableFrames = container.findAll(n => n.type === 'FRAME' && /^Token Table/.test(n.name));
  for (const table of tableFrames) {
    const wrapper = table.parent;
    const wrapperName = wrapper && wrapper.name && /^Token Set:/.test(wrapper.name) ? wrapper.name.replace(/^Token Set: /, '') : null;
    const rows = table.findAll(n => n.type === 'INSTANCE' && rowMatch.test(n.name));
    stats.byTable[wrapperName || table.id] = { rows: rows.length };
    stats.totalRows += rows.length;
    for (const row of rows) {
      const nameCell = findCell(row, ['Cell: Name', 'Cell: Token Name']);
      const descCell = findCell(row, ['Cell: $description', 'Cell: Description']);
      const nameNode = firstText(nameCell);
      const descNode = firstText(descCell);
      const nameText = nameNode ? String(nameNode.characters || '').trim() : '';
      const descText = descNode ? String(descNode.characters || '').trim() : '';
      // Continuation rows (e.g. 4-Mode-Low emphasis-low) intentionally leave the
      // name cell empty — they inherit from the row above. Skip them.
      if (!nameText) continue;
      // Look up variable by dotted token name. Compiled-tier (S3) rows display
      // the full ob.s.color path; the live Figma variable name may or may not
      // have that prefix trimmed, depending on whether run-cosmetics.js's
      // variables step has run. Try the untrimmed name first, then the
      // trimmed form, so this keeps working either way.
      const fullVarName = nameText.replace(/\\./g, '/');
      const trimmedVarName = nameText.startsWith('ob.s.') ? nameText.slice(5).replace(/\\./g, '/') : fullVarName;
      const bareVarName = nameText.startsWith('ob.s.color.') ? nameText.slice(11).replace(/\\./g, '/') : fullVarName;
      const v = (varMap.byName && (varMap.byName[fullVarName] || varMap.byName[bareVarName] || varMap.byName[trimmedVarName]))
        || varMap.list.find(x => x.name === fullVarName || x.name === bareVarName || x.name === trimmedVarName);
      if (!v) {
        warnings.push({ code: 'TOKEN', set: wrapperName, msg: 'token "' + nameText + '" not found in varMap' });
        continue;
      }
      const expectedDesc = v.description || '';
      if (descCell && descText !== expectedDesc) {
        errors.push({ code: 'DESC', set: wrapperName, token: nameText, msg: 'description text mismatch (page: "' + descText.slice(0, 50) + '" vs var: "' + expectedDesc.slice(0, 50) + '")' });
      }
    }
  }

  return { errors, warnings, stats };
}

// ─── Family texts the page shows ───────────────────────────────────────────
// A run writes the four tier bars (ensurePageStructure refreshes all of them) and the set
// heading of every table it builds (family = wrapperName without "Token Set: "); a row
// refresh leaves the set headings alone. Each of these family texts must be in Figma.
function familiesNeeded(tables, withSets) {
  const fams = Object.values(TIER_BAR).map(m => m.docPath);
  if (withSets) for (const t of tables) fams.push(t.wrapperName.replace(/^Token Set: /, ''));
  return [...new Set(fams)];
}
function familiesMissing(docMap, families) {
  return families.filter(f => !String((docMap && docMap[f]) || '').trim());
}
function familiesMissingMessage(missing) {
  return 'family text missing in Figma (variable <family>/' + FD_SUFFIX + '; export the token sets first): ' + missing.join(', ');
}

async function main() {
  const phases = {};
  let t = Date.now();
  await loadFonts();                           phases.loadFonts          = Date.now() - t; t = Date.now();
  const components  = await discoverComponents();   phases.discoverComponents = Date.now() - t; t = Date.now();
  const collections = await discoverCollections();  phases.discoverCollections= Date.now() - t; t = Date.now();
  const varMap      = await discoverVariables(collections); phases.discoverVariables = Date.now() - t; t = Date.now();
  const ctx = { components, collections, varMap };

  const req = [['rowSet 2-mode', components.rowSet['2-mode']], ['headerSet 2-mode', components.headerSet['2-mode']]];
  const missing = req.filter(([_, c]) => !c).map(([n]) => n);
  if (missing.length) return { error: 'missing components: ' + missing.join(', ') };

  // Family texts: a missing one stops the build here, before the first write (one error
  // lists all of them). --validate checks those of the whole page and reports them as an error.
  const tablesForRun = registry.tables.filter(t => !tableFilter || tableFilter.includes(t.id) || tableFilter.includes(t.tier));
  const familyGaps = validateOnly
    ? familiesMissing(varMap.docMap, familiesNeeded(registry.tables, true))
    : familiesMissing(varMap.docMap, familiesNeeded(tablesForRun, !rowFilter));

  // Validate-only mode skips the build entirely. Match the most-recent
  // timestamped page if no explicit override is given.
  if (validateOnly) {
    const want = resolvedPageName();
    let targetPage = figma.root.children.find(p => p.name === want);
    if (!targetPage && !pageOverride) {
      // Fallback: the canonical page, else the most-recent timestamped page that
      // starts with the base name (e.g. when validating a build from earlier
      // today / yesterday). Never a "_deprecated" page: it sorts last by name and
      // would otherwise be validated instead of the live page.
      targetPage = figma.root.children.find(p => p.type === 'PAGE' && p.name === registry.page) || null;
      if (!targetPage) {
        const candidates = figma.root.children.filter(p => p.type === 'PAGE' && !p.name.endsWith('_deprecated') && p.name.startsWith(registry.page + ' '));
        if (candidates.length) targetPage = candidates.sort((a, b) => a.name.localeCompare(b.name)).pop();
      }
    }
    if (!targetPage) return { error: 'target page not found: ' + want };
    const validate = await validatePage(targetPage, varMap, components);
    if (familyGaps.length) validate.errors.push({ code: 'FAMILY', msg: familiesMissingMessage(familyGaps) });
    return { validate, log, mode: 'validate' };
  }
  if (familyGaps.length) return { error: familiesMissingMessage(familyGaps) };

  const targetPage = await ensurePage(resolvedPageName());
  ctx.structure = await ensurePageStructure(targetPage, components, varMap);
  phases.ensureStructure = Date.now() - t; t = Date.now();

  let tablesToBuild = tablesForRun;
  if (rowFilter) {
    // Every row of these tables is built from a Figma variable, so a token name and a variable
    // name are the same thing here. Find the one table that can contain it.
    // An S3 variable can be stored in Figma under three names: the real one (ob/s/color/...), with
    // only "ob/s/" trimmed (color/...), or with "ob/s/color/" trimmed (run-cosmetics.js, variables
    // step). Take any of them, typed with dots or slashes, reduce it to the bare name and look for
    // all three forms. Then go on with the real name: the rows and the table match are keyed by it.
    const typed = rowFilter.dotPath.replace(/\\./g, '/');
    const core = typed.replace(/^ob\\/s\\//, '').replace(/^color\\//, '');
    const forms = [typed, core, 'color/' + core, 'ob/s/color/' + core];
    let found = null;
    for (const f of forms) { found = varMap.list.find(v => v.name === f); if (found) break; }
    if (!found) {
      return { error: 'no Figma variable named ' + typed + ' in this file' };
    }
    const asVar = found.name.startsWith('ob/') ? found.name
      : found.name.startsWith('color/') ? 'ob/s/' + found.name
      : 'ob/s/color/' + found.name;
    rowFilter.dotPath = asVar.replace(/\\//g, '.');
    const trimmed = asVar.replace(/^ob\\/s\\//, '');
    tablesToBuild = registry.tables.filter(t => {
      if (t.source === 'primitive-json' || t.spec === 'primitive' || t.rowComponent === 'primitive') {
        return (t.primitiveFamilies || []).some(f => asVar.startsWith('ob/p/color/' + f + '/'));
      }
      try { const re = new RegExp(t.matches); return re.test(asVar) || re.test(trimmed); } catch (e) { return false; }
    });
    if (!tablesToBuild.length) return { error: 'no color table can contain ' + rowFilter.dotPath };
  }
  for (const spec of tablesToBuild) {
    try {
      const res = await buildTable(spec, ctx, rowFilter ? rowFilter.dotPath : null);
      results.push(res);
    } catch (e) {
      results.push({ id: spec.id, ok: false, error: e.message, stack: e.stack });
    }
  }
  phases.buildAllTables = Date.now() - t;

  // Wait for any in-flight setText calls (which load fonts on demand) before validating.
  await flushTextWrites();
  if (!rowFilter) alignSetHeadings(ctx.structure.tablesContainers, ctx.components);

  const validate = await validatePage(targetPage, varMap, components);

  if (!pageOverride && validate && validate.errors && validate.errors.length === 0) {
    await deprecateOldScratchPages(registry.page, targetPage.id);
  }

  // Provenance header + outer VERTICAL wrap. Header records: date, script@SHA,
  // source Figma file, total token rows, error count, duration.
  const outputContainer = targetPage.findOne(c => c.type === 'FRAME' && c.name === 'Color Tokens');
  if (outputContainer) {
    const totalRows = (validate && validate.stats && typeof validate.stats.totalRows === 'number') ? validate.stats.totalRows : 0;
    const errCount  = (validate && validate.errors) ? validate.errors.length : 0;
    const durSec    = ((Date.now() - _startTime) / 1000).toFixed(1);
    const prov      = provenance || {};
    const scriptTag = prov.scriptName + (prov.gitSha ? '@' + prov.gitSha : '');
    const parts = [];
    if (prov.generatedAt) parts.push('Generated ' + prov.generatedAt);
    parts.push(scriptTag);
    parts.push('Source: ' + figma.root.name);
    parts.push(totalRows + ' rows');
    parts.push(errCount + ' error' + (errCount === 1 ? '' : 's'));
    parts.push(durSec + 's');
    const headerText = parts.join(' · ');
    const outer = await ensureCvHeaderAndOuter(targetPage, outputContainer, headerText, components);
    try { outer.x = 0; outer.y = 0; } catch {}
  }

  return {
    pageIntroProblems: pageIntroProblems,
    components: Object.fromEntries(Object.entries(components).map(([k, v]) => [k, v ? (Array.isArray(v) ? v.length : (v.id || '?')) : null])),
    collections: Object.keys(collections.aliases).filter(k => collections.aliases[k]),
    variableCount: varMap.list.length,
    docCount: Object.keys(varMap.docMap || {}).length,
    stringVarCount: varMap.stringCount || 0,
    legacyColorVarsSkipped: varMap.legacySkipped || 0,
    cacheStats: { aliasName: aliasNameCache.size, aliasVar: aliasVarCache.size, coll: collCache.size },
    phases,
    results,
    validate,
    log
  };
}

return await main();
`;

// ─── Node-side runner ───────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  let tableFilter = null;
  let pageOverride = null;
  let useCache = true;
  let validateOnly = false;
  let tokenArg = null, variableArg = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--table' || a === '-t') tableFilter = [args[++i]];
    else if (a === '--tier') tableFilter = [args[++i]];
    else if (a === '--page' || a === '-p') pageOverride = args[++i];
    else if (a === '--no-cache') useCache = false;
    else if (a === '--validate') validateOnly = true;
    // Row refresh. Both flags name a row, here always a Figma variable (every color table row is built
    // from one): --token ob.s.color.neutral.bg.contrast_highest.inversity_normal (as shown in the table)
    // or --variable ob/s/color/neutral/bg/contrast_highest/inversity_normal (slashes or dots accepted; the
    // trimmed forms color/neutral/... and neutral/... that run-cosmetics.js leaves in Figma work too).
    else if (a === '--token' || a === '--variable') {
      // A row flag without a value must not fall back to a full build.
      const val = args[i + 1];
      if (val === undefined || String(val).trim() === '' || String(val).startsWith('--')) { console.error('Missing value for ' + a + '. Usage: ' + a + ' <name>'); process.exit(2); }
      if (a === '--token') tokenArg = args[++i]; else variableArg = args[++i];
    }
  }
  if (tokenArg && variableArg) { console.error('Use either --token or --variable, not both.'); process.exit(2); }
  const normalizeTokenName = (x) => String(x).trim().replace(/^\{|\}$/g, '').replace(/\//g, '.');
  const rowFilter = (tokenArg || variableArg) ? { dotPath: normalizeTokenName(tokenArg || variableArg), mustBeVariable: !!variableArg } : null;

  console.log(`\n  Loading registry...`);
  const registry = JSON.parse(fs.readFileSync(REGISTRY, 'utf8'));
  const cache = useCache ? readCache() : null;
  const cachedComponentIds = (cache && cache.componentIds) || null;
  if (cachedComponentIds) console.log(`  Discovery cache: ${Object.keys(cachedComponentIds).length} component ids`);
  console.log(`  ${registry.tables.length} tables. (No JSON theme load — sourcing from Figma vars.)`);

  // Provenance for the page header — git SHA, ISO-ish timestamp, script
  // relative to repo root. Soft failures: header still renders without SHA
  // if not in a repo.
  let gitSha = null;
  try {
    gitSha = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {}
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const tzPart = new Intl.DateTimeFormat('en', { timeZoneName: 'short' }).formatToParts(now).find(p => p.type === 'timeZoneName');
  const generatedAt = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}${tzPart ? ' ' + tzPart.value : ''}`;
  const pageTs = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  // s1 lightness modify-map: a "reference + modify" token (e.g. cobalt.900 +
  // alpha 0.4) gets baked by Token Studio into a literal Figma color on push —
  // the modify metadata does not survive, so refTokenForVariable has no alias
  // to walk and the reference column renders blank. Narrow JSON-source
  // exception, read once here.
  const s1ModifyMap = { light: {}, dark: {} };
  try {
    const repoRoot = path.resolve(__dirname, '..', '..', '..');
    for (const mode of ['light', 'dark']) {
      const modeJsonPath = path.join(repoRoot, 'src', 'lib', 'themes', '03_semantic', 'color', 's1_lightness', `${mode}.json`);
      const tree = JSON.parse(fs.readFileSync(modeJsonPath, 'utf8'));
      const map = {};
      (function walk(node, segs) {
        if (!node || typeof node !== 'object') return;
        if (typeof node.$value === 'string') {
          const modify = node.$extensions && node.$extensions['studio.tokens'] && node.$extensions['studio.tokens'].modify;
          if (modify && modify.type === 'alpha') map[segs.join('.')] = { ref: node.$value, alpha: modify.value };
          return;
        }
        for (const k of Object.keys(node)) {
          if (k.startsWith('$') || k === '_docs') continue;
          walk(node[k], segs.concat(k));
        }
      })(tree, []);
      s1ModifyMap[mode] = map;
    }
  } catch {}

  if (rowFilter && !pageOverride) { pageOverride = registry.page; console.log(`  Row refresh edits the canonical page in place: ${pageOverride} (no timestamped scratch page)`); }
  if (rowFilter) console.log(`  Row refresh: ${rowFilter.dotPath}`);
  const payload = { registry, tableFilter, rowFilter, pageOverride, validateOnly, s1ModifyMap, provenance: { gitSha, generatedAt, pageTs, scriptName: 'build-color-variables.js' } };
  if (pageOverride) console.log(`  Page override: ${pageOverride}`);
  const script = `(async () => {
const PAYLOAD = ${JSON.stringify(payload)};
${PAGE_INTRO_CODE}
${FAMILY_DOCS_CODE}
${PLUGIN_CODE}
})()`;

  const sizeKB = (Buffer.byteLength(script) / 1024).toFixed(1);
  console.log(`  Sending ${sizeKB} KB to Figma...`);

  const t0 = Date.now();
  const { stdout, stderr } = runEval(script);
  const data = extractJson(stdout);
  const elapsed = Date.now() - t0;

  if (!data) {
    console.error(`  Build failed (${elapsed}ms).`);
    if (stderr.trim()) console.error('  stderr:', stderr.trim().slice(0, 1000));
    if (stdout.trim()) console.error('  stdout:', stdout.trim().slice(0, 1000));
    process.exit(1);
  }
  if (data.error) {
    console.error(`  ${data.error}`);
    process.exit(1);
  }

  console.log(`\n  ${data.mode === 'validate' ? 'Validate' : 'Build'} complete in ${(elapsed / 1000).toFixed(1)}s.\n`);
  if (data.mode !== 'validate') {
    console.log(`  Components found:    ${Object.values(data.components).filter(Boolean).length}/${Object.keys(data.components).length}`);
    console.log(`  Collections:         ${data.collections.join(', ')}`);
    console.log(`  Color vars:          ${data.variableCount}`);
  console.log(`  String vars:         ${data.stringVarCount}`);
  console.log(`  Family docs found:   ${data.docCount}`);
  if (data.phases) {
    const ph = data.phases;
    console.log(`  Phases (ms):         loadFonts=${ph.loadFonts || 0}  discoverComponents=${ph.discoverComponents || 0}  discoverCollections=${ph.discoverCollections || 0}  discoverVariables=${ph.discoverVariables || 0}  ensureStructure=${ph.ensureStructure || 0}  buildAllTables=${ph.buildAllTables || 0}`);
  }
  if (data.cacheStats) {
    console.log(`  Cache hits:          aliasName=${data.cacheStats.aliasName}  aliasVar=${data.cacheStats.aliasVar}  coll=${data.cacheStats.coll}`);
  }
  console.log('');
  } // end of build-mode-only summary block

  let okCount = 0, failCount = 0, warnCount = 0;
  for (const r of (data.results || [])) {
    const status = r.ok ? '✓' : (r.error ? '✗' : '!');
    const counts = r.info ? `${r.info.tokenCount || 0} tokens, ${r.info.bindCount || 0} binds, ${r.info.bindFail || 0} fail` : '';
    const elap = r.info?.elapsedMs ? `, ${r.info.elapsedMs}ms` : '';
    console.log(`  ${status} ${r.id.padEnd(18)}  ${counts}${elap}`);
    if (r.validation?.errors?.length) {
      for (const e of r.validation.errors) console.log(`      ERR: ${e}`);
    }
    if (r.validation?.repaired?.length) {
      for (const x of r.validation.repaired) console.log(`      fixed: ${x}`);
    }
    if (r.error) console.log(`      ERROR: ${r.error}`);
    if (r.issues?.length) for (const m of r.issues) console.log(`      ISSUE: ${m}`);
    if (r.ok) okCount++;
    else if (r.error || r.validation?.errors?.length || (rowFilter && r.issues?.length)) failCount++;
    else warnCount++;
  }

  // Row refresh: no table replaced a row (the row is not on the page, or no table holds it).
  const rowNotRefreshed = !!rowFilter && data.mode !== 'validate' && !(data.results || []).some(r => r.info && r.info.rowReplaced);
  if (rowNotRefreshed) console.log(`\n  No row was refreshed for ${rowFilter.dotPath} (see the lines above).`);

  if (data.mode !== 'validate') {
    console.log('\n' + '─'.repeat(60));
    console.log(`  ${okCount} ok, ${warnCount} with warnings, ${failCount} failed (of ${data.results?.length || 0})`);
    console.log('─'.repeat(60) + '\n');
  }

  // Page-level validation (DUP / SECTBAR / DESC / TOKEN)
  let validateFailed = false;
  if (data.validate) {
    const v = data.validate;
    const errCount  = v.errors  ? v.errors.length  : 0;
    const warnCount = v.warnings ? v.warnings.length : 0;
    console.log('Validation:');
    if (v.stats?.byTable) {
      const entries = Object.entries(v.stats.byTable);
      for (const [name, s] of entries) console.log(`  ${name.padEnd(28)} ${s.rows} rows`);
    }
    console.log(`  Errors:   ${errCount}`);
    console.log(`  Warnings: ${warnCount}`);
    const cap = 25;
    if (errCount) {
      console.log('\n  -- errors (first ' + Math.min(errCount, cap) + ') --');
      for (const e of v.errors.slice(0, cap)) {
        const scope = e.set || e.section || '';
        console.log('  [' + (e.code || '?') + '] ' + scope + (e.token ? ' / ' + e.token : '') + ': ' + e.msg);
      }
    }
    if (warnCount) {
      console.log('\n  -- warnings (first ' + Math.min(warnCount, cap) + ') --');
      for (const w of v.warnings.slice(0, cap)) {
        const scope = w.set || w.section || '';
        console.log('  [' + (w.code || '?') + '] ' + scope + (w.token ? ' / ' + w.token : '') + ': ' + w.msg);
      }
    }
    if (errCount === 0) console.log('\n  Validation OK.\n');
    else { console.error('\nFAIL: ' + errCount + ' validation error(s)\n'); validateFailed = true; }
  }

  // Page header: problems while filling the intro from registry.json pageIntro.
  const introProblems = data.pageIntroProblems || [];
  if (data.mode !== 'validate') {
    if (introProblems.length) { console.error('Page intro:'); for (const p of introProblems) console.error('  ' + p); }
    else console.log('Page intro: OK');
  }

  if (failCount > 0 || validateFailed || rowNotRefreshed || introProblems.length) process.exit(1);
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });
