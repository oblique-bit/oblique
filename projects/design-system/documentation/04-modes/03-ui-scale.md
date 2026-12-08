# UI Scale Mode

**Component size through one shared size mode: `sm`, `md`, `lg`**

---

## Overview

The **UI Scale** mode collection sets the size of components. It has three modes: `sm`, `md` (the base mode) and `lg`. A mode applies to an area, and all components inside it scale together.

## What the mode switches

UI Scale switches dimension tokens and typography tokens. Each mode multiplies the same primitive base value by its multiplier, rounded with `roundTo(..., 0)`. The smallest dimension steps (`none`, `micro`) stay the same in all modes.

| Group | Tokens | Files | sm | md | lg |
|---|---|---|---|---|---|
| Dimension | `ob.s.dimension.dynamic.ui_scale.*` | `03_semantic/dimension/ui_scale/` | 0.8 | 1 | 1.25 |
| Typography | `ob.s.typography.scale.dynamic.*` and `ob.s.typography.authoring.dynamic.*` | `03_semantic/typography/single/` and `grouped/` | 0.875 | 1 | 1.125 |

The multipliers are defined in `ob.g.mode_collection.ui_scale.multiplier.{dimension|typography}.{sm|md|lg}`. In typography, the multiplier applies to font size, line height and paragraph spacing.

**Examples:**

| Token | sm | md | lg |
|---|---|---|---|
| `ob.s.dimension.dynamic.ui_scale.element.md.px` | 6px | 8px | 10px |
| `ob.s.dimension.dynamic.ui_scale.container.md.px` | 38px | 48px | 60px |
| `ob.s.typography.scale.dynamic.font_size.md` | 14 | 16 | 18 |

The `.rem` tokens of the same dimension steps are in `03_semantic/dimension/rem/ui_scale/` (same file names).

**Fixed size:** `ob.s.dimension.static.ui_scale.*` (in `static.json`) keeps the same value in all three modes. Use it for elements that must not scale, for example layout parts such as navigation.

## Activating a size

- **In Figma:** set the ui_scale variable mode of a frame to `sm` or `lg`.
- **Later, in code:** the application adds the class `.ob-component-size-sm` or `.ob-component-size-lg` to a container. `md` is the base mode and has no class.

The classes are defined in `ob.g.mode_collection.ui_scale.{sm|lg}.selector`.

## One size name for all components

- **Same names everywhere:** `sm`, `md`, `lg` for all components.
- **Relative to the component:** each component's `lg` is large relative to itself. An `lg` button is larger than an `lg` badge, but both look right together.
- **Shared context:** set a size on a container and all components inside follow it. A component can also set its own size: in Figma with a variable mode inside the component, later in code with the class.

## Spacing roles

- **Controls:** internal padding and gaps inside components (button padding, input padding, icon gaps)
- **Does not control:** layout spacing between components. That is the **Density** mode, see [Density Mode](05-density.md).
- **Direction:** mainly vertical. Horizontal scaling only for a few larger parts (for example a dialog).

## Context and inheritance

> **Example only.** The components below are not part of this preview. They show how size context could flow once components exist.

- **Size context providers:** a dialog sets the size for all its content; a form or an input sets it for the tags, buttons and badges inside.
- **Size context consumers:** tags, buttons, badges and icons take the size from their parent.
- **Height matching:** an input and the button next to it use the same mode, so they align in a form row.

## Size mode usage guidelines

| Mode | Use case | Context |
|---|---|---|
| `sm` | Data-heavy interfaces, compact layouts | Administrative tools, dashboards with lots of data |
| `md` (base) | Standard applications | General-purpose applications |
| `lg` | Clarity and ease of interaction | Onboarding flows, marketing sites |

See [Modes Interplay](08-interplay.md) for how UI Scale combines with the other modes.
