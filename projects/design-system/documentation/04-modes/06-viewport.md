# Viewport Mode

The **viewport** mode collection is how the design system handles
responsiveness. It defines six viewport modes, one per width range.
Tokens scoped to viewport resolve to a different value per mode.

## Viewport ranges

Six modes, one per width range: `xs`, `sm`, `md`, `lg`, `xl`, `2xl`.
`xl` is the **base viewport**: values resolve to `xl` until another
viewport is selected.

| Viewport | Width range (px)            |
|----------|-----------------------------|
| xs       | 0 – 479                     |
| sm       | 480 – 767                   |
| md       | 768 – 1023                  |
| lg       | 1024 – 1439                 |
| xl       | 1440 – 1919  *(base)*       |
| 2xl      | 1920 and up  *(open-ended)* |

Ranges never overlap: each range ends one pixel below the start of the
next range.

## Tokens

The viewport mode-collection tokens live in
`01_global/mode_collection/viewport.json`: breakpoints, ranges, CSS
selectors and the minimum supported width. The page-container widths are
semantic tokens in `03_semantic/dimension/viewport/`.

### Breakpoints

- **`ob.g.mode_collection.viewport.breakpoint.{xs..2xl}`**: the lower
  boundary of each range: `0 / 480 / 768 / 1024 / 1440 / 1920px`. The
  range bounds reference these tokens.

### Ranges

- **`ob.g.mode_collection.viewport.range.{xs..2xl}`**: the bounds of each
  range, with two entries:
  - `from`: range start, inclusive; references the matching breakpoint.
  - `to`: range end, inclusive; one pixel below the next breakpoint.
    `2xl` is open-ended and has no `to`.

### CSS selectors

- **`ob.g.mode_collection.viewport.css_selector.{xs..2xl}`**: the class
  the application adds to `<body>` to activate each viewport
  (`.ob-viewport-xs`, `.ob-viewport-sm`, …). `xl` is the base, so its
  value is `default`: no class.

### Minimum supported width

- **`ob.g.mode_collection.viewport.min_supported_width`**: `320px`
  [FIGMA-ONLY]. The `xs` range starts at 0px, but the layouts in the
  Figma library are not designed below 320px. The `xs` page container
  uses this value as its minimum width.

### Page-container width: `03_semantic/dimension/viewport/`

- **`ob.s.dimension.viewport.min_width` / `max_width`**: the minimum and
  maximum width of the page-container component, per viewport. One file
  per viewport (`xs.json` … `2xl.json`). `min_width` resolves to the
  range's `from` (for `xs`: to `min_supported_width`). `max_width`
  resolves to the range's `to`. `2xl` is open-ended, so its `max_width`
  is a `99999px` sentinel.

### Pseudo header and footer

- **`ob.c.header.variant`** and **`ob.c.footer.variant`** [FIGMA-ONLY]:
  select the `mobile` variant (`xs`, `sm`, `md`) or the `desktop`
  variant (`lg`, `xl`, `2xl`) of the pseudo header and footer. They are
  examples in Figma, not released components.

## Activating a viewport

- **In Figma:** set the viewport variable mode of a frame.
- **Later, in code:** `xl` is the base and has no viewport class. For
  every other viewport, the application adds that viewport's
  `css_selector` class to `<body>` (`.ob-viewport-xs`,
  `.ob-viewport-sm`, …). Token values scoped to the active viewport
  then resolve.

## In Figma

The viewport mode collection is a Figma variable collection with six
modes (`xl`, `xs`, `sm`, `md`, `lg`, `2xl`). `xl` is the first mode, so
it is the collection's default. The page-container `min_width` and
`max_width` are variables with one value per viewport mode.

---

**Related:** [Token mode system](00-overview.md).
