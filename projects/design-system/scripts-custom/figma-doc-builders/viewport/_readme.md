# Viewport / Responsiveness Builder

Generates the **entire 📱 Responsiveness** Figma docs page from `src/lib/themes/` JSON files. One full build owns the whole page: a single **Viewport Output** frame (the foundation bar and the token tables) and, below it, the Applied Viewport Modes illustration as plain page layers. No hand-built content is left on the page; `node build-viewport.js` reproduces it end to end.

## Which file the builder writes to

The target file is `registry.json` → `figmaFile` ("Oblique Next Design System – Public Preview"). The builder passes it to `figma-ds-cli` as `FIGMA_FILE`, and the plugin code stops before writing anything if the open file has a different name (error `FILE`). In a Figma branch the file name is the branch name, so set the branch key instead: `FIGMA_FILE_KEY=<key>` (the part after `/branch/` in the branch URL). Then the builder pins that file and checks its key, not the name. Note: `figma-ds-cli` keeps one long-running daemon that remembers its file. If you get the `FILE` error, restart it for the right file: `FIGMA_FILE="Oblique Next Design System – Public Preview" figma-ds-cli daemon restart`. `--validate` never creates a page; it stops with "page not found".

## Applied Viewport Modes

The illustration comes from the component `_docs/viewport/applied_viewport_modes` (Authoring Utilities). The builder places an instance below the Viewport Output frame, **detaches it, keeps only the layers users need and removes all wrapper frames**:

- kept: the `template/app1` frames (one per viewport mode, each with its mode set), the text layers (labels and the note) and the section bar, at their position;
- so the frames are easy to reach on the canvas and in the layers panel, with the mode chip next to the name;
- the width of each mode frame is bound to `ob/s/dimension/viewport/min_width`, so changing the viewport mode of a frame also changes its width (min and max alone only limit a fixed width);
- the frame fill is set to `ob/s/color/neutral/bg/contrast_highest/inversity_normal`, and an extra `template/app1` wrapper layer around the header (2xl frame and the 2xl alternative frame) is removed. The builder does this itself, so the output does not depend on hand edits of the master;
- the master only has to provide the artwork: the `template/app1` frames with their viewport mode (one per mode, plus the alternative 2xl frame), the labels, the note and the header instances.

No manual step is needed after a build. The builder also adds the hidden `__sectionSubTitle` text layer to the `_docs/shared/section_bar` variants if they do not have it (needed for "Global Tokens").

If mode frames already exist on the page, a run does not make them again: it repairs the width binding and moves the frames, their labels, the note and the section bar as one group, so that they start 64 px below the Viewport Output frame (that frame grows with the page intro and the tables; without the move it would cover them). To rebuild the illustration, remove the mode frames, their labels and the section bar first. The validation expects one mode frame per viewport mode, bound to `min_width` and as wide as that mode's `min_width`.

The 5 tables:

1. **Breakpoints** — `ob.g.mode_collection.viewport.breakpoint.<tier>` (6 rows, single-value)
2. **Ranges** — `ob.g.mode_collection.viewport.range.<tier>.{from,to}` (11 rows, single-value; 2xl has no `to`)
3. **CSS Selectors** — `ob.g.mode_collection.viewport.css_selector.<tier>` (6 rows, single-value)
4. **Page Container Widths** — `ob.s.dimension.viewport.{min_width,max_width}` (2 rows, multi-value × 6 modes)
5. **Header Variant** — `ob.c.header.variant` (1 row, multi-value × 6 modes)

## Why JSON (not Figma variables)

`ob.g.*` tokens are not exported as Figma variables (Token Studio: `export: false` on `kind: family_docs` and primary keys are picked up but the umbrella docs aren't). To avoid a partial picture, all 5 tables read the JSON source — including the semantic + component tokens. Range `from` / `to` references and `{ref} - 1` math are resolved Node-side before the plugin runs.

The texts come from the JSON too: `01_global/mode_collection/viewport.json` is a Tokens Studio `source` set and never reaches Figma, so its family texts have no Figma variable. The other builders read the family texts from Figma variables; this one reads all of them (also the S and C families) from the JSON.

This differs from `../dimension/build-dimension.js`, which reads exclusively from live Figma variables. For viewport, JSON is authoritative.

## Files

```
viewport/
  build-viewport.js   Node orchestrator + embedded PLUGIN_CODE (Figma side)
  registry.json       Per-table spec: token family, source path, section block (tier/title/subtitle), modes
  _readme.md          This file
```

## Source-of-truth contract

| Table | JSON | Resolver | Family (`family`) |
|---|---|---|---|
| Breakpoints | `01_global/mode_collection/viewport.json` → `breakpoint.<tier>.$value` | literal px | `ob.g.mode_collection.viewport.breakpoint` |
| Ranges | same → `range.<tier>.{from,to}.$value` | references `breakpoint`, math `{ref} - 1` | `ob.g.mode_collection.viewport.range` |
| CSS Selectors | same → `css_selector.<tier>.$value` | literal string | `ob.g.mode_collection.viewport.css_selector` |
| Page Container Widths | `03_semantic/dimension/viewport/<mode>.json` → `min_width.$value`, `max_width.$value` | references `viewport.range` | `ob.s.dimension.viewport` |
| Header Variant | `04_component/molecule/header/<mode>.json` → `variant.$value` | literal string | `ob.c.header` |

**Section bar texts.** Title, subtitle and tier letter come from `registry.json` → `tables[].section`. Description and guideline come from the token family text:

- `tables[].family` names the family. The builder reads `$value` of `<family>._docs.token_family_info` from the JSON of the table (tables with one file per mode: the `xl` file).
- `fdSplit` / `fdGuideline` of `../_shared/family-docs.plugin.js` split the text, run in Node: the description goes to `purpose`, the "Use: …" / "Avoid: …" lines to `guideline` (one line each). The split is the same as in the builders that read Figma variables.
- The guideline is written only when the family text has a "Use:" or "Avoid:" part. A bar without one keeps its guideline layer as the master has it. When the section bar has no `guideline` property or layer, the run logs a warning.
- A missing family text stops the run before anything is sent to Figma, with one error that lists all of them (no `family` in the registry, no documentation node, or an empty text).
- A mode file with another family text than the `xl` file gets a warning; the page shows the `xl` text.

**Row descriptions.** Each row shows the token's own `$description`, with its label such as `[FIGMA-ONLY]` or `[NO-FIGMA]`. The multi-value tables show one description for all modes: the one of the `xl` file. A mode file with another text gets a warning.

The tier subtitles ("Global Tokens", "Semantic Tokens", "Component Tokens") of the tier header bars come from `registry.json` → `tierSubtitles`. They are shown in the text layer `__sectionSubTitle` of the `section_bar` variants; the builder adds that layer (hidden by default) when a variant has none.

The **page header** texts (intro and two columns) come from `registry.json` → `pageIntro`; `../_shared/page-intro.plugin.js` fills them (format in that file). The family texts (`_docs.token_family_info`) are shown in the section bars of the tables, see above. The foundation name (`Responsiveness`) comes from `registry.json` → `foundationName`.

## Usage

```bash
# Build all 5 tables + validate
node build-viewport.js

# Build a single table
node build-viewport.js --table breakpoints

# Target a different page
node build-viewport.js --page "Sandbox – Viewport"

# Validate the current page only, no writes (CI-friendly, exit 1 on errors)
node build-viewport.js --validate
```

Or from the design-system root:
```bash
node scripts-custom/figma-doc-builders/viewport/build-viewport.js
```

## Prerequisites

1. Figma Desktop running, with the target file (`figmaFile`, see above) open and active.
2. `figma-ds-cli` daemon healthy — `figma-ds-cli daemon diagnose`.
3. Target page **📱 Responsiveness** exists. (Builder creates it if missing.)

## Components used

- `_building_blocks/shared/foundation_intro` — page header (foundation name, intro, two text columns, build-provenance meta). The shared template the dimension / typography / colour builders also fill. A `__foundation_bar` from an older build is swapped to it.
- `_docs/viewport/applied_viewport_modes` — the Applied Viewport Modes illustration, componentised onto the **🔧 Utilities** page (`_building_blocks/viewport` section). The builder only places an instance; the artwork lives in the master and is edited there.
- `_docs/shared/section_bar` — section header (tier letter, title, subtitle, description)
- `_docs/viewport/header_row` (COMPONENT_SET: `type=single_value`, `type=muliti_value`)
- `_docs/viewport/row` (COMPONENT_SET: same two variants)

The single-value variants are used for tables 1–3; multi-value for tables 4–5.

## Page layout

The builder owns one outer **Viewport Output** frame (a direct page child) that
holds the whole page as a VERTICAL stack: foundation bar, the tables wrapper,
then the Applied Viewport Modes instance. Tables are grouped by tier: a tier
with more than one table becomes a column with its own tier-header bar; a
single-table tier sits directly in the wrapper.

```
📱 Responsiveness  (page)
└─ Viewport Output                (outer frame, direct page child — VERTICAL, gap=24)
   ├─ __foundation_intro          (instance of _building_blocks/shared/foundation_intro)
   ├─ Viewport Tables             (wrapper, HORIZONTAL auto-layout, gap=24)
   │  ├─ Column: G                (VERTICAL, gap=24)
   │  │  ├─ _docs/shared/section_bar   (tier-G header — full 1628 width)
   │  │  ├─ Table: breakpoints         (box; section_bar tier letter hidden)
   │  │  ├─ Table: ranges
   │  │  └─ Table: css_selectors
   │  ├─ Table: page_container    (S — standalone box, section_bar keeps tier letter)
   │  └─ Table: header_variant    (C — standalone box)
   └─ __applied_viewport_modes    (instance of _docs/viewport/applied_viewport_modes)
```

Each table box is `1628px` wide; inner section_bar and table are `1580px` wide. A
single-table tier has no column and no separate tier-header bar — its own
section bar carries the tier letter. A multi-table tier gets a column with a
tier-header bar, and the per-table bars inside hide their tier letter. The
foundation bar fills the outer-frame width; the Applied Viewport Modes instance
keeps its master width.

## Validation

Every build runs `validatePage()` at the end. `--validate` runs the same checks without writes.

| Code | Check |
|---|---|
| `STRUCT` | Each registry-listed table box exists; inner `Table` frame exists |
| `DUP` | Each box has exactly one `_docs/shared/section_bar` instance |
| `SECTBAR` | Section bar `__sectionTitle` is non-empty |
| `COUNT` | Data row count matches materialized row count from JSON |
| `EMPTY` | Each row's `Cell: Token Name` text is non-empty |
| `FBAR` | Outer frame has exactly one `__foundation_intro` instance (warns if its `$build_generation_meta` is empty) |
| `INTRO` | The page header could not be filled from `pageIntro` (missing text layer, link text not in its paragraph, link page not found) |
| `WRAP` | Outer frame has exactly one `Viewport Tables` wrapper |
| `APPLIED` | Outer frame has exactly one `__applied_viewport_modes` instance |

`FBAR` / `WRAP` / `APPLIED` are page-chrome checks — they run on a full build and on `--validate`, but are skipped for a `--table <id>` refresh. Exit policy: any error → exit 1. Warnings print but don't block.

## Idempotency

A full build (`node build-viewport.js`, no `--table`) clears the **Viewport Tables** wrapper and rebuilds every tier from scratch, then refreshes the `__foundation_intro` (name, intro, provenance meta) and re-asserts the `__applied_viewport_modes` instance. The outer **Viewport Output** frame and the page are kept; child order is re-enforced to `[foundation_intro, tables, applied]`. `--table <id>` replaces just that one table box in place, wherever it sits (directly in the wrapper or inside a tier column), and leaves the page chrome untouched. Manual edits inside the outer frame are not preserved — `registry.json` plus the token JSON are the source of truth.

## Adding a table

Append an entry to `registry.json` → `tables[]`. Give it a `family`: the token family whose `_docs.token_family_info` text the section bar shows (its JSON needs that node). Pick a `source.type`:

- `json-tree` — one token per tier (e.g. breakpoints)
- `json-tree-leaves` — N leaves per tier (e.g. ranges)
- `json-per-mode` — multi-value, value per mode read from one file per mode (e.g. page_container)

The builder picks the row component variant from `kind`: `single` or `multi`.

## Quirks

- The Applied Viewport Modes artwork is a **component master** on the 🔧 Utilities page (`_docs/viewport/applied_viewport_modes`, in the `_building_blocks/viewport` section). To change the illustration, edit that master — the builder only ever places an instance. Detaching or deleting the master breaks the build (`APPLIED` error).
- The foundation bar has two `__sectionTitle` text nodes: the ExtraLight one keeps the fixed "Oblique Foundations" branding; the builder writes the foundation name only into the SemiBold one.
- The multi-value variant in the master is misspelled `type=muliti_value` (missing the second `t`). Discovery matches both spellings — don't "fix" the master without also updating the regex.
- Section bar inner `Layout` frame is FIXED at 794px in the master. The build overrides `layoutSizingHorizontal=FILL` on every nested frame in the chain (Section Content → Layout → Content → Title Row → Section Header → Section Info → Description Group) so subtitle text stretches to the table width.
- Range `from` / `to` math is parsed Node-side: regex `^{<ref>} ([+-]) <n>$`. Anything more complex (parentheses, multiple terms) is not supported — keep `{ref} - 1` style only.
- The Figma bg color variable `ob/s1/color/neutral/bg/contrast_highest/inversity_normal` is bound on each box's fill. If missing, falls back to literal white and logs a warning.

## Fixed bugs worth knowing about

- **`_docs/shared/section_bar` always rendered the Primitive theme**
  (fixed 2026-09-14, commit `b08c9a513`) — `buildSectionBar()` never
  attempted to select by `section.tier` at all, unlike the other builders'
  pre-fix bug (which at least tried and picked the wrong default). Every
  section bar on this page — tier-column headers and per-table bars alike
  — got `tier=p` regardless of what its `tierLetter` text said. Registry
  declares tiers "G" (breakpoints/ranges/css_selectors) and "S"
  (page_container) — neither is a real variant option (`p`/`s1`/`s2`/`s`
  only), so "G" now maps to "s" rather than falling through to Primitive.
  Also now hides the Color Bar strip and the three
  maintainer/contributor/consumer badges, never part of this page.
- **Purpose text silently never got written** — `applySectionBarContent`
  wrote into a node literally named `"description"`, which doesn't exist
  on this component (the real node is `"$description"`, and the field is
  exposed as the `purpose` component property) — the write no-opped every
  time, so every section bar's description stayed whatever the variant's
  baked default was. Now prefers `setProperties()` (matching the pattern in
  `../dimension/build-dimension.js`) with a direct node-write fallback
  using the real node name.

## Refresh a single row (`--token` / `--variable`)

Replaces one row in place, everything else on the page stays as it is. The row keeps its position.

```bash
# the token as shown in the Token Name column (dots). Works for every row, also for JSON-only tokens
node build-viewport.js --token ob.s.dimension.viewport.min_width

# a Figma variable (slashes or dots). Stops with an error if the open file has no such variable
node build-viewport.js --variable ob/s/dimension/viewport/min_width
```

- `--token` and `--variable` name the same row but are not the same thing. Tokens such as `ob.g.mode_collection.viewport.range.*` have no Figma variable, so only `--token` finds them.
- A name that matches no row (or more than one) stops the run before Figma is touched. So does a flag without a value (exit 2).
- A row that is missing on the page is inserted where the source order puts it.
- The table is validated afterwards like in every run.
