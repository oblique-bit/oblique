# Global Tokens and Reference Hierarchy

Global tokens (`ob.g.*`) hold the settings of the mode collections. They sit outside the tier-to-tier reference chain of the other tiers. This page explains that exception.

## What Global Tokens Hold

The files are in `01_global/mode_collection/`, one file per mode collection: `density`, `emphasis`, `lightness`, `motion`, `typography_context`, `ui_scale`, `viewport`. They hold three kinds of values:

| Kind | Example token | Value |
|---|---|---|
| **Selectors**: the class that activates a mode | `ob.g.mode_collection.lightness.dark.selector` | `.ob-lightness-dark` |
| **Multipliers**: the scale factor of a mode | `ob.g.mode_collection.ui_scale.multiplier.dimension.lg` | `1.25` |
| **Viewport breakpoints and ranges** | `ob.g.mode_collection.viewport.breakpoint.md` | `768px` |

- In Figma, you set a mode on a frame. In code later, the class in the selector activates the mode.
- The base mode of a collection has no class. Its selector value is `default`.
- The viewport collection names its selectors `css_selector`, e.g. `ob.g.mode_collection.viewport.css_selector.md` = `.ob-viewport-md`.
- `ob.g.mode_collection.viewport.min_supported_width` (320px) is the smallest page width of the layouts in the Figma library [FIGMA-ONLY].

## Who References Global Tokens

Only semantic tokens (`ob.s.*`) reference global tokens. Primitive, component and HTML tokens do not.

- **Dimension (ui_scale)**: e.g. `ob.s.dimension.dynamic.ui_scale.spacing.md.px` references `ob.g.mode_collection.ui_scale.multiplier.dimension.md`
- **Dimension (density)**: e.g. `ob.s.dimension.dynamic.density.md.px` references `ob.g.mode_collection.density.multiplier.dimension.standard`
- **Typography**: e.g. `ob.s.typography.scale.dynamic.font_size.md` references `ob.g.mode_collection.ui_scale.multiplier.typography.md`
- **Viewport**: e.g. in the md viewport mode, `ob.s.dimension.viewport.max_width` references `ob.g.mode_collection.viewport.range.md.to`

Inside `ob.g`, the viewport ranges reference the viewport breakpoints. Example: `ob.g.mode_collection.viewport.range.md.to` = `{ob.g.mode_collection.viewport.breakpoint.lg} - 1px`.

## Why Global Tokens Are an Exception

- Global tokens are configuration, not visual values: mode selectors, scale factors and viewport breakpoints.
- They are not part of the visual chain Primitive → Semantic → Component. The semantic tier combines them with primitives, e.g. `roundTo({ob.p.dimension.px.24} * {ob.g.mode_collection.ui_scale.multiplier.dimension.md}, 0)`.
- Component and HTML tokens get the scaled values from semantic tokens. They do not calculate with global tokens.

## Hierarchy Diagram

```
┌─────────────────┐     ┌─────────────────┐
│Primitive Tokens │     │  Global Tokens  │
│    (ob.p.*)     │     │    (ob.g.*)     │
└────────┬────────┘     └────────┬────────┘
         │                       │
         ▼                       │
┌─────────────────┐              │
│Semantic Tokens  │◄─────────────┘
│    (ob.s.*)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│Component and    │
│HTML Tokens      │
│(ob.c.*, ob.h.*) │
└─────────────────┘
```

Semantic tokens reference both primitive and global tokens. The other tiers follow the strict chain shown by the vertical arrows.
