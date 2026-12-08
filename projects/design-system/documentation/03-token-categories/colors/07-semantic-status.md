# Status Colors Documentation

Status colors show the state of a system or a process. Use them for alerts, badges and any element that communicates state.

- Do not use status colors for decoration or branding: each one carries a fixed meaning.
- Do not use them for interactive states: use the [interaction colors](06-semantic-interaction.md).
- Do not rely on color alone: combine the status color with a text label and, where useful, an icon.

## Statuses

| Status | Meaning | Primitive scale |
|---|---|---|
| `info` | General information, tips and announcements. No urgency. | blue |
| `critical` | Errors, system failures and urgent alerts. | red |
| `resolved` | A task or a process is complete, with a positive outcome. | green |
| `attention` | Warnings and items to review. Not critical. | orange |
| `fatal` | Emergencies, for example a danger to the population. | red |

## Token structure

```
ob.s.color.status.<status>.<fg|bg>.<contrast>.<inversity>
```

- `fg`: text and icons on a status surface. `bg`: the status surface. There are no status `border` tokens.
- `inversity_normal`: the standard surface of the current lightness mode.
- `inversity_flipped`: an inverse surface inside the same lightness mode, for elements that must stand out. Example: `ob.s.color.status.info.bg.contrast_highest.inversity_flipped` is `ob.p.color.cobalt.900` in light mode. Inversity is not dark mode: dark mode is the lightness mode `dark`.

### Contrast levels

| Level | `bg` | `fg` |
|---|---|---|
| `contrast_highest` | Large status surfaces. Avoid it when the status must be recognized at once by its hue: the highest contrast reduces the hue. | Primary text and icons. Neutral for all five statuses (see below). |
| `contrast_high` | Status containers, highlighted surfaces. | Labels, headings and icons. |
| `contrast_medium` | Subtle surfaces, secondary status areas. | Secondary labels and supporting text. |
| `contrast_low` | Compact elements and small surfaces. The strong hue makes up for the lower contrast. Avoid it behind long text. | Text or icons that are not essential. Avoid it for long text. |

`fg.contrast_highest` does not use the status hue. It resolves to `ob.p.color.cobalt.900` in light mode and to `ob.p.color.basic.white` in dark mode (`inversity_normal`), for every status. Use it when the in-hue foreground does not give enough contrast, for example for small text.

## Modes and reference chain

- The lightness mode (light, dark) applies to status colors. The emphasis mode does not.
- Chain: `ob.s.color.status...` -> S1 (`ob.s1.color.status...`, one value per lightness mode) -> primitive (`ob.p.color...`). Use the `ob.s` tokens only.
- In Figma, set the lightness mode on a frame. Later, in code, the class `.ob-lightness-dark` activates dark mode. Light is the base mode and has no class.

## Usage rules

- On a status `bg`, use the `fg` tokens of the same status. Do not use neutral foreground tokens (`ob.s.color.neutral.fg...`) on a status `bg`.
- Links and buttons on a status `bg` other than `contrast_highest`: use the emphasis mode `low`, so that the interaction color does not compete with the status hue. See [Emphasis Mode](../../04-modes/02-emphasis.md).
- Check each foreground/background pair on the color contrast pairing pages in the Figma file.

## Values

Each table lists the `ob.s` tokens of one status and the primitive each token resolves to in light and dark mode. The tables are built from the token JSON.

### Info

| Token | Light | Dark |
|---|---|---|
| `ob.s.color.status.info.bg.contrast_highest.inversity_normal` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.info.bg.contrast_highest.inversity_flipped` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.info.bg.contrast_high.inversity_normal` | `ob.p.color.blue.50` | `ob.p.color.blue.800` |
| `ob.s.color.status.info.bg.contrast_high.inversity_flipped` | `ob.p.color.blue.800` | `ob.p.color.blue.200` |
| `ob.s.color.status.info.bg.contrast_medium.inversity_normal` | `ob.p.color.blue.100` | `ob.p.color.blue.900` |
| `ob.s.color.status.info.bg.contrast_medium.inversity_flipped` | `ob.p.color.blue.700` | `ob.p.color.blue.300` |
| `ob.s.color.status.info.bg.contrast_low.inversity_normal` | `ob.p.color.blue.200` | `ob.p.color.blue.700` |
| `ob.s.color.status.info.bg.contrast_low.inversity_flipped` | `ob.p.color.blue.600` | `ob.p.color.blue.400` |
| `ob.s.color.status.info.fg.contrast_highest.inversity_normal` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.info.fg.contrast_highest.inversity_flipped` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.info.fg.contrast_high.inversity_normal` | `ob.p.color.blue.900` | `ob.p.color.blue.200` |
| `ob.s.color.status.info.fg.contrast_high.inversity_flipped` | `ob.p.color.blue.50` | `ob.p.color.blue.800` |
| `ob.s.color.status.info.fg.contrast_medium.inversity_normal` | `ob.p.color.blue.800` | `ob.p.color.blue.300` |
| `ob.s.color.status.info.fg.contrast_medium.inversity_flipped` | `ob.p.color.blue.100` | `ob.p.color.blue.900` |
| `ob.s.color.status.info.fg.contrast_low.inversity_normal` | `ob.p.color.blue.700` | `ob.p.color.blue.400` |
| `ob.s.color.status.info.fg.contrast_low.inversity_flipped` | `ob.p.color.blue.200` | `ob.p.color.blue.700` |

### Critical

| Token | Light | Dark |
|---|---|---|
| `ob.s.color.status.critical.bg.contrast_highest.inversity_normal` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.critical.bg.contrast_highest.inversity_flipped` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.critical.bg.contrast_high.inversity_normal` | `ob.p.color.red.50` | `ob.p.color.red.700` |
| `ob.s.color.status.critical.bg.contrast_high.inversity_flipped` | `ob.p.color.red.800` | `ob.p.color.red.400` |
| `ob.s.color.status.critical.bg.contrast_medium.inversity_normal` | `ob.p.color.red.100` | `ob.p.color.red.800` |
| `ob.s.color.status.critical.bg.contrast_medium.inversity_flipped` | `ob.p.color.red.700` | `ob.p.color.red.300` |
| `ob.s.color.status.critical.bg.contrast_low.inversity_normal` | `ob.p.color.red.200` | `ob.p.color.red.900` |
| `ob.s.color.status.critical.bg.contrast_low.inversity_flipped` | `ob.p.color.red.600` | `ob.p.color.red.200` |
| `ob.s.color.status.critical.fg.contrast_highest.inversity_normal` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.critical.fg.contrast_highest.inversity_flipped` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.critical.fg.contrast_high.inversity_normal` | `ob.p.color.red.800` | `ob.p.color.red.100` |
| `ob.s.color.status.critical.fg.contrast_high.inversity_flipped` | `ob.p.color.red.50` | `ob.p.color.red.900` |
| `ob.s.color.status.critical.fg.contrast_medium.inversity_normal` | `ob.p.color.red.700` | `ob.p.color.red.200` |
| `ob.s.color.status.critical.fg.contrast_medium.inversity_flipped` | `ob.p.color.red.100` | `ob.p.color.red.800` |
| `ob.s.color.status.critical.fg.contrast_low.inversity_normal` | `ob.p.color.red.600` | `ob.p.color.red.300` |
| `ob.s.color.status.critical.fg.contrast_low.inversity_flipped` | `ob.p.color.red.200` | `ob.p.color.red.700` |

### Resolved

| Token | Light | Dark |
|---|---|---|
| `ob.s.color.status.resolved.bg.contrast_highest.inversity_normal` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.resolved.bg.contrast_highest.inversity_flipped` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.resolved.bg.contrast_high.inversity_normal` | `ob.p.color.green.50` | `ob.p.color.green.900` |
| `ob.s.color.status.resolved.bg.contrast_high.inversity_flipped` | `ob.p.color.green.800` | `ob.p.color.green.200` |
| `ob.s.color.status.resolved.bg.contrast_medium.inversity_normal` | `ob.p.color.green.100` | `ob.p.color.green.800` |
| `ob.s.color.status.resolved.bg.contrast_medium.inversity_flipped` | `ob.p.color.green.700` | `ob.p.color.green.300` |
| `ob.s.color.status.resolved.bg.contrast_low.inversity_normal` | `ob.p.color.green.200` | `ob.p.color.green.700` |
| `ob.s.color.status.resolved.bg.contrast_low.inversity_flipped` | `ob.p.color.green.600` | `ob.p.color.green.400` |
| `ob.s.color.status.resolved.fg.contrast_highest.inversity_normal` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.resolved.fg.contrast_highest.inversity_flipped` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.resolved.fg.contrast_high.inversity_normal` | `ob.p.color.green.800` | `ob.p.color.green.200` |
| `ob.s.color.status.resolved.fg.contrast_high.inversity_flipped` | `ob.p.color.green.50` | `ob.p.color.green.900` |
| `ob.s.color.status.resolved.fg.contrast_medium.inversity_normal` | `ob.p.color.green.700` | `ob.p.color.green.300` |
| `ob.s.color.status.resolved.fg.contrast_medium.inversity_flipped` | `ob.p.color.green.100` | `ob.p.color.green.800` |
| `ob.s.color.status.resolved.fg.contrast_low.inversity_normal` | `ob.p.color.green.600` | `ob.p.color.green.400` |
| `ob.s.color.status.resolved.fg.contrast_low.inversity_flipped` | `ob.p.color.green.200` | `ob.p.color.green.700` |

### Attention

| Token | Light | Dark |
|---|---|---|
| `ob.s.color.status.attention.bg.contrast_highest.inversity_normal` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.attention.bg.contrast_highest.inversity_flipped` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.attention.bg.contrast_high.inversity_normal` | `ob.p.color.orange.50` | `ob.p.color.orange.700` |
| `ob.s.color.status.attention.bg.contrast_high.inversity_flipped` | `ob.p.color.orange.800` | `ob.p.color.orange.400` |
| `ob.s.color.status.attention.bg.contrast_medium.inversity_normal` | `ob.p.color.orange.100` | `ob.p.color.orange.800` |
| `ob.s.color.status.attention.bg.contrast_medium.inversity_flipped` | `ob.p.color.orange.700` | `ob.p.color.orange.300` |
| `ob.s.color.status.attention.bg.contrast_low.inversity_normal` | `ob.p.color.orange.200` | `ob.p.color.orange.900` |
| `ob.s.color.status.attention.bg.contrast_low.inversity_flipped` | `ob.p.color.orange.600` | `ob.p.color.orange.200` |
| `ob.s.color.status.attention.fg.contrast_highest.inversity_normal` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.attention.fg.contrast_highest.inversity_flipped` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.attention.fg.contrast_high.inversity_normal` | `ob.p.color.orange.800` | `ob.p.color.orange.200` |
| `ob.s.color.status.attention.fg.contrast_high.inversity_flipped` | `ob.p.color.orange.50` | `ob.p.color.orange.700` |
| `ob.s.color.status.attention.fg.contrast_medium.inversity_normal` | `ob.p.color.orange.700` | `ob.p.color.orange.300` |
| `ob.s.color.status.attention.fg.contrast_medium.inversity_flipped` | `ob.p.color.orange.100` | `ob.p.color.orange.800` |
| `ob.s.color.status.attention.fg.contrast_low.inversity_normal` | `ob.p.color.orange.600` | `ob.p.color.orange.400` |
| `ob.s.color.status.attention.fg.contrast_low.inversity_flipped` | `ob.p.color.orange.200` | `ob.p.color.orange.900` |

### Fatal

Fatal uses the red scale, like critical, but with its own values. In dark mode, `bg.contrast_highest.inversity_normal` is `ob.p.color.red.900`, not neutral `ob.p.color.cobalt.900` as in the other statuses.

| Token | Light | Dark |
|---|---|---|
| `ob.s.color.status.fatal.bg.contrast_highest.inversity_normal` | `ob.p.color.basic.white` | `ob.p.color.red.900` |
| `ob.s.color.status.fatal.bg.contrast_highest.inversity_flipped` | `ob.p.color.cobalt.900` | `ob.p.color.red.100` |
| `ob.s.color.status.fatal.bg.contrast_high.inversity_normal` | `ob.p.color.red.50` | `ob.p.color.red.800` |
| `ob.s.color.status.fatal.bg.contrast_high.inversity_flipped` | `ob.p.color.red.900` | `ob.p.color.red.200` |
| `ob.s.color.status.fatal.bg.contrast_medium.inversity_normal` | `ob.p.color.red.100` | `ob.p.color.red.700` |
| `ob.s.color.status.fatal.bg.contrast_medium.inversity_flipped` | `ob.p.color.red.800` | `ob.p.color.red.300` |
| `ob.s.color.status.fatal.bg.contrast_low.inversity_normal` | `ob.p.color.red.200` | `ob.p.color.red.600` |
| `ob.s.color.status.fatal.bg.contrast_low.inversity_flipped` | `ob.p.color.red.600` | `ob.p.color.red.400` |
| `ob.s.color.status.fatal.fg.contrast_highest.inversity_normal` | `ob.p.color.cobalt.900` | `ob.p.color.basic.white` |
| `ob.s.color.status.fatal.fg.contrast_highest.inversity_flipped` | `ob.p.color.basic.white` | `ob.p.color.cobalt.900` |
| `ob.s.color.status.fatal.fg.contrast_high.inversity_normal` | `ob.p.color.red.800` | `ob.p.color.red.100` |
| `ob.s.color.status.fatal.fg.contrast_high.inversity_flipped` | `ob.p.color.red.50` | `ob.p.color.red.900` |
| `ob.s.color.status.fatal.fg.contrast_medium.inversity_normal` | `ob.p.color.red.700` | `ob.p.color.red.200` |
| `ob.s.color.status.fatal.fg.contrast_medium.inversity_flipped` | `ob.p.color.red.100` | `ob.p.color.red.800` |
| `ob.s.color.status.fatal.fg.contrast_low.inversity_normal` | `ob.p.color.red.600` | `ob.p.color.red.300` |
| `ob.s.color.status.fatal.fg.contrast_low.inversity_flipped` | `ob.p.color.red.200` | `ob.p.color.red.700` |

---

*Related: [Semantic Colors](03-semantic.md), [Neutral Colors](04-semantic-neutral.md), [Interaction Colors](06-semantic-interaction.md), [Free Colors](08-semantic-free.md)*
