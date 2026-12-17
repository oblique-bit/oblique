# Primitive Token Architecture

This page describes the primitive tokens (`ob.p.*`) of the Oblique Next Design System. They are the base values for all other token tiers.

## Guiding Principles

1.  **Clarity over Brevity**: Token names and structures should be self-explanatory.
2.  **Strict Tiering**: Primitives are context-free base values. They should not be used directly in components.
3.  **Unit in the Name**: Where units differ, the group name says the unit, e.g. `ob.p.dimension.px`, `ob.p.font_size_rem`, `ob.p.font_size_unitless`.
4.  **Flexibility**: The system supports both fluid (`rem`) and absolute (`px`) units for different layout and component needs.
5.  **Scalability**: New tokens and scales can be added without large refactoring.

---

## Core Primitive Files

The primitive tier has five files in `02_primitive/`:

| File | Holds | Example tokens |
|---|---|---|
| `color.json` | 11 color palettes with steps 50 to 900, 2 alpha palettes (`cobalt_alpha`, `white_alpha`) and 3 basic colors (`white`, `federal_red`, `transparent`) | `ob.p.color.cobalt.500`, `ob.p.color.basic.federal_red` |
| `dimension.json` | One flat `px` scale | `ob.p.dimension.px.8` |
| `motion.json` | Durations and easing curves | `ob.p.motion.duration.fast` (100ms), `ob.p.motion.easing.ease_out` |
| `number.json` | Unitless numbers: percentage, line height, letter spacing, infinity | `ob.p.number.line_height.base` (1.5) |
| `typography.json` | Font families, font sizes, font weights, line heights, letter spacing, paragraph spacing, text case, text decoration | `ob.p.font_family.sans`, `ob.p.font_size_unitless.300`, `ob.p.font_weight.600` |

More details: [Primitive Colors](../03-token-categories/colors/01-primitive.md), [Typography Tokens](../03-token-categories/01-typography.md), [Motion Tokens](../03-token-categories/02-motion.md).

### 1. `02_primitive/dimension.json`

This file is the source of truth for dimension values such as spacing, sizes and border widths.

-   **Purpose**: One flat scale of pixel values for semantic tokens.
-   **Structure**:
    -   One `px` key holding a flat list of tokens.
    -   Values are unitless numbers (`$type: "number"`). For example, the token for `8px` has `"$value": "8"`, not `"8px"`. The semantic token that uses the value adds the unit.
-   **Naming Convention**:
    -   The key of each token is the pixel value. For example, the token for `8px` is named `"8"`.
    -   **Example**: `{ "ob": { "p": { "dimension": { "px": { "8": { "$type": "number", "$value": "8" } } } } } }`
-   **Steps**: `0`, `1`, `2`, `3`, `4`, `6`, `8`, `10`, `12`, `16`, `20`, `24`, `28`, `32`, `36`, `40`, `48`, `56`, `64`, `80`, `96`, `128`, `160`, `192`, `256`, `320`.
-   **Full rounding**: `ob.p.dimension.px.9999` is a special step for full rounding. `ob.s.border_radius.rounded` uses it.

#### There is no parallel `rem` dimension scale

The dimension primitives store one `px` scale only. The semantic tier computes `rem` from the `px` value (`{...px} / 16 * 1rem`). It is not stored as a separate primitive. See [Dimension Tokens](../03-token-categories/00-dimension.md) for the semantic tier.

-   **`px` (Absolute Scale)**: Pixel units. They do not scale with the user's browser font size. Use them for elements with a fixed size, such as borders, fine lines or icons where pixel-perfect rendering is critical.
-   **`rem` (Fluid Scale)**: Units relative to the font size of the root `<html>` element. Components and layouts scale with the user's settings, which is important for accessibility. The semantic tier computes `rem` from `px`, so the two units always stay in sync.

The typography primitives are different: they have their own `rem` groups (`ob.p.font_size_rem`, `ob.p.line_height_rem`, `ob.p.paragraph_spacing_rem`).

### 2. `02_primitive/number.json`

This file holds **unitless** numbers.

-   **`percentage`**: `ob.p.number.percentage.50`, `ob.p.number.percentage.100`.
-   **`line_height`**: unitless ratios, e.g. `ob.p.number.line_height.base` = `1.5`.
-   **`letter_spacing`**: percent values for Figma, e.g. `ob.p.number.letter_spacing.tight` = `-2` (-2%).
-   **`infinity`**: `ob.p.number.infinity` = `9999`, a large number for pill or circle shapes.

Typography tokens use the typography primitives (`ob.p.line_height.*`, `ob.p.letter_spacing_px.*`), not these numbers.

---

## Scaling and Modes

-   **Dynamic Scaling**: Dynamic semantic tokens (e.g. `ob.s.dimension.dynamic.ui_scale.spacing.sm.px`) get a different size per mode (`sm`, `md`, `lg`). They multiply a primitive by a multiplier (`ob.g.mode_collection.ui_scale.multiplier.dimension.*`) and round the result: `roundTo(..., 0)`.
-   **Static Tokens**: Static semantic tokens (e.g. `ob.s.border_width.md`) reference primitives directly, without a multiplier. They stay the same in all modes.
-   **Unit Choice**: The choice between the `px` primitive and a computed `rem` value is made at the **semantic token level**. For example, the system can define that paddings are fluid (`rem`) while border widths are absolute (`px`).

## Primitive Token Requirements

Primitive tokens are the context-free base values of the design system.

1.  **Single Source of Truth**: Primitives are the single source of truth for all visual design values (e.g. colors, dimensions, fonts).
2.  **Context-Free**: Primitive tokens are named after their value, not their use case (e.g. `ob.p.color.blue.500`, not `primary-color`).
3.  **Dimension Scale**: The dimension scale covers the full range, from hairlines to large containers:
    *   **Fine details**: `1`, `2`, `3` for borders, dividers and micro spacing.
    *   **Small steps**: `4`, `6`, `8`, `10`, `12`.
    *   **4px steps**: `16` to `40`.
    *   **Larger steps**: `48`, `56`, `64`, `80`, `96`, `128`, `160`, `192`, `256`, `320` for containers and page layouts.

## Example Workflow

1.  **Need**: A component needs a `16px` padding.
2.  **Semantic Definition**: The semantic token `ob.s.dimension.static.ui_scale.spacing.xs.rem` provides it.
3.  **Primitive Reference**: This semantic token computes the `rem` value from its `px` sibling token: `{ob.s.dimension.static.ui_scale.spacing.xs.px} / 16 * 1rem`. The `.px` token references `{ob.p.dimension.px.16}`.
4.  **Component Usage**: The component uses the semantic token, never the primitive.

---

### Examples

#### Do: Name primitive `px` tokens after their exact pixel value.

The primitive `px` scale is a flat list named by value.

```json
// In: 02_primitive/dimension.json
"8": {
  "$type": "number",
  "$value": "8"
}
```

#### Don't: Use a t-shirt scale in the primitive `px` scale.

The primitive tier holds one flat `px` scale named by pixel value. Do not rename it to a t-shirt scale (`sm`, `md`, `lg`): t-shirt names belong to the semantic tier.

```json
// In: 02_primitive/dimension.json
// WRONG: t-shirt naming hides the actual pixel value
"sm": {
  "$type": "number",
  "$value": "8"
}
```
