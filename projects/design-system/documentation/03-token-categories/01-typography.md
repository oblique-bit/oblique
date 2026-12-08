# Typography Tokens

> Typography foundation — every text-related token in the system. Covers font families, font weights, font sizes, line heights, paragraph spacing, letter spacing and text-decoration / text-case / text-align. Composite text styles (Figma styles) are built by combining tokens from these sub-families.
>
> *(`ob.s.typography.token_family_docs.description` in [`03_semantic/typography/single/static.json`](../../src/lib/themes/03_semantic/typography/single/static.json))*

## At a glance

| Layer | Path | Source files | Purpose |
|---|---|---|---|
| **Primitive** | `ob.p.font_size_rem.*`, `ob.p.font_size_unitless.*`, `ob.p.font_family.*`, `ob.p.font_weight.*`, `ob.p.line_height*`, `ob.p.letter_spacing_px.*`, `ob.p.paragraph_spacing*` | [`02_primitive/typography.json`](../../src/lib/themes/02_primitive/typography.json) | Atomic text values. Not for direct consumption. |
| **Semantic: single** | `ob.s.typography.scale.{static\|dynamic}.*` | [`03_semantic/typography/single/`](../../src/lib/themes/03_semantic/typography/single) | One property per token. Building blocks for components. |
| **Semantic: grouped** | `ob.s.typography.authoring.{static\|dynamic}.*` | [`03_semantic/typography/grouped/`](../../src/lib/themes/03_semantic/typography/grouped) | Composite tokens (`$type: "typography"`) that become Figma text styles. |
| **HTML: context** | `ob.h.typography.context.*` | [`05_html/typography/context/`](../../src/lib/themes/05_html/typography/context) | Per-element values for `h1`–`h6`, `body`, `p`, `p_lead`, per typography context. |
| **HTML: style** | `ob.h.heading.*`, `ob.h.body.*` | [`05_html/typography/style.json`](../../src/lib/themes/05_html/typography/style.json) | The reusable named text styles. |

---

## Units: rem and unitless numbers

Typography tokens use two kinds of values:

| Flavour | Value | Primitives used | Example |
|---|---|---|---|
| **Static** | rem | `ob.p.font_size_rem.*`, `ob.p.line_height_rem.*` | `ob.s.typography.scale.static.font_size.md` is `1rem` in every mode |
| **Dynamic** | unitless number | `ob.p.font_size_unitless.*`, `ob.p.line_height.*` | `ob.s.typography.scale.dynamic.font_size.md` is `14` / `16` / `18` in the ui_scale modes sm / md / lg |

- **rem base:** 1rem is 16px. The base does not change per mode or viewport, so you can convert a rem value to px without a lookup.
- **rem and the user setting:** rem follows the user's browser font-size setting and keeps the design proportions.
- **Dynamic values:** the unitless primitive × the ui_scale typography multiplier (sm 0.875, md 1, lg 1.125), rounded to a whole number with `roundTo(..., 0)`. See [Static and dynamic](#static-and-dynamic).

---

## Primitive layer

The primitive source carries two font-size scales with the same steps (`ob.p.font_size_rem.300` is `1rem`, `ob.p.font_size_unitless.300` is `16`):

| Scale | Path | Used by |
|---|---|---|
| Rem | `ob.p.font_size_rem.*` | The static font sizes (`ob.s.typography.scale.static.font_size.*`) |
| Unitless | `ob.p.font_size_unitless.*` | The dynamic font sizes (`ob.s.typography.scale.dynamic.font_size.*`), multiplied and rounded |

Line height follows the same split: `ob.p.line_height_rem.*` for static tokens, the unitless `ob.p.line_height.*` for dynamic tokens.

Beyond font size, the primitive file holds `font_family`, `font_weight`, `line_height`, `line_height_rem`, `letter_spacing_px`, `paragraph_spacing`, `paragraph_spacing_rem`, `text_decoration` and `text_case`.

> Primitives are atomic and context-agnostic. They must not be consumed directly by components.

---

## Semantic layer: single and grouped

The semantic typography tokens sit in two folders that serve different purposes.

| Folder | Token path segment | Files | Holds |
|---|---|---|---|
| `single/` | `ob.s.typography.scale.*` | `static.json`, `sm.json`, `md.json`, `lg.json` | One property per token (font size, line height, font weight, …). |
| `grouped/` | `ob.s.typography.authoring.*` | `static.json`, `sm.json`, `md.json`, `lg.json` | Composite tokens combining six properties into one `$type: "typography"` value. |

The folder name and the token path segment differ on purpose: `grouped/` describes where the file sits, `authoring` describes what the tokens are for: composing a text style, rather than styling one property of a component.

### Static and dynamic

Each folder splits its tokens into two flavours:

- **`static`**: fixed values (font sizes and line heights in rem). `static.json` carries them, and they do not change when the `ui_scale` mode switches.
- **`dynamic`**: scaled values. `sm.json`, `md.json` and `lg.json` each supply the same token names for their own `ui_scale` mode. Font size and line height are the unitless primitive × `{ob.g.mode_collection.ui_scale.multiplier.typography.<mode>}`, rounded with `roundTo(..., 0)`. Paragraph spacing is computed from the dynamic line height, also with `roundTo(..., 0)`. All other dynamic tokens (font weight, letter spacing, text decoration, spacing) are the same in all three modes.

```json
// 03_semantic/typography/single/md.json: dynamic, multiplier applied
"ob.s.typography.scale.dynamic.font_size.md": {
  "$value": "roundTo({ob.p.font_size_unitless.300} * {ob.g.mode_collection.ui_scale.multiplier.typography.md}, 0)"
}
```

The static counterpart is `ob.s.typography.scale.static.font_size.md` → `{ob.p.font_size_rem.300}` (`1rem`).

See [`../04-modes/03-ui-scale.md`](../04-modes/03-ui-scale.md) for the mode mechanics.

### How grouped tokens reference single tokens

A grouped token references the matching single token of the same flavour. For a dynamic grouped token that means referencing the **already-scaled** single token: the multiplier is applied once, at the single-token level, and is not re-applied here.

```json
// 03_semantic/typography/grouped/md.json
"ob.s.typography.authoring.dynamic.md.normal": {
  "$type": "typography",
  "$value": {
    "fontFamily":       "{ob.s.typography.scale.static.font_family.body}",
    "fontWeight":       "{ob.s.typography.scale.dynamic.font_weight.medium}",
    "fontSize":         "{ob.s.typography.scale.dynamic.font_size.md}",
    "lineHeight":       "{ob.s.typography.scale.dynamic.line_height.md}",
    "letterSpacing":    "{ob.s.typography.scale.dynamic.letter_spacing_px.normal}",
    "paragraphSpacing": "{ob.s.typography.scale.dynamic.paragraph_spacing.md}"
  }
}
```

The static counterpart in `grouped/static.json` has the same shape with `scale.static.*` references throughout.

---

## HTML level: context and style

Two files at the HTML level turn the semantic scale into styles for HTML text elements.

### `context/`: per-element values

`ob.h.typography.context.*` defines font family, font size, font weight, line height, letter spacing, foreground colour, paragraph spacing and surrounding spacing for each of `h1`–`h6`, `body`, `p` and `p_lead`.

Two files supply the same token names for the two typography contexts:

- `interface.json`: tuned for UI controls and labels.
- `prose.json`: tuned for long-form reading.

See [`../04-modes/04-typography-context.md`](../04-modes/04-typography-context.md) for the concrete values and the mode mechanics.

The vertical spacing around these elements comes from the `typography_context` dimension group, not from the typography tokens themselves. See [`00-dimension.md`](00-dimension.md).

### `style.json`: the named text styles

`05_html/typography/style.json` holds the reusable text styles that map to Figma typography styles:

- `ob.h.heading.H1` … `ob.h.heading.H6`
- `ob.h.body.normal`, `ob.h.body.link`, `ob.h.body.strong`, `ob.h.body.lead`

---

## Token resolution flow

Example for a medium `ui_scale`:

1. **Primitive**: `ob.p.font_size_unitless.300` is `16`; `ob.p.font_size_rem.300` is `1rem`.
2. **Semantic (dynamic)**: `ob.s.typography.scale.dynamic.font_size.md` in `single/md.json` is `roundTo(16 × 1, 0)` = `16`.
3. **Semantic (static)**: `ob.s.typography.scale.static.font_size.md` is `1rem` in every mode.
4. **HTML context**: in the interface context, `ob.h.typography.context.h1.font_size` references `ob.s.typography.scale.static.font_size.3xl` directly, because the heading scale is the fixed, non-scaling part.

---

## Two token shapes, chosen by use case

The system uses two different token shapes for typography. The choice is deliberate and depends on where the tokens are consumed.

### A. Composite tokens for text styles

- **Shape**: one token combining font family, font weight, font size, line height, letter spacing and paragraph spacing.
- **Purpose**: map directly onto Figma typography styles, so a designer applies one style and a developer reads one token.
- **Example**: `ob.h.heading.H1` carries the complete definition for that heading level.
- **Location**: `05_html/typography/style.json`, built from `ob.h.typography.context.*`.

### B. Individual property tokens for components

- **Shape**: one token per typography property.
- **Purpose**: give a component control over each property without adding a component-specific text style to Figma.
- **Example shape**: `ob.h.<element>.typography.font_size`, `ob.h.<element>.typography.line_height`.
- **Tier**: tokens for an HTML element belong under `ob.h.*`, not `ob.c.*`, the same as `link`.

### Why both

Headings need Figma typography styles so the design application stays consistent. Component elements need per-property control, and giving each of them a Figma style would fill the file with styles no designer applies on its own. The two shapes answer those two needs.

---

## Related docs

- [`../02-token-tiers/02-primitive.md`](../02-token-tiers/02-primitive.md): Primitive layer architecture
- [`../02-token-tiers/03-semantic.md`](../02-token-tiers/03-semantic.md): Semantic layer architecture
- [`../02-token-tiers/04-component.md`](../02-token-tiers/04-component.md): `ob.c.*` and `ob.h.*` token patterns
- [`00-dimension.md`](00-dimension.md): vertical spacing around typography (`typography_context` group)
- [`../04-modes/03-ui-scale.md`](../04-modes/03-ui-scale.md): UI Scale mode
- [`../04-modes/04-typography-context.md`](../04-modes/04-typography-context.md): Typography context mode
- [`../05-reference/02-token-types.md`](../05-reference/02-token-types.md): `$type` values, including the Tokens Studio typography type
