# Oblique Next Design System

## What is the Oblique Next Design System?

This repository hosts the groundwork for the Oblique Next Design System. It is meant for exploration and information only, not for production. To design products, please use the latest [Oblique library](https://www.figma.com/community/file/1425598192993509544/ob-library-16-0-2-f1-3).

Oblique Next Design System is the upcoming design system for applications of the Swiss Confederation, owned and operated by BIT / Oblique. It is built on design tokens: named values for design decisions such as color, typography, spacing and motion. Defined once and shared by Figma and code, they form a single source of truth instead of scattered, hand-typed numbers.

This removes ambiguity and a whole class of inconsistency errors. Design tokens are also a prerequisite for working with AI: rather than guessing at colors, spacing or type sizes, AI tools work with the exact values we have defined.

In Figma, the design tokens are set up as variables. Modes let the same layout adapt to different contexts, for example light and dark mode or different viewport sizes.

Oblique Next Design System is in active development, while the current Oblique library remains in use. Step by step, the design system will be integrated and will eventually replace the current library.

### Background

Oblique's CSS variables have grown over time, expanding to meet each project's needs. This makes it harder to keep an overview as the system keeps growing, and to build further on top of it. In addition, they did not match the Figma variables, so design and code could drift apart.

There are also growing demands from several sides:

- **End users:** expect an adaptable, accessible UI, with modes such as light/dark and reduced motion
- **Product designers:** expect a more reliable, consistent, and well-documented library of pre-made design decisions
- **System designers:** expect a clear source of truth and a standardized design-to-code workflow
- **Developers:** expect a predictable structure and clear rationale behind values, to build without guesswork
- **Management:** expects faster delivery, less time tied up in support, and consistent quality
- **Design tooling:** expects support for variables and modes, following Figma's own shift toward them

### Benefits of Design Tokens

Design tokens answer these demands directly.

- A scalable design tokens structure, enriched with context, forming a shared language and bridge between designers, developers, design tools (Figma), and AI tools
- Tokens based on the DTCG format, used in Tokens Studio and Figma (CSS follows later)
- Shortens the design-to-code path and speeds up contribution and further development
- Replaces hardcoded values with semantically named tokens, lowering the risk of human error
- Accumulates development cost savings across all federal applications over time
- Lowers the barrier for product designers to contribute directly to the Design System
- Modes make accessibility needs easier to meet, for example reduced motion

### What this Design System release contains
**Oblique Next Design System – Public Preview** contains:
- Design tokens as JSON files for color, typography, dimension, and more
- Modes: lightness (light/dark), emphasis, UI scale, typography context, density, viewport, motion
- Figma library with token-based variables, styles and variable modes
- An icon set in the Figma library
- Color contrast pairing pages in the Figma library, for light mode and dark mode
- A Modes demo page in the Figma library, which shows the modes at work

### What this Design System release does not contain yet
- No released components. `ob.c` and the Figma library hold only a pseudo header and footer, as examples. Components will be added in 2027.

### Release artifacts
- **Markdown documentation:** the token documentation, [on GitHub](https://github.com/oblique-bit/oblique/tree/tokens-next-preview/projects/design-system/documentation)
- **Token JSON:** the token source files, [on GitHub](https://github.com/oblique-bit/oblique/tree/tokens-next-preview/projects/design-system/src/lib/themes)
- **Figma library:** the new token-based library (variables, styles and the icon set; no released components), [in the Figma Community](https://www.figma.com/community/file/1712146293991754209/oblique-next-design-system-public-preview)

### How this relates to Oblique

"Oblique" without qualification usually means the existing Oblique component library, maintained separately from this Design System project and continuing unchanged in this release. The Oblique Next Design System provides the token foundation that future components, Oblique's own or otherwise, can build on.

---

## Core Concepts

- [Principles](01-introduction/00-principles.md): relationship between the Design System's code and Figma design assets
- [Architecture](01-introduction/01-architecture.md): token structure and layer system
- [Naming](01-introduction/02-naming.md): naming conventions

## Token types

Each token has a tier and a category:

- **Tier:** where the token sits in the reference chain: global, primitive, semantic or component.
- **Category:** what kind of value the token holds: color, dimension, typography, motion, border or shadow. A category can appear in several tiers. Color, for example, has primitive and semantic tokens.

For what the `$type` field means and how it maps to Tokens Studio and Figma, see [Token Types](05-reference/02-token-types.md).

### Tiers
- [Global Tokens](02-token-tiers/01-global.md): `ob.g.*`
- [Primitive Tokens](02-token-tiers/02-primitive.md): `ob.p.*`
- [Semantic Tokens](02-token-tiers/03-semantic.md): `ob.s.*`
- [Component Tokens](02-token-tiers/04-component.md): `ob.c.*` and `ob.h.*`

### Categories
- [Colors](03-token-categories/colors/00-overview.md)
- [Dimension](03-token-categories/00-dimension.md)
- [Typography](03-token-categories/01-typography.md)
- [Motion](03-token-categories/02-motion.md)
- [Border](03-token-categories/03-border.md)
- [Shadow](03-token-categories/04-shadow.md)

## Modes

- [Modes Overview](04-modes/00-overview.md)
- [Lightness](04-modes/01-lightness.md)
- [Emphasis](04-modes/02-emphasis.md)
- [UI Scale](04-modes/03-ui-scale.md)
- [Typography Context](04-modes/04-typography-context.md)
- [Density](04-modes/05-density.md)
- [Viewport](04-modes/06-viewport.md)
- [Motion](04-modes/07-motion.md)
- [Interplay between modes](04-modes/08-interplay.md)

## Reference

- [Glossary](05-reference/00-glossary.md): key terms such as token, variable, mode and mode collection
- [Token Usage Guide](05-reference/01-token-usage-guide.md): which token do I use
- [Token Types](05-reference/02-token-types.md): what `$type` means and how it maps to Tokens Studio and Figma

---

