# Typography Builder

Generates the **🔤 Typography – Styles & Specimens** Figma docs page from the
live local **text styles** (not variables). Mirrors the architecture of
`../dimension/build-dimension.js` and `../color-variables/build-color-variables.js`:
single `figma-ds-cli run` call with an embedded `PLUGIN_CODE` string plus a
`registry.json` listing the tables and the components used.

## Files

```
typography/
  build-typography.js    Node orchestrator + embedded PLUGIN_CODE (Figma side)
  registry.json    Per-table: section title + token family + stylePrefix + grouping
  _readme.md       This file
```

## Outputs

| Output | Where | Purpose |
|---|---|---|
| Figma docs page | `🔤 Typography – Styles & Specimens` (or `--page <name>`) | Visual reference of every local text style — one row per style, with the style's own name rendered as the specimen sample. |

No local file artifacts — the Figma page is the only output.

## Source-of-truth contract

The builder consumes **Figma local text styles**, not variables. Each row
shows:

| Cell | Source |
|---|---|
| Token Name      | `style.name.replace(/\//g, '.')` |
| Specimen        | Rendered in `style.id`, sample text = `style.name` |
| Family          | `style.fontName.family` |
| Weight          | `style.fontName.style` |
| Size            | `style.fontSize` (px) |
| Line Height     | `style.lineHeight` |
| Letter Spacing  | `style.letterSpacing` |
| Description     | `style.description` |

Tables are filtered by `stylePrefix` (registry). Anything matching a deeper
`/_docs/` path segment is skipped.

| Table | subgroup | stylePrefix | Grouping |
|---|---|---|---|
| html-heading       | html      | `heading/`, `h/heading/` | none |
| html-body          | html      | `body/`, `h/body/`    | none |
| grouped-static     | authoring | `~authoring/static/`, `s/typography/authoring/static/` | size_class (base xs–xl / extended 2xl–4xl) |
| grouped-dynamic    | authoring | `~authoring/dynamic/`, `s/typography/authoring/dynamic/` | size_class |

(`stylePrefix` is the cosmetic, trimmed Figma style name, applied by
`figma-utils/run-cosmetics.js` after every Token Studio export — not the
real token path, which keeps its tier letter, e.g. `ob.h.heading.H1` /
`ob.s.typography.authoring.static.sm.normal`. See
`figma-utils/_readme.md` for why the trim exists and
`../../FIGMA-WORKFLOW.md` for where it runs in the pipeline.)

`stylePrefix` can be a list, because the style names differ between the Figma
files (the Oblique Next file has `h/heading/…` and `s/typography/authoring/…`).
The builder takes the first prefix that a local style of the open file starts
with.

Registry / table order is the on-page order: **HTML subgroup on top,
Authoring subgroup below.**

`html-heading` carries `"rowHeight": 80` — its data rows are forced to a
fixed 80px height so the interface-mode and prose-mode copies of the table
align row-for-row.

Each per-table section bar carries a **mode badge** (the `__mode` text inside
a Badge instance). It is shown + labelled with the variable mode the table
renders in, and hidden when the table has none:

- `grouped-static` — no mode → badge hidden.
- `grouped-dynamic` — `"mode": "md"` in the registry → badge reads `md`.
- `html-*` — no registry `mode`; the badge is set per column to the
  column's `typography_context` mode (`interface` / `prose`).

The `subgroup` field drives a mid-tier wrapper: each subgroup becomes a
VERTICAL `__subgroup_container_<id>` frame holding a subgroup section bar
(an instance of the shared `_docs/shared/section_bar` — the badge-based
guidance bar from the color-variables docs — with the group name in the
prominent `__sectionTitle`, guidance badges per `meta.badges`, the variant
colour theme per `meta.variant`, and the breadcrumb + tier-letter hidden)
above the subgroup's tables.

How the tables are laid out depends on `meta.columns`:

- **No `columns`** (Scales) — a single HORIZONTAL `__subgroup_row_<id>`
  frame with the subgroup's tables side-by-side.
- **`columns` list** (HTML: `["interface", "prose"]`) — a HORIZONTAL
  `__subgroup_cols_<id>` frame holding one VERTICAL
  `__subgroup_col_<id>_<mode>` stack of the tables per column. The first
  column reuses the built table frames; later columns get deep clones.
  Each column frame is pinned to its `typography_context` mode via
  `setExplicitVariableModeForCollection`, so the stacks render interface
  vs prose side-by-side with no manual mode-switching.

Subgroup metadata (tierLetter / title / subtitle / variant / badges /
columns, plus `family` or purpose / guideline) lives under
`registry.subgroups`. Tables without a `subgroup` are appended directly to
the outer wrapper.

**Section bar texts.** Titles come from `registry.json` (`section.title`,
subgroup `tierLetter`). The purpose and the guideline come from the token
family text: the Figma STRING variable `<family>/_docs/token_family_info`,
with `family` from `registry.json`. `../_shared/family-docs.plugin.js` reads
and splits the text:

- purpose: the description part
- guideline: the "Use:" and "Avoid:" parts, one line each (empty when the
  text has neither)

| Bar | family |
|---|---|
| html-heading       | `ob.h.heading` |
| html-body          | `ob.h.body` |
| grouped-static     | `ob.s.typography.authoring.static` |
| grouped-dynamic    | `ob.s.typography.authoring.dynamic` |
| subgroup authoring | `ob.s.typography.authoring` |
| subgroup html      | none: headings and body together have no family node, so its `purpose` and `guideline` stay in `registry.json` |

The subgroup bars put "Purpose: " and "Guideline: " in front of the texts.
To change a family text, edit `_docs.token_family_info` in the token JSON,
export the token sets to Figma, then rebuild. A missing family variable stops
the build before any change, with one error that lists all missing ones.
`--validate` reports them as `FAMILY` errors.

## Usage

```bash
# Build everything (default): all tables + validate
node build-typography.js

# Build a single table
node build-typography.js --table html-heading

# Build on a specific page (skips the timestamped page name)
node build-typography.js --page "🔤 Typography – Styles & Specimens"

# Validate only — no writes (CI-friendly; exit 1 on errors)
node build-typography.js --validate
```

Or from the design-system root:
```bash
node scripts-custom/figma-doc-builders/typography/build-typography.js
```

## Prerequisites

1. Figma Desktop running, with the file you want to build into open and active. The builder runs against whatever file is active.
2. `figma-ds-cli` connected — `figma-ds-cli connect` (Yolo) or `--safe`.
3. Text styles authored in Figma (typically via Tokens Studio push of the
   `s/typography/grouped/...`, `h/typography/...`, `c/.../typography/...`
   composite tokens).
4. Building-block components in `_building_blocks/typography` on the
   `🔧 Utilities` page (see _Components used_).
5. The family texts are in Figma: export the token sets after the last
   change of a `_docs.token_family_info` text (see "Section bar texts").

## Components used

All inside `_building_blocks/typography` (id `12184:1919821`) on the
`🔧 Utilities` page, plus the shared foundation_intro / group_header:

- `_docs/typography/section_bar` — per-table section header with tier
   letter, title, subtitle, purpose, guideline (purpose and guideline from
   the family text, see "Section bar texts").
- `_docs/typography/header_row`  — header (8 columns).
- `_docs/typography/row`         — data row matching the header columns.
- `_docs/shared/section_bar`     — shared badge-based guidance bar (COMPONENT_SET,
   in `_building_blocks/shared`) used for the Scales / HTML subgroup bars.
- `_docs/shared/group_header`    — H4 group title above grouped rows.
- `_building_blocks/shared/foundation_intro` — page header: foundation name, intro and two text
   columns from `registry.json` → `pageIntro` (filled by `../_shared/page-intro.plugin.js`).

## Validation

Every build runs `validatePage()` at the end. `--validate` runs the same
checks without rebuilding. Per check:

| Code | Check |
|---|---|
| `STRUCT`   | Per registry-listed section name: section exists on the page |
| `DUP`      | Per registry table: the expected number of frames (1, or one per `columns` entry for a multi-column subgroup), each with exactly 1 section bar |
| `SECTBAR`  | Section bar `__sectionTitle` and `$description` populated, not master defaults |
| `COUNT`    | Per table: row count matches style count from prefix filter |
| `EMPTY`    | Token-name text on each row is non-empty |
| `DESC`     | Row's description cell matches the underlying `style.description` exactly |
| `STYLE` (warning) | Row's token name resolves to a local text style |
| `FAMILY`   | Each table of the run and each subgroup with a `family` has its family text in Figma (`<family>/_docs/token_family_info`). In a build, a missing one stops the run before any change instead |

Exit policy: any error → exit 1. Warnings print but don't block.

## Quirks

- **Specimen rendering** uses `text.setTextStyleIdAsync(style.id)`. If the
  font isn't yet loaded the call falls back to manually setting fontName /
  fontSize / lineHeight / letterSpacing on the specimen — this keeps the
  visual close, but variable bindings on the style won't be reflected.
- **Dynamic styles** (e.g. `s/typography/grouped/dynamic/...`) render at
  whatever ui_scale mode the containing frame is in. The build page has
  no explicit mode set, so it picks the default `md`. Switch the frame's
  ui_scale mode in Figma to inspect sm or lg.
- **No preview-bar** — typography doesn't have a 1-D magnitude in the
  way dimension does, so the row component does not include a preview
  rectangle. The specimen itself is the visual preview.

## Fixed bugs worth knowing about

- **Prose-column Size/Line-Height labels showed the interface numbers**
  (fixed 2026-09-14, commit `4bf62c39b`). `buildRow()` bakes those two
  cells as plain text from `style.fontSize`/`style.lineHeight` — a bare
  Style object with no ancestor frame, so it always resolves via its
  bound variable's collection *default* mode, never the frame-level
  `setExplicitVariableModeForCollection` used for the column split. Worse,
  the prose column is a `.clone()` of the already-baked interface column
  (made *before* its own mode override is even set), so simply making the
  read mode-aware at the original call site would not have been enough —
  every column would still get the same baked value. The fix
  (`relabelColumnForMode`) re-resolves both cells per column, after the
  clone, by walking the row's underlying style's bound variable through
  its alias chain for that column's own mode.
- **`--validate` was silently creating a fresh empty page on every run**
  (fixed 2026-09-14, same root cause and fix as
  `../dimension/_readme.md`'s note on this — `ensurePage()` always
  appended the scratch-build timestamp, even for `--validate`, so it
  never found the real canonical page and created (and validated) an
  empty one instead every time.
