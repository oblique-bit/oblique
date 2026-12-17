# Primitive Colors

**About this document:** This document defines the primitive colors of the Oblique Next Design System and the role of each color family. It is based on the token file `src/lib/themes/02_primitive/color.json`.

**Scope:** Base primitive color tokens that serve as the foundation for all semantic color tokens.

---

## Primitive Color Architecture

Primitive colors are the base color values. They are the same in every mode. Semantic tokens reference them; components do not.

**Source:** Most scales come from the Design system for the Swiss Confederation (Bundeskanzlei). Oblique adds its own primitive colors where federal applications need them.

### Primitive Token Structure
```
ob.p.color.{family}.{shade}
```

**Examples:**
- `ob.p.color.red.500` (scale colors with numbered shades)
- `ob.p.color.basic.white` (basic colors with named values)

### File Organization
```
src/lib/themes/02_primitive/color.json
```

All primitive colors are in this one file.

### Token Resolution Flow

S1 (lightness) references the primitive colors, and `ob.s` references S1 (through S2 for the interaction `fg`, `bg` and `border` tokens). Three `ob.s` tokens reference a primitive directly: `ob.s.color.brand.1`, `ob.s.color.brand.2` and `ob.s.color.neutral.no_color`.

---

## Color Families

### Scale Colors (shades 50 to 900)
- **From the Design system for the Swiss Confederation:** red, cobalt, orange, yellow, green, teal, indigo, purple, pink, blue
- **Custom (created by the Oblique team):** steelblue

### Basic Colors
- **basic.white**: Pure white (#ffffff)
- **basic.federal_red**: Swiss federal red (#ff0000), the brand color set by the Federal Chancellery
- **basic.transparent**: Fully transparent

### Alpha Variations
- **cobalt_alpha**: cobalt.900 with an opacity of 0.05 (shade 50) to 0.9 (shade 900)
- **white_alpha**: basic.white with an opacity of 0.05 (shade 50) to 0.9 (shade 900)

---

## Primitive Color Roles

The `$description` of each primitive color token starts with its role. The role says if semantic tokens already use the color, and how.

| Role | Meaning |
|---|---|
| **Exclusive** | Reserved for one semantic meaning. Do not use it in other semantic contexts. |
| **Shared** | Used by more than one semantic group. |
| **Free** | No exclusive system assignment. Available through `ob.s.color.free.<hue>`. |
| **Unassigned** | Not used by any semantic token. |

### Role per Family

| Family | Shades | Role | Used by |
|---|---|---|---|
| **red** | 50-900 | Shared | Critical and fatal status, navigation borders |
| **orange** | 200 | Shared | Attention status, foreground of free yellow |
| | all other shades | Exclusive | Attention status |
| **green** | 50-900 | Exclusive | Resolved status |
| **blue** | 50-900 | Exclusive | Info status |
| **steelblue** | 50-900 | Exclusive | Interaction with high emphasis |
| **purple** | 400, 500 | Exclusive | Focus ring (the two shades swap between light and dark mode) |
| | 300, 600 | Exclusive | Reserved neighbors of the focus ring shades |
| | 50-200, 700-900 | Unassigned | Not used by any semantic token |
| **cobalt** | 50-900 | Shared | Core neutral scale: neutral, interaction, navigation and free cobalt tokens |
| **indigo** | 50-200, 700-900 | Shared | Visited links, free indigo |
| | 300-600 | Free | `ob.s.color.free.indigo` |
| **yellow** | 50-900 | Free | `ob.s.color.free.yellow` |
| **teal** | 50-900 | Free | `ob.s.color.free.teal` |
| **pink** | 50-900 | Free | `ob.s.color.free.pink` |
| **basic** | white | Shared | Backgrounds, foregrounds and borders in all families |
| | federal_red | Shared | Brand (`ob.s.color.brand.1`), navigation brand border |
| | transparent | Shared | `ob.s.color.neutral.no_color` |
| **cobalt_alpha** | 50-900 | Shared | Disabled states, overlays, shadows |
| **white_alpha** | 50-900 | Shared | Disabled states, white overlays |

---

## Usage Guidelines

- **Never use a primitive color directly** in a component or application. Always go through the semantic layer (see [Token Reference Pattern](../../02-token-tiers/04-component.md#token-reference-pattern)).
- **Exclusive and Shared colors carry meaning.** Using them for decoration or for another meaning breaks what users expect.
- **Need a color for a meaning of your project?** Use the free colors:

```
ob.s.color.free.{cobalt|indigo|pink|teal|yellow}.{fg|bg}.{contrast_low|contrast_medium|contrast_high|contrast_highest}.{inversity_normal|inversity_flipped}
```

- `free` colors carry **no meaning in the design system**. A project can take one of them for its own meaning, for example a status of its own. Do not use them to replace the five system statuses or the interaction colors. Each project gives a free color its own meaning. See [Free Colors](08-semantic-free.md).
- If the five free colors do not cover a real new need, this is a decision for the token architecture. Do not work around it with `ob.p.color.*`.

### Example: application-specific accent

```json
{
  "ob.c.{component}.color.bg.default": {
    "$value": "{ob.s.color.free.teal.bg.contrast_medium.inversity_normal}",
    "$description": "Application-defined accent color. Teal has no fixed system meaning."
  }
}
```

For guidance on decorative vs semantic color use, see [Color Tokens](00-overview.md).
