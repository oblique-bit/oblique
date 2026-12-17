# Dimension Builder

Generates the **📐 Dimension: Spacing & Sizing** Figma docs page from the live dimension variables. Renders 6 tables (3 categories × static|dynamic): Typography Context, Density, UI Scale.

Mirrors the architecture of `../color-variables/build-color-variables.js` and `../color-pairings/build-color-pairings.js`: a single `figma-ds-cli run` call with an embedded `PLUGIN_CODE` string + a `registry.json` that lists the 6 tables and the components used.

## Files

```
dimension/
  build-dimension.js     Node orchestrator + embedded PLUGIN_CODE (Figma side)
  registry.json    Per-table mapping: section title + token family → collection + var prefix + modes
  _readme.md       This file
```

## Outputs

| Output | Where | Purpose |
|---|---|---|
| Figma docs page | `📐 Dimension: Spacing & Sizing` (or `--page <name>`) | Visual reference of every dimension variable, by category + mode dimension |

No local file artifacts — the Figma page is the only output.

## Source-of-truth contract

| Table | Collection | Modes | Variable prefix |
|---|---|---|---|
| typography_context — static | `semantic` | (single) | `ob/s/dimension/static/typography_context/` |
| density — static | `semantic` | (single) | `ob/s/dimension/static/density/` |
| ui_scale — static | `semantic` | (single) | `ob/s/dimension/static/ui_scale/` |
| typography_context — dynamic | `typography_context` | `interface`, `prose` | `ob/s/dimension/dynamic/typography_context/` |
| density — dynamic | `density` | `standard`, `compact`, `spacious` | `ob/s/dimension/dynamic/density/` |
| ui_scale — dynamic | `ui_scale` | `sm`, `md`, `lg` | `ob/s/dimension/dynamic/ui_scale/` |

Per-leaf description comes from `variable.description`. Family-doc variables (paths containing `/_docs/`) are filtered out.

**Section bar texts.** The title comes from `registry.json` → `section.title`. The purpose and the guideline come from the token family text: the Figma STRING variable `<family>/_docs/token_family_info`, with `family` from `registry.json` (the same path as the table's variable prefix, for example `ob.s.dimension.dynamic.density`). `../_shared/family-docs.plugin.js` reads and splits the text:

- purpose: the description part
- guideline: the "Use:" and "Avoid:" parts, one line each (empty when the text has neither)

To change these texts, edit `_docs.token_family_info` in the token JSON, export the token sets to Figma, then rebuild. A missing family variable stops the build before any change, with one error that lists all missing ones. `--validate` reports them as `FAMILY` errors.

The two section bars of a row (static left, dynamic right) get the height of the taller one, so both tables of the row start at the same y.

The page has no `.rem` rows, by design. The `.rem` tokens are in `src/lib/themes/03_semantic/dimension/rem/` and every file there has the Tokens Studio status `source`, so no Figma variable exists for them, and this builder lists Figma variables only. A `.rem` row on the page means that a rem token set was set to `enabled` in a theme, that a `.rem` variable was made by hand, or that an older export left a `.rem` variable in the file. Fix that cause. Do not filter the row out.

## Usage

```bash
# Build everything (default): 6 tables + validate
node build-dimension.js

# Build a single table
node build-dimension.js --table density-dynamic

# Build on a different page
node build-dimension.js --page "📐 Dimension: Spacing & Sizing"

# Validate the current page only — no writes anywhere.
# Exits 1 if any errors (CI-friendly).
node build-dimension.js --validate
```

Or from the design-system root:
```bash
node scripts-custom/figma-doc-builders/dimension/build-dimension.js
```

## Prerequisites

1. Figma Desktop running, with the file you want to build into open and active. The builder runs against whatever file is active.
2. `figma-ds-cli` connected — `figma-ds-cli connect` (Yolo) or `figma-ds-cli connect --safe`.
3. The target page **📐 Dimension: Spacing & Sizing** must exist.
4. The family texts are in Figma: export the token sets after the last change of a `_docs.token_family_info` text (see "Section bar texts").

## Components used

All inside the **Dimension Building Blocks** section (`12093:908000`) on the target page:

- `_docs/shared/section_bar` — page-level section bar, a COMPONENT_SET with a `tier` variant (`p`/`s1`/`s2`/`s`) each baking its own accent-colour theme, plus three `showBadge*` boolean properties and a "Color Bar" strip node (both default on). `buildSectionBar()` picks the variant matching each table's `section.tier` (all "S" here) and unconditionally hides the Color Bar + all three badges — neither has ever been part of this page. Picking the wrong variant (`comp.defaultVariant`, always "tier=p") was a real bug here until 2026-09-14 (commit `6307d71d7`): it left the wrong colour theme and stale "Primitive tier" text visible even though every text property read correctly, because the property write landed on the wrong variant instance.
- `_docs/dimension/header_row` / `_docs/dimension/row` — single-mode (static) header + data row
- `_docs/dimension/header_row_2mode` / `_docs/dimension/row_2mode` — 2-mode dynamic (e.g. interface/prose)
- `_docs/dimension/header_row_3mode` / `_docs/dimension/row_3mode` — 3-mode dynamic (e.g. sm/md/lg)

## Validation

Every build runs `validatePage()` at the end. `--validate` runs the same checks without rebuilding. Per check:

| Code | Check |
|---|---|
| `STRUCT` | Per registry-listed section name: section exists on the page |
| `DUP` | Per Table frame: exactly 1, with exactly 1 section bar instance inside |
| `SECTBAR` | Section bar `__sectionTitle` and `$description` populated, not master defaults |
| `COUNT` | Per table: row count matches expected count from variable prefix filter (strict) |
| `EMPTY` | Token-name text on each row is non-empty |
| `DESC` | Row's description cell matches the underlying `variable.description` exactly (where the cell exists; 2-mode rows have no description column and are skipped) |
| `TOKEN` (warning) | Row's token name resolves to a variable in the map |
| `FAMILY` | Each table has its family text in Figma (`<family>/_docs/token_family_info`). In a build, a missing one stops the run before any change instead |

Exit policy: any error → exit 1. Warnings print but don't block.

## Quirks

- The 2-mode component master uses a different child-naming pattern than the 3-mode master: `$token.name` (TEXT directly) + `mode_cell_N` (FRAME) vs. `Cell: Token Name` (FRAME) + `Cell: Mode N` (FRAME). The script handles both via the `findRowNameNode` helper.
- Static dimensions (`ob/s/dimension/static/...`) live in the `semantic` collection — same collection that holds compiled color tokens. Filter by name prefix to separate them.

## Fixed bugs worth knowing about

- **`--validate` was silently creating a fresh empty page on every run**
  (fixed 2026-09-14). `ensurePage()` always appended the scratch-build
  timestamp suffix to the target page name, even in `--validate` mode —
  so it always looked for a page named "`<canonical> <right-now>`", which
  never exists, created it empty, and correctly reported every table
  missing from that empty page. `--validate` now always resolves the bare
  canonical name and throws (rather than creates) if that page is missing.
  If you have old `<canonical> <timestamp>` pages with zero content and a
  build log you don't recognize, they were probably a phantom from this.
- **`_docs/shared/section_bar`'s wrong variant** — see "Components used"
  above; same bug, same fix commit (`6307d71d7`) as the `--validate` one.

## Refresh a single row (`--token` / `--variable`)

Rebuilds the table that owns the row in place from the live Figma variable (value, description, preview bar); other tables are not touched and on a clean page the other rows come out unchanged. Works on the canonical page (`registry.page`) and does not create a timestamped scratch page. A `--page` option still wins.

```bash
# token as shown in the Token Name column (dots)
node build-dimension.js --token ob.s.dimension.dynamic.density.xs.px

# Figma variable name (slashes or dots accepted)
node build-dimension.js --variable ob/s/dimension/dynamic/density/xs/px
```

Every dimension row is built from a Figma variable, so both flags point to the same row here. A name with no variable in the file stops the run, and so does a flag without a value (exit 2). Only the table that owns the row is built and validated. A row that is not on the page yet is built and sorted into place.
