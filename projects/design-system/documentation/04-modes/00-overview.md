# Token Mode System

Navigation hub for all token mode documentation.

## **Mode Collections**

Each mode collection has one base mode, listed first. To switch a mode:
- **In Figma:** set the variable mode on a frame.
- **Later, in code:** the application adds the mode's class to a container or to `<body>`. The base mode has no class. The classes are defined in `01_global/mode_collection/`.

| Mode collection | Purpose | Modes | Class for code (later) | Documentation |
|---|---|---|---|---|
| **Lightness** | User mode preference | `light`, `dark` | `.ob-lightness-dark` | [01-lightness.md](01-lightness.md) |
| **Emphasis** | Interaction color emphasis in an area | `high`, `low` | `.ob-emphasis-low` | [02-emphasis.md](02-emphasis.md) |
| **UI Scale** | Component size | `md`, `sm`, `lg` | `.ob-component-size-sm`, `.ob-component-size-lg` | [03-ui-scale.md](03-ui-scale.md) |
| **Typography-Context** | Typography contexts | `interface`, `prose` | `.ob-typography-context-prose` | [04-typography-context.md](04-typography-context.md) |
| **Density** | Interface density control | `standard`, `compact`, `spacious` | `.ob-density-compact`, `.ob-density-spacious` | [05-density.md](05-density.md) |
| **Viewport** | Responsive width ranges | `xl`, `xs`, `sm`, `md`, `lg`, `2xl` | `.ob-viewport-xs` … `.ob-viewport-2xl` (no class for `xl`) | [06-viewport.md](06-viewport.md) |
| **Motion** | Animation preference | `enabled`, `disabled` | `.ob-motion-disabled` | [07-motion.md](07-motion.md) |

## **How Modes Work**

**Mode Switching:** Consumers use `ob.s` tokens. The mode collections switch the tokens behind them. For example, lightness switches the S1 color tokens, so `ob.s` color tokens follow the light or dark mode.

**Mode Combinations:** The mode collections are independent and can be combined. See [Modes Interplay](08-interplay.md).
