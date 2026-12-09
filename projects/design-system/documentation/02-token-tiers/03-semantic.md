# Semantic Tokens

Semantic tokens (`ob.s.*`) give primitive values a purpose. They are the bridge between the primitives and the components.

## Semantic Color Tiers: S1, S2 and `ob.s`

Semantic colors have three tiers. Product designers and developers use only `ob.s`.

| Tier | Prefix | Mode collection | What it does | Files in `03_semantic/color/` |
|---|---|---|---|---|
| S1 | `ob.s1` | lightness (light, dark) | Gives each color a light and a dark value from the primitives | `s1_lightness/light.json`, `dark.json` |
| S2 | `ob.s2` | emphasis (high, low) | Picks the high or low emphasis value from S1. Only for the 18 interaction `fg`, `bg` and `border` tokens | `s2_emphasis/high.json`, `low.json` |
| `ob.s` | `ob.s` | none (follows S1 and S2) | The tokens you use | `compiled.json` |

The reference chain:

- Most color tokens: `ob.s` → S1 → primitive
- The 18 interaction `fg`, `bg` and `border` tokens: `ob.s` → S2 → S1 → primitive
- 3 color tokens reference a primitive directly (see [below](#intentional-primitive-bypass-for-static-utility-colors))

The other semantic tokens (dimension, typography, border, shadow, motion) have no S1 or S2 tier. They use `ob.s` only.

## Semantic Token Requirements

1.  **Contextual Naming**: Semantic tokens must be named based on their intended use case, not their value (e.g., `surface-padding`, not `spacing-16px`).

2.  **Consume Primitives**: All semantic tokens **must** reference a primitive token for their value. They should not contain raw, hard-coded values.

3.  **Calculation Layer**: Mode multipliers are applied only in the semantic layer: a primitive is multiplied by a global multiplier. This is how `dynamic` tokens are made.

4.  **Static and Dynamic Variants**:
    *   **`static`**: Tokens that have a fixed value and do not change with global multipliers.
    *   **`dynamic`**: Tokens that scale based on a global multiplier (e.g., `roundTo({ob.p.dimension.px.8} * {ob.g.mode_collection.ui_scale.multiplier.dimension.md}, 0)`).

5.  **Semantic Dimension Structure**: The `ob.s.dimension.dynamic.ui_scale` tokens follow a tiered semantic model to provide clear, intuitive meaning for spacing and sizing: `micro`, `element`, `spacing`, `container`, `layout`, `macro` (plus a `none` tier for zero).

### Examples

#### Do: Create semantic tokens that perform calculations.

The semantic layer is the right place to create dynamic tokens: it multiplies a primitive by a global multiplier and rounds the result.

```json
// In: 03_semantic/dimension/ui_scale/md.json
"spacing": {
  "xs": {
    "px": {
      "$type": "dimension",
      "$value": "roundTo({ob.p.dimension.px.16} * {ob.g.mode_collection.ui_scale.multiplier.dimension.md}, 0)"
    }
  }
}
```

#### Don't: Create semantic tokens that reference non-existent primitives.

The primitive `px` scale has no step `100`. A reference to `ob.p.dimension.px.100` is a broken reference.

```json
// In: 03_semantic/dimension/ui_scale/static.json
// WRONG: ".100" is not a step of the primitive px scale
"element": {
  "xs": {
    "px": {
      "$type": "dimension",
      "$value": "{ob.p.dimension.px.100}"
    }
  }
}
```

### Intentional Primitive Bypass for Static Utility Colors

Three `ob.s` color tokens in `compiled.json` reference a primitive directly. They skip S1 and S2:

- `ob.s.color.brand.1` → `ob.p.color.basic.federal_red`
- `ob.s.color.brand.2` → `ob.p.color.basic.white`
- `ob.s.color.neutral.no_color` → `ob.p.color.basic.transparent`

Their value is the same in all modes (light/dark, high/low emphasis). A route through S1 and S2 would add steps with no benefit.

```json
// In: 03_semantic/color/compiled.json
// Transparent is always transparent: no mode changes it
"no_color": {
  "$type": "color",
  "$value": "{ob.p.color.basic.transparent}"
}
```

This pattern is the **exception**, not the rule. All other `ob.s` color tokens follow the chain through S1 (and S2 for the 18 interaction tokens). One token, `ob.s.color.navigation.border.enabled`, reuses `ob.s.color.neutral.no_color`.

The shadow tokens (`ob.s.shadow.*`) also use primitive colors directly. See [Shadow Tokens](../03-token-categories/04-shadow.md).

### Element-Type Splits at ob.s

At ob.s, color tokens are named not only by state but also by the **element type** they color (`fg`, `bg`, `border`, etc.). When a single interaction state affects multiple element types that may resolve to different colors, each element type **must have its own token**, even if the values are the same today.

The main example is a navigation or segmented-button indicator, where the interaction color category separates by element type at the top level of each scale:

- `ob.s.color.interaction.border.strong.*`: the indicator element (underline, active border)
- `ob.s.color.interaction.fg.contrast_high.*`: the label text color

These cannot share one token because:
1. **Semantic correctness**: `fg` means text and icon. Using it on a border element makes the name wrong.
2. **Independent values**: the indicator often carries a saturated accent color, while the label may stay monochrome. A single token cannot hold two different resolved values.

### Choosing the Right Contrast Level

Several contrast levels are provided on purpose to give teams design flexibility. Different surfaces and contexts need different contrast decisions. A single level would force too much or too little contrast everywhere.

Not every primitive shade is available as a semantic token. Shades that would produce clearly unreadable pairings are left out on purpose. This limits the palette to meaningful combinations, while still leaving room for intentional contrast decisions.

Choosing between the available levels involves a trade-off between two competing properties:

**Luminance contrast**: how readable text or icons are against the surface. Higher contrast levels improve legibility and accessibility.

**Chromatic salience**: how strongly the hue communicates its category. Saturated, mid-range colors carry the most recognizable signal (e.g., the immediate "this is red = error" read). Pushing luminance to its maximum desaturates the hue, weakening the categorical color signal.

The general selection heuristic:

| Contrast level | Favors | Typical use |
|---|---|---|
| `contrast_highest` | Legibility | Large text surfaces, body content on status backgrounds |
| `contrast_high` | Balance | Standard status containers, primary status text |
| `contrast_medium` | Balance | Secondary labels, supporting text, subtle surfaces |
| `contrast_low` | Chroma / scannability | Compact elements where instant category recognition matters more than readability |

Avoid `contrast_highest` on backgrounds where instant hue recognition is critical: the highest contrast reduces chroma and weakens the categorical status signal. Prefer `contrast_high` or `contrast_medium` for surfaces where the hue itself must be immediately scannable.

Check each foreground/background pair on the color contrast pairing pages in the Figma file.
