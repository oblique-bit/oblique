# Brand Colors Documentation

**About this document:** This document defines the brand color tokens of the Oblique Next Design System.

---

## Brand Tokens

| Token | Value | Use |
|---|---|---|
| `ob.s.color.brand.1` | `{ob.p.color.basic.federal_red}` (#ff0000) | Federal identity color (Bundesrot): brand accent in navigation active states and primary brand elements |
| `ob.s.color.brand.2` | `{ob.p.color.basic.white}` (#ffffff) | Second federal color: white, so that the cross does not turn black in dark mode |

- **Static**: Both tokens point straight to a primitive. They are the same in light and dark mode. They have no emphasis or inversity variants.
- **Numbering**: The numbering starts at 1 to support setups with more than one brand.
- **File**: `src/lib/themes/03_semantic/color/compiled.json`

## Usage Guidelines

1. **Use sparingly**: Brand color should accent, not dominate.
2. **Use the semantic token**: Always reference `ob.s.color.brand.*`, never the primitive.
3. **Not for states**: Do not use brand color for interactive states or status feedback. Use the interaction or status tokens instead.
4. **Navigation**: The selected and pressed navigation border already uses federal red through `ob.s.color.navigation.border.selected` and `ob.s.color.navigation.border.pressed`.

## Contrast

Measured contrast of federal red (#ff0000):

| Background | Ratio |
|---|---|
| White (#ffffff), `ob.s.color.neutral.bg.contrast_highest` in light mode | 4.0:1 |
| cobalt.800 (#1c2834), `ob.s.color.neutral.bg.contrast_highest` in dark mode | 3.7:1 |

Federal red does not reach 4.5:1, the minimum contrast for normal-size text. Do not use it for normal-size text. Check each foreground/background pair on the color contrast pairing pages in the Figma file.
