# Border Tokens

> Semantic border tokens: border radius, border width, outline offset and the border shorthand (focus ring).
>
> *(Summarised from `ob.s.border_radius.token_family_docs.description` in [`03_semantic/border.json`](../../src/lib/themes/03_semantic/border.json). The node sits under `border_radius` but describes the whole file.)*

## At a glance

| Layer | Path | Source files | Purpose |
|---|---|---|---|
| **Primitive** | *(none)* | *(none)* | There is no `ob.p.border.*` file. Lengths come from `ob.p.dimension.px.*`; the focus-ring colour comes from the semantic colour chain. |
| **Semantic** | `ob.s.border_radius.*`, `ob.s.border_width.*`, `ob.s.outline_offset.*`, `ob.s.border.focus_ring.*` | [`03_semantic/border.json`](../../src/lib/themes/03_semantic/border.json) | 4 groups, 20 tokens: 18 scalars + 2 composites. |
| **Component** | *(none)* | *(none)* | See below. |

**No other token file references the border tokens in this preview.** The only references are inside `border.json`: the two focus-ring composites use `ob.s.border_width.md`.

The 18 scalar tokens are Number variables in Figma. The 2 composite `border` tokens are not: Figma has no composite border variable, and Tokens Studio creates no style for them. They exist in the token JSON only. See [`../05-reference/02-token-types.md`](../05-reference/02-token-types.md).

---

## No primitive tier

Border is a **derived** category. Every length alias points straight at the shared dimension primitives:

```
ob.s.border_radius.md   → {ob.p.dimension.px.2}
ob.s.border_width.md    → {ob.p.dimension.px.3}
ob.s.outline_offset.sm  → {ob.p.dimension.px.2}
```

There is deliberately no parallel `ob.p.border.*` scale to keep in sync. The only non-dimension input is the focus-ring colour, which comes from the semantic colour layer.

---

## The four groups

| Group | Path | `$type` | Tokens | Resolves to |
|---|---|---|---|---|
| Radius | `ob.s.border_radius.<size>` | `borderRadius` | 5 | `ob.p.dimension.px.*` |
| Width | `ob.s.border_width.<size>` | `borderWidth` | 8 | `ob.p.dimension.px.*` |
| Outline offset | `ob.s.outline_offset.<size>` | `dimension` | 5 | `ob.p.dimension.px.*` |
| Focus ring | `ob.s.border.focus_ring.<inversity>` | `border` | 2 | composite (see below) |

`borderRadius` and `borderWidth` are Tokens Studio unofficial types that convert to `dimension` on export. `outline_offset` already uses the official `dimension` type.

---

## `border_radius`: 5 sizes

| Token | Primitive | Value |
|---|---|---|
| `none` | `ob.p.dimension.px.0` | `0` |
| `sm` | `ob.p.dimension.px.1` | `1px` |
| `md` | `ob.p.dimension.px.2` | `2px` |
| `lg` | `ob.p.dimension.px.4` | `4px` |
| `rounded` | `ob.p.dimension.px.9999` | full rounding |

`rounded` is the full-rounding step (pill shapes and circles). The primitive's own `$description` reads "Maximum value for full rounding".

None of the radius tokens carry an individual `$description`; the file relies on the family description quoted at the top of this page.

---

## `border_width`: 8 sizes

| Token | Primitive | Value |
|---|---|---|
| `none` | `ob.p.dimension.px.0` | `0` |
| `xs` | `ob.p.dimension.px.1` | `1px` |
| `sm` | `ob.p.dimension.px.2` | `2px` |
| `md` | `ob.p.dimension.px.3` | `3px` |
| `lg` | `ob.p.dimension.px.4` | `4px` |
| `xl` | `ob.p.dimension.px.8` | `8px` |
| `2xl` | `ob.p.dimension.px.12` | `12px` |
| `3xl` | `ob.p.dimension.px.16` | `16px` |

The scale runs from a hairline to a heavy block edge. `md` (3px) is the width the focus ring composites reference.

The JSON orders `none` last, after `3xl`; the table above is sorted by magnitude for reading.

Border widths are a documented `.px` case: they must stay crisp and are not scaled to `.rem`. See the [px vs rem rule](../05-reference/01-token-usage-guide.md#px-vs-rem--which-unit-when-building-a-component) in the token usage guide.

---

## `outline_offset`: 5 sizes

The gap between an outline and the element edge. This is the only group in the file whose tokens each carry their own `$description`.

| Token | Primitive | Value | `$description` |
|---|---|---|---|
| `none` | `ob.p.dimension.px.0` | `0` | No outline offset - outline directly touches element boundary |
| `xs` | `ob.p.dimension.px.1` | `1px` | Minimal outline offset for tight spacing requirements |
| `sm` | `ob.p.dimension.px.2` | `2px` | Small outline offset for standard interactive elements |
| `md` | `ob.p.dimension.px.3` | `3px` | Medium outline offset for buttons and larger interactive elements |
| `lg` | `ob.p.dimension.px.4` | `4px` | Large outline offset for prominent interactive elements |

---

## `border.focus_ring`: 2 composites

The only composite tokens in the file. Each bundles colour, width and style into one `$type: "border"` value. It is meant for the `outline` of a focused element.

```json
"ob.s.border.focus_ring.inversity_normal": {
  "$type": "border",
  "$value": {
    "color": "{ob.s.color.interaction.focus_ring.inversity_normal}",
    "width": "{ob.s.border_width.md}",
    "style": "solid"
  }
}
```

| Token | Colour reference | Width | Style |
|---|---|---|---|
| `inversity_normal` | `ob.s.color.interaction.focus_ring.inversity_normal` | `ob.s.border_width.md` (3px) | `solid` |
| `inversity_flipped` | `ob.s.color.interaction.focus_ring.inversity_flipped` | `ob.s.border_width.md` (3px) | `solid` |

### Reference chain

The width stays inside the border category; the colour leaves it and walks the semantic colour chain:

```
ob.s.border.focus_ring.inversity_normal
  ├── width → ob.s.border_width.md → ob.p.dimension.px.3
  ├── style → "solid" (literal, no token)
  └── color → ob.s.color.interaction.focus_ring.inversity_normal
                → ob.s1.color.interaction.focus_ring.inversity_normal
                  → ob.p.color.purple.*
```

`style` is the one value in the whole category with no token behind it. Figma cannot bind a border style to a variable either, so there is nothing to gain from tokenising it.

---

## Inversity

`inversity_normal` / `inversity_flipped` is a **flat key segment, not a mode**. A component can need both values at the same time (a flipped element nested inside a normal surface), and a mode has only one active value at a time. Inversity is a designer's decision at the component level, not a user preference. See [Inversity: Component-Level Contrast Inversion](../02-token-tiers/04-component.md#inversity-component-level-contrast-inversion).

| Segment | Meaning |
|---|---|
| `inversity_normal` | Standard surface. The default. |
| `inversity_flipped` | Inverse surface. |

The two focus-ring variants are the border category's only use of the segment. Radius, width and outline offset have no inversity split, because a length does not change with the surface it sits on.

### Inversity and lightness are different axes

The inversity segment picks **which** of the two focus-ring colours a component uses. The `lightness` mode decides **what each one resolves to**, one layer down in the colour chain (S1):

| Token | `light` | `dark` |
|---|---|---|
| `inversity_normal` | `ob.p.color.purple.500` | `ob.p.color.purple.400` |
| `inversity_flipped` | `ob.p.color.purple.400` | `ob.p.color.purple.500` |

Only the colour changes with the mode. Width and style stay the same.

---

## Naming conventions

```
ob.s.border_radius.<size>
ob.s.border_width.<size>
ob.s.outline_offset.<size>
ob.s.border.focus_ring.<inversity>
```

The category spans four sibling top-level keys rather than one `border` tree: three compound property segments (`border_radius`, `border_width`, `outline_offset`) and one nested path (`border.focus_ring`). `border_radius` is listed among the property compounds in [`../01-introduction/02-naming.md`](../01-introduction/02-naming.md).

- `<size>` ∈ `none, xs, sm, md, lg, xl, 2xl, 3xl`: the subset differs per group (see the tables above)
- `<inversity>` ∈ `inversity_normal | inversity_flipped`

---

## Related docs

- [`../02-token-tiers/03-semantic.md`](../02-token-tiers/03-semantic.md): Semantic layer architecture
- [`../02-token-tiers/04-component.md`](../02-token-tiers/04-component.md): Inversity, and the `ob.c.*` / `ob.h.*` patterns
- [`00-dimension.md`](00-dimension.md): the `ob.p.dimension.px.*` scale every border length resolves to
- [`colors/06-semantic-interaction.md`](colors/06-semantic-interaction.md): the focus-ring colour tokens and their use in interactive components
- [`../05-reference/02-token-types.md`](../05-reference/02-token-types.md): `borderRadius`, `borderWidth` and the `border` composite's Figma export behaviour
- [`../05-reference/01-token-usage-guide.md`](../05-reference/01-token-usage-guide.md): which token to reach for, and the px vs rem rule
