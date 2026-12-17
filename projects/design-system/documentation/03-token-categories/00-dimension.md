# Dimension Tokens

> Semantic dimension tokens — every length-based value in the system, covering both sizing (the element itself, mainly `ui_scale`) and spacing (gaps between or around elements, mainly `density` and `typography_context`). Surface in CSS with px or rem units preserved.
>
> *(`ob.s.dimension._docs.token_family_info` in [`03_semantic/dimension/density/static.json`](../../src/lib/themes/03_semantic/dimension/density/static.json))*

## At a glance

| Layer | Path | Source files | Purpose |
|---|---|---|---|
| **Primitive** | `ob.p.dimension.px.*` | [`02_primitive/dimension.json`](../../src/lib/themes/02_primitive/dimension.json) | Atomic length values, px only. Not for direct consumption. |
| **Semantic** | `ob.s.dimension.{static\|dynamic}.*` | [`03_semantic/dimension/{group}/{mode}.json`](../../src/lib/themes/03_semantic/dimension) for the `.px` tokens, [`03_semantic/dimension/rem/{density,ui_scale}/{mode}.json`](../../src/lib/themes/03_semantic/dimension/rem) for the `.rem` tokens | Named tokens organised by 4 mode groups. |
| **Component** | (per-component) | various | Consumes semantic dimension tokens. |

---

## Primitive layer

| Scale | Path | Count | Keying |
|---|---|---|---|
| Absolute px | `ob.p.dimension.px.<N>` | 27 | Key `<N>` is the px count itself (`8` → `8px`). |

There is no parallel `rem` primitive scale. The `rem` variant is computed at the **semantic** level from the `px` value (`{...px} / 16 * 1rem`), not stored as a separate primitive.

- **`px`** — absolute, does not scale with the user's browser font-size setting. Use for elements that must render pixel-perfect: borders, fine lines, icons.
- **`rem`** — fluid, relative to the root `<html>` font size. Required for accessibility — scales with user preferences.

**The choice between px and rem happens at the semantic layer**, not in the primitive layer itself.

> Primitives are atomic and context-agnostic. They must not be consumed directly by components.

---

## Semantic layer: 4 groups

Semantic dimension tokens are split into four orthogonal **groups**. Three of them (`density`, `ui_scale`, `typography_context`) have a `static` flavour (constant across modes) plus 1+ dynamic mode files; `viewport` is mode-only — every viewport size is itself a mode, with no separate static file.

| Group | Static file | Dynamic modes | Primary use |
|---|---|---|---|
| `density` | `density/static.json` | `compact.json`, `standard.json`, `spacious.json` | **spacing** — between elements |
| `ui_scale` | `ui_scale/static.json` | `sm.json`, `md.json`, `lg.json` | **sizing** — of elements themselves |
| `typography_context` | `typography_context/static.json` | `interface.json`, `prose.json` | **spacing** — vertical padding around typography |
| `viewport` | *(none)* | `xs.json`, `sm.json`, `md.json`, `lg.json`, `xl.json`, `2xl.json` | **sizing** — min/max width of the page container, per viewport |

### Static vs dynamic

- **Static** tokens point to a primitive directly: `"$value": "{ob.p.dimension.px.4}"`. They do not change when the mode switches.
- **Dynamic** tokens have one file per mode. Each mode file gives the same token name its own value: either another primitive, or the primitive × the mode multiplier, rounded with `roundTo(..., 0)`. In Figma, the mode you set on a frame picks the value.

---

## `density` — spacing between elements

> Density-independent spacing: fixed values, not affected by the density mode. Use: spacing that must stay the same in every density mode. Avoid: spacing that should compress in compact or expand in spacious mode.
>
> *(`_docs.token_family_info` in `density/static.json`)*

- **Static**: 30 tokens — 15 sizes × `{px, rem}` (the `.px` tokens in `density/static.json`, the `.rem` tokens in `rem/density/static.json`). Sizes follow a single t-shirt + numeric scale:

  | Bucket | Sizes |
  |---|---|
  | Base scale | `xs, sm, md, lg, xl` |
  | Extended scale | `2xl, 3xl, 4xl, … , 11xl` |

- **Dynamic** (3 modes): same 15-size scale. Each value is the static primitive × the density multiplier (compact 0.75, standard 1, spacious 1.5), rounded with `roundTo(..., 0)`. Some steps add a small offset (for example `+ 1` or `- 1`) before rounding:
  - `compact.json` — tighter spacing
  - `standard.json` — balanced spacing for general-purpose layouts
  - `spacious.json` — generous spacing

See [`../04-modes/05-density.md`](../04-modes/05-density.md) for mode mechanics.

---

## `ui_scale` — sizing of elements

> Fixed component dimensions: the same in every ui_scale mode (sm, md, lg). Use: dimensions that must not scale, for example of layout parts such as the navigation. Avoid: dimensions that should follow the ui_scale mode.
>
> *(`_docs.token_family_info` in `ui_scale/static.json`)*

Organised into **7 magnitude buckets**, ordered by px range (data-derived):

| Bucket | px range | Sizes present | Purpose |
|---|---|---|---|
| `none` (top-level) | 0 | (single value × `px`/`rem`) | Zero / collapse / reset. |
| `micro` | 1–3 | `xs sm md` | Hairlines, sub-pixel rules, fine borders. |
| `element` | 4–12 | `xs sm md lg xl` | Individual element dimensions. |
| `spacing` | 16–32 | `xs sm md lg xl` | Inline-element widths. |
| `container` | 36–64 | `xs sm md lg xl` | Container sizing. |
| `layout` | 80–192 | `xs sm md lg xl` | Page-level layout sizing. |
| `macro` | 256+ | `xs sm` | Large-scale dimensions. |

Each `bucket × size` pair has both `px` and `rem` variants.

- **Static**: fixed values that do not respond to UI Scale mode changes.
- **Dynamic** (3 modes): most values are the primitive × the ui_scale dimension multiplier (sm 0.8, md 1, lg 1.25), rounded with `roundTo(..., 0)`. `none` and the `micro` steps keep the primitive in every mode:
  - `sm.json` — Small UI Scale
  - `md.json` — Medium UI Scale (default)
  - `lg.json` — Large UI Scale

See [`../04-modes/03-ui-scale.md`](../04-modes/03-ui-scale.md) for mode mechanics.

---

## `typography_context` — vertical padding around typography

> Fixed spacing steps for the space above and below HTML text elements such as headings and paragraphs. The values are the same in every typography_context mode. The HTML tokens in ob.h.typography.context pick a step per element and mode.
>
> *(`_docs.token_family_info` in `typography_context/static.json`)*

Sizes: 9 steps (`none, xs, sm, md, lg, xl, 2xl, 3xl, 4xl`). **No `px`/`rem` split** — each token is single-valued; `$type` is `spacing` (Tokens Studio unofficial type that compiles to `dimension` on export).

Tokens are consumed as padding on specific selectors (`h1–h6`, `p`, `p_lead`). Each token's `$description` records which selector consumes it — e.g.:

- `xs` — minimal vertical spacing. Consumed as bottom padding on all headings (`h1–h6`).
- `sm` — small vertical spacing. Consumed as top padding on subheadings (`h2–h6`) and bottom padding on paragraphs.
- `2xl` — generous vertical spacing. Consumed as bottom padding on lead paragraphs (`p_lead`).

- **Static**: fixed across the typography-context mode switch.
- **Dynamic** (2 modes):
  - `interface.json` — compact spacing tuned for UI controls and labels.
  - `prose.json` — generous spacing tuned for long-form reading.

See [`../04-modes/04-typography-context.md`](../04-modes/04-typography-context.md) for mode mechanics.

---

## `viewport` — page-container width per viewport

> Minimum and maximum width of the page container, per viewport mode. The token min_width is the start of the viewport range and max_width is its end. Exceptions: in xs, min_width is the minimum page width the system supports, and in 2xl, max_width is a very large value, because the range has no end. Use: bind them to the page container frame in Figma.
>
> *(`_docs.token_family_info`, the same in all six `viewport/<mode>.json` files)*

- **No static flavour** — every viewport size is itself a mode; there is no viewport-independent constant. 6 modes × 2 tokens (`min_width`, `max_width`) = 12 tokens.
- **Modes**: `xs.json`, `sm.json`, `md.json`, `lg.json`, `xl.json`, `2xl.json`, one file per viewport range. `xl` is the base viewport.
- Values reference the `viewport` mode collection at the global tier (`ob.g.mode_collection.viewport.*`), not a dimension primitive directly. `min_width` resolves to the range's `from` (the `xs` floor resolves to `min_supported_width` instead); `max_width` resolves to its `to`. `2xl` is open-ended, so its `max_width` is a `99999px` sentinel.

See [`../04-modes/06-viewport.md`](../04-modes/06-viewport.md) for mode mechanics and the full breakpoint table.

---

## Picking px vs rem at the semantic layer

The choice is encoded in the token reference itself:

- `ob.s.dimension.static.density.md.px` → `{ob.p.dimension.px.8}` (always 8 px)
- `ob.s.dimension.static.density.md.rem` → `{ob.s.dimension.static.density.md.px} / 16 * 1rem` (computed from the `.px` sibling, always 0.5 rem ≡ 8 px at root font-size 16)

The `.px` token and the `.rem` token of one step are in two different files. The `.rem` tokens are in the folder [`03_semantic/dimension/rem/`](../../src/lib/themes/03_semantic/dimension/rem). It mirrors the `.px` files: `rem/density/{static,compact,standard,spacious}.json` and `rem/ui_scale/{static,sm,md,lg}.json`. A `.rem` token is in the file with the same relative path as the file of its `.px` token. The `rem` folder is not a fifth group. The three mode files of a group hold the same `.rem` formulas, because each formula points to the `.px` token of the active mode.

Every file in the `rem` folder has the status `source` in Tokens Studio. Other tokens can reference the `.rem` tokens, but the `.rem` tokens do not become Figma variables.

Pick the variant that matches the surface:

| Use | Pick |
|---|---|
| Body text, content padding, scalable layouts, anything that should respect user font-size preferences | **`.rem`** |
| Borders, dividers, icons, anything pixel-perfect | **`.px`** |

`typography_context` is the exception: it has only one variant (single `$value` per size, no `.px`/`.rem` suffix).

---

## Naming conventions

```
ob.p.dimension.<unit>.<key>                                 primitive
ob.s.dimension.<flavour>.<group>.[<bucket>.]<size>[.<unit>] semantic
```

- `<flavour>` ∈ `static | dynamic`
- `<group>` ∈ `density | ui_scale | typography_context` (`viewport` doesn't use this pattern — see below)
- `<bucket>` only present in `ui_scale` (one of the 7 buckets above)
- `<size>` ∈ `none, xs, sm, md, lg, xl, 2xl, … , 11xl` (subset depends on group)
- `<unit>` ∈ `px | rem` — present in `density` and `ui_scale`; absent in `typography_context`

`viewport` has no `<flavour>` segment: its path is `ob.s.dimension.viewport.<min_width|max_width>`, and the six per-viewport files (`xs.json` … `2xl.json`) each supply the value for that same token name in their own mode.

---

## Related docs

- [`../02-token-tiers/02-primitive.md`](../02-token-tiers/02-primitive.md): Primitive layer architecture
- [`../02-token-tiers/03-semantic.md`](../02-token-tiers/03-semantic.md): Semantic layer architecture
- [`../04-modes/00-overview.md`](../04-modes/00-overview.md): How modes interact
- [`../04-modes/03-ui-scale.md`](../04-modes/03-ui-scale.md): UI Scale mode
- [`../04-modes/04-typography-context.md`](../04-modes/04-typography-context.md): Typography context mode
- [`../04-modes/05-density.md`](../04-modes/05-density.md): Density mode
- [`../04-modes/06-viewport.md`](../04-modes/06-viewport.md): Viewport mode
- [`../05-reference/02-token-types.md`](../05-reference/02-token-types.md): the `dimension`, `spacing` and `sizing` types
