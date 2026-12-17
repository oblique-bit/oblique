# Interaction Colors Documentation

Interaction colors are for interactive elements: buttons, links, form controls and other focusable elements. They cover the resting look, hover and active feedback, visited links, the disabled look and the focus ring.

- Do not use them for static decoration.
- Do not use them to communicate status: use the [status colors](07-semantic-status.md).

## Modes and reference chain

Use the `ob.s` tokens only. Two modes apply:

- **Lightness** (light, dark): all interaction tokens.
- **Emphasis** (high, low): only the 18 `fg`, `bg` and `border` tokens. `high` (base mode) is saturated steel blue, for content areas, forms and primary actions. `low` is near-neutral cobalt, for passive zones such as headers, footers and sidebars.

The chain behind the `ob.s` tokens:

- `fg`, `bg`, `border`: `ob.s` -> S2 (`ob.s2`, emphasis high/low) -> S1 (`ob.s1`, lightness light/dark) -> primitive (`ob.p.color...`).
- `emphasis_none`, `visited`, `focus_ring`: `ob.s` -> S1 -> primitive. The emphasis mode never reaches them.

In Figma, set the mode on a frame. Later, in code, the classes `.ob-lightness-dark` and `.ob-emphasis-low` activate the modes. Light and high are the base modes and have no class. More in [Emphasis Mode](../../04-modes/02-emphasis.md) and [Lightness Mode](../../04-modes/01-lightness.md).

## Token structure

| Group | Pattern | Emphasis mode |
|---|---|---|
| Foreground | `ob.s.color.interaction.fg.<contrast>.<inversity>` | yes |
| Background | `ob.s.color.interaction.bg.<contrast>.<inversity>` | yes |
| Border | `ob.s.color.interaction.border.<strength>.<inversity>` | yes |
| No emphasis | `ob.s.color.interaction.emphasis_none.<group>...` | no |
| Visited | `ob.s.color.interaction.visited.fg.<contrast>.<inversity>` | no |
| Focus ring | `ob.s.color.interaction.focus_ring.<inversity>` | no |

- `<contrast>`: `contrast_high`, `contrast_medium`, `contrast_low`. `<strength>`: `strong`, `medium`, `subtle`.
- `<inversity>`: `inversity_normal` is the standard surface of the current lightness mode. `inversity_flipped` is an inverse surface inside the same lightness mode, for example a dark band on a light page. Inversity is not dark mode.

## States

The token JSON has no separate token for hover or active. A state uses another contrast step of the same group.

| State | Tokens |
|---|---|
| Enabled, hover, active | A contrast step of `fg`, `bg` or `border`. Example, the HTML link: `ob.h.link.color.default` uses `fg.contrast_medium`, `ob.h.link.color.hover` uses `fg.contrast_low`, `ob.h.link.color.active` uses `fg.contrast_high`. |
| Visited | `ob.s.color.interaction.visited.fg...` (indigo). `ob.h.link.color.visited` uses `visited.fg.contrast_low`. |
| Disabled | `ob.s.color.interaction.emphasis_none.fg_disabled...` and `...emphasis_none.bg_disabled...` (`solid` and `opacity`). |
| Focus | `ob.s.color.interaction.focus_ring.<inversity>` (purple) is the ring color. The complete focus ring (color, width, style) is `ob.s.border.focus_ring.<inversity>`: see [Border Tokens](../03-border.md). |

## No emphasis: `emphasis_none`

`emphasis_none` has no S2 entry, so it looks the same in high and low emphasis. Use it for the disabled look and for neutral interactive surfaces: cards, table rows, menu items and tags that need hover and active feedback but no emphasis. Disabled is not low emphasis. The `emphasis_none` tokens are separate from emphasis low, but today they have the same values.

## Values

Each table lists the `ob.s` tokens and the primitive each token resolves to. The tables are built from the token JSON.

### Foreground, background and border (emphasis mode)

| Token | High, light | High, dark | Low, light | Low, dark |
|---|---|---|---|---|
| `ob.s.color.interaction.fg.contrast_high.inversity_normal` | `ob.p.color.steelblue.800` | `ob.p.color.basic.white` | `ob.p.color.cobalt.800` | `ob.p.color.cobalt.50` |
| `ob.s.color.interaction.fg.contrast_high.inversity_flipped` | `ob.p.color.basic.white` | `ob.p.color.steelblue.800` | `ob.p.color.cobalt.50` | `ob.p.color.cobalt.800` |
| `ob.s.color.interaction.fg.contrast_medium.inversity_normal` | `ob.p.color.steelblue.700` | `ob.p.color.steelblue.50` | `ob.p.color.cobalt.700` | `ob.p.color.cobalt.100` |
| `ob.s.color.interaction.fg.contrast_medium.inversity_flipped` | `ob.p.color.steelblue.50` | `ob.p.color.steelblue.700` | `ob.p.color.cobalt.100` | `ob.p.color.cobalt.700` |
| `ob.s.color.interaction.fg.contrast_low.inversity_normal` | `ob.p.color.steelblue.600` | `ob.p.color.steelblue.100` | `ob.p.color.cobalt.600` | `ob.p.color.cobalt.200` |
| `ob.s.color.interaction.fg.contrast_low.inversity_flipped` | `ob.p.color.steelblue.100` | `ob.p.color.steelblue.600` | `ob.p.color.cobalt.200` | `ob.p.color.cobalt.600` |
| `ob.s.color.interaction.bg.contrast_high.inversity_normal` | `ob.p.color.steelblue.200` | `ob.p.color.steelblue.800` | `ob.p.color.cobalt.200` | `ob.p.color.cobalt.700` |
| `ob.s.color.interaction.bg.contrast_high.inversity_flipped` | `ob.p.color.steelblue.800` | `ob.p.color.steelblue.200` | `ob.p.color.cobalt.700` | `ob.p.color.cobalt.200` |
| `ob.s.color.interaction.bg.contrast_medium.inversity_normal` | `ob.p.color.steelblue.100` | `ob.p.color.steelblue.700` | `ob.p.color.cobalt.100` | `ob.p.color.cobalt.600` |
| `ob.s.color.interaction.bg.contrast_medium.inversity_flipped` | `ob.p.color.steelblue.700` | `ob.p.color.steelblue.100` | `ob.p.color.cobalt.600` | `ob.p.color.cobalt.100` |
| `ob.s.color.interaction.bg.contrast_low.inversity_normal` | `ob.p.color.steelblue.50` | `ob.p.color.steelblue.600` | `ob.p.color.cobalt.50` | `ob.p.color.cobalt.500` |
| `ob.s.color.interaction.bg.contrast_low.inversity_flipped` | `ob.p.color.steelblue.600` | `ob.p.color.steelblue.50` | `ob.p.color.cobalt.500` | `ob.p.color.cobalt.50` |
| `ob.s.color.interaction.border.strong.inversity_normal` | `ob.p.color.steelblue.700` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` | `ob.p.color.cobalt.50` |
| `ob.s.color.interaction.border.strong.inversity_flipped` | `ob.p.color.basic.white` | `ob.p.color.steelblue.700` | `ob.p.color.cobalt.50` | `ob.p.color.cobalt.900` |
| `ob.s.color.interaction.border.medium.inversity_normal` | `ob.p.color.steelblue.600` | `ob.p.color.steelblue.100` | `ob.p.color.cobalt.800` | `ob.p.color.cobalt.100` |
| `ob.s.color.interaction.border.medium.inversity_flipped` | `ob.p.color.steelblue.100` | `ob.p.color.steelblue.600` | `ob.p.color.cobalt.100` | `ob.p.color.cobalt.800` |
| `ob.s.color.interaction.border.subtle.inversity_normal` | `ob.p.color.steelblue.500` | `ob.p.color.steelblue.200` | `ob.p.color.cobalt.700` | `ob.p.color.cobalt.200` |
| `ob.s.color.interaction.border.subtle.inversity_flipped` | `ob.p.color.steelblue.200` | `ob.p.color.steelblue.500` | `ob.p.color.cobalt.200` | `ob.p.color.cobalt.700` |

### No emphasis (`emphasis_none`)

| Token | Light | Dark |
|---|---|---|
| `ob.s.color.interaction.emphasis_none.bg.contrast_high.inversity_normal` | `ob.p.color.cobalt.200` | `ob.p.color.cobalt.700` |
| `ob.s.color.interaction.emphasis_none.bg.contrast_high.inversity_flipped` | `ob.p.color.cobalt.700` | `ob.p.color.cobalt.200` |
| `ob.s.color.interaction.emphasis_none.bg.contrast_medium.inversity_normal` | `ob.p.color.cobalt.100` | `ob.p.color.cobalt.600` |
| `ob.s.color.interaction.emphasis_none.bg.contrast_medium.inversity_flipped` | `ob.p.color.cobalt.600` | `ob.p.color.cobalt.100` |
| `ob.s.color.interaction.emphasis_none.bg.contrast_low.inversity_normal` | `ob.p.color.cobalt.50` | `ob.p.color.cobalt.500` |
| `ob.s.color.interaction.emphasis_none.bg.contrast_low.inversity_flipped` | `ob.p.color.cobalt.500` | `ob.p.color.cobalt.50` |
| `ob.s.color.interaction.emphasis_none.fg.contrast_high.inversity_normal` | `ob.p.color.cobalt.800` | `ob.p.color.cobalt.50` |
| `ob.s.color.interaction.emphasis_none.fg.contrast_high.inversity_flipped` | `ob.p.color.cobalt.50` | `ob.p.color.cobalt.800` |
| `ob.s.color.interaction.emphasis_none.fg.contrast_medium.inversity_normal` | `ob.p.color.cobalt.700` | `ob.p.color.cobalt.100` |
| `ob.s.color.interaction.emphasis_none.fg.contrast_medium.inversity_flipped` | `ob.p.color.cobalt.100` | `ob.p.color.cobalt.700` |
| `ob.s.color.interaction.emphasis_none.fg.contrast_low.inversity_normal` | `ob.p.color.cobalt.600` | `ob.p.color.cobalt.200` |
| `ob.s.color.interaction.emphasis_none.fg.contrast_low.inversity_flipped` | `ob.p.color.cobalt.200` | `ob.p.color.cobalt.600` |
| `ob.s.color.interaction.emphasis_none.border.strong.inversity_normal` | `ob.p.color.cobalt.900` | `ob.p.color.cobalt.50` |
| `ob.s.color.interaction.emphasis_none.border.strong.inversity_flipped` | `ob.p.color.cobalt.50` | `ob.p.color.cobalt.900` |
| `ob.s.color.interaction.emphasis_none.border.medium.inversity_normal` | `ob.p.color.cobalt.800` | `ob.p.color.cobalt.100` |
| `ob.s.color.interaction.emphasis_none.border.medium.inversity_flipped` | `ob.p.color.cobalt.100` | `ob.p.color.cobalt.800` |
| `ob.s.color.interaction.emphasis_none.border.subtle.inversity_normal` | `ob.p.color.cobalt.700` | `ob.p.color.cobalt.200` |
| `ob.s.color.interaction.emphasis_none.border.subtle.inversity_flipped` | `ob.p.color.cobalt.200` | `ob.p.color.cobalt.700` |
| `ob.s.color.interaction.emphasis_none.fg_disabled.contrast_low.inversity_normal` | `ob.p.color.cobalt.900` at 40% alpha | `ob.p.color.cobalt.900` at 40% alpha |
| `ob.s.color.interaction.emphasis_none.fg_disabled.contrast_low.inversity_flipped` | `ob.p.color.cobalt.50` | `ob.p.color.cobalt.50` |
| `ob.s.color.interaction.emphasis_none.bg_disabled.solid.inversity_normal` | `ob.p.color.cobalt_alpha.100` | `ob.p.color.cobalt_alpha.100` |
| `ob.s.color.interaction.emphasis_none.bg_disabled.solid.inversity_flipped` | `ob.p.color.cobalt.200` | `ob.p.color.cobalt.200` |
| `ob.s.color.interaction.emphasis_none.bg_disabled.opacity.inversity_normal` | `ob.p.color.cobalt_alpha.100` | `ob.p.color.cobalt_alpha.100` |
| `ob.s.color.interaction.emphasis_none.bg_disabled.opacity.inversity_flipped` | `ob.p.color.cobalt_alpha.300` | `ob.p.color.cobalt_alpha.300` |

### Visited

| Token | Light | Dark |
|---|---|---|
| `ob.s.color.interaction.visited.fg.contrast_high.inversity_normal` | `ob.p.color.indigo.900` | `ob.p.color.indigo.50` |
| `ob.s.color.interaction.visited.fg.contrast_high.inversity_flipped` | `ob.p.color.indigo.50` | `ob.p.color.indigo.900` |
| `ob.s.color.interaction.visited.fg.contrast_medium.inversity_normal` | `ob.p.color.indigo.800` | `ob.p.color.indigo.100` |
| `ob.s.color.interaction.visited.fg.contrast_medium.inversity_flipped` | `ob.p.color.indigo.100` | `ob.p.color.indigo.800` |
| `ob.s.color.interaction.visited.fg.contrast_low.inversity_normal` | `ob.p.color.indigo.700` | `ob.p.color.indigo.200` |
| `ob.s.color.interaction.visited.fg.contrast_low.inversity_flipped` | `ob.p.color.indigo.200` | `ob.p.color.indigo.700` |

### Focus ring

| Token | Light | Dark |
|---|---|---|
| `ob.s.color.interaction.focus_ring.inversity_normal` | `ob.p.color.purple.500` | `ob.p.color.purple.400` |
| `ob.s.color.interaction.focus_ring.inversity_flipped` | `ob.p.color.purple.400` | `ob.p.color.purple.500` |

---

*Related: [Semantic Colors](03-semantic.md), [Neutral Colors](04-semantic-neutral.md), [Status Colors](07-semantic-status.md), [Border Tokens](../03-border.md)*
