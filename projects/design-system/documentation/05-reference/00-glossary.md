# Glossary
Definitions of key terms and concepts in the Oblique Next Design System.

---

## Core Concepts

### **Design Token (token)**
A named value for a design decision, such as a color, a spacing or a font size. Design tokens are stored in JSON and are the source of these decisions in Figma and code. The term and the JSON format come from the Design Tokens Community Group (DTCG), a W3C Community Group. The format is not a W3C standard.

**Context:** "Design Tokens" for the product feature in general (title, introduction). "token" where JSON or Tokens Studio is already clear. See [Terms in Text](#terms-in-text).

**Example:** `ob.h.link.color.hover`

### **Variable (Figma variable)**
A reusable value in Figma that can be applied to design properties. It is Figma's implementation of design tokens, enabling systematic design updates and mode switching.

**Context:** Used when discussing:
- Figma workflows and component creation
- Design handoffs and Figma-specific processes
- Variable modes and collections
- Figma component properties

**Example:** `ob/s/dimension/dynamic/density/xs/px` (Figma variable name: the token path with `/`)

### **CSS Variable**
A CSS custom property. Later, developers will use the tokens as CSS variables. This preview contains no CSS.

**Context:** Used when discussing code implementation.

**Example (later, in code):** `--ob-s-color-neutral-fg-contrast_high-inversity_normal`

### **Relationship: Tokens ↔ Variables**
- **Token** ≈ **Figma variable** ≈ **CSS variable**: the same design decision in three places.
- Tokens live in JSON files (Tokens Studio), Figma variables in Figma, CSS variables later in code.

### **Terms in Text**
Texts use two levels: a general term for the product feature and a specific term for each environment.

| The text refers to | Write | Short form |
|---|---|---|
| The product feature in general (title, introduction) | Design Tokens | none |
| JSON files, Tokens Studio | tokens | none |
| Figma | Figma variables | "variables" when Figma is already named in the same sentence or paragraph |
| CSS | CSS variables | "variables" when CSS is already named in the same sentence or paragraph |

**Rules:**
- A paragraph that names both Figma and CSS uses the full forms.
- One paragraph keeps one term for one concept.
- "Design Tokens" avoids confusion with tokens in the AI context. Use the short form "tokens" only where JSON or Tokens Studio is already clear.

### **Tokens Studio**
A Figma plugin for design tokens. It reads the token JSON and creates the Figma variables and styles from it. The tokens follow the DTCG format and also use some types of Tokens Studio, for example `spacing` and `boxShadow`. See [Token Types](02-token-types.md).

### **Roles**
- **System consumers:** the project teams that build applications with the design system, for example product designers and product developers.
- **System maintainers:** the design system team: the designers and developers who build and maintain the design system.
- **End users:** the people who use the applications.

---

## Modes

### **Mode**
A single value within a mode collection. Switching a mode swaps one collection's active value; tokens scoped to that collection re-resolve accordingly.

**Examples:**
- in the `lightness` collection: `light`, `dark`
- in the `ui_scale` collection: `sm`, `md`, `lg`
- in the `viewport` collection: `xs`, `sm`, `md`, `lg`, `xl`, `2xl`

### **Mode collection**
An axis along which the design system varies: a named group of mutually exclusive modes that the user, the device or the application switches between. The Oblique Next Design System has seven mode collections:

| Mode collection | What it switches | Modes (base mode first) |
|---|---|---|
| `lightness` | Light or dark interface | `light`, `dark` |
| `emphasis` | Strength of the interaction colors in an area | `high`, `low` |
| `ui_scale` | Size of components | `md`, `sm`, `lg` |
| `typography_context` | Typography for interface elements or for reading text | `interface`, `prose` |
| `density` | Outer spacing of containers | `standard`, `compact`, `spacious` |
| `viewport` | Values per screen width range | `xl`, `xs`, `sm`, `md`, `lg`, `2xl` |
| `motion` | Animation on or off | `enabled`, `disabled` |

**In Figma:** each mode collection is a Figma variable collection, with one Figma mode for each of its modes. In Figma, "collection" alone means any group of variables, also one without mode switching: write "mode collection" when you mean the axis.

See [Modes Overview](../04-modes/00-overview.md).

### **Base mode**
The first mode of a mode collection, for example `light`, `md` or `xl`. Values resolve to the base mode until another mode is set. In Figma, it is the default mode of the variable collection. Later, in code, the base mode needs no class; every other mode has one, for example `.ob-lightness-dark`. See [Modes Overview](../04-modes/00-overview.md).

---

## Token Structure

### **Token Naming Convention**
The naming pattern used across the Oblique Next Design System:
```
ob.{tier}.{category}.{...path}
```

The `{tier}` segment identifies the token's layer; the rest of the path varies by token kind. See [Naming](../01-introduction/02-naming.md) for the full conventions.

**Examples:**
- `ob.h.link.color.hover`
- `ob.s.color.neutral.fg.contrast_high.inversity_normal`
- `ob.g.mode_collection.viewport.css_selector.xs`

### **Token Tiers**
Four tiers; the top one splits into two peer branches by component origin, not a fifth sequential tier.
- **`g`** Global (`ob.g.*`): only the mode collections under `ob.g.mode_collection.*`, with the class per mode, the ui_scale and density [multipliers](#multiplier-and-roundto) and the viewport breakpoints.
- **`p`** Primitive (`ob.p.*`): atomic, context-agnostic values such as color scales, dimension scales, motion and typography primitives.
- **`s`** Semantic (`ob.s.*`, `ob.s1.*`, `ob.s2.*`): mode-aware, role-based tokens. Consumers use `ob.s` only. See [S1, S2 and `ob.s`](#s1-s2-and-obs).
- **`c`** / **`h`** Component, split by origin:
  - **`c`** Custom Oblique component (`ob.c.*`): tokens owned by components built specifically for the Oblique Next Design System. In this preview, only a pseudo header and footer, as examples in Figma (see [Pseudo header and footer](#pseudo-header-and-footer)).
  - **`h`** Native HTML element (`ob.h.*`): tokens for elements provided by HTML markup (link, typography).

### **S1, S2 and `ob.s`**
The three steps of the semantic color tier:
- **S1** (`ob.s1.color.*`): resolves the `lightness` mode.
- **S2** (`ob.s2.color.*`): resolves the `emphasis` mode, for interaction colors only.
- **`ob.s`** (`ob.s.color.*`): the complete set of semantic colors. It references S2 for the interaction colors that follow the emphasis mode, and S1 for the other colors. Three static tokens point straight to a primitive.

Use `ob.s` only. S1 and S2 are internal steps that make the modes work. See [Semantic Tokens](../02-token-tiers/03-semantic.md).

### **Reference (alias)**
A token that takes its value from another token. Its `$value` is the name of the other token in curly braces, for example `"$value": "{ob.p.dimension.px.8}"`. In Figma, a reference is an alias: one variable points to another variable.

**Reference chain:** the references from the token you use down to the primitive value. Example: the hover color of the HTML link, in light mode and high emphasis:
```
ob.h.link.color.hover
→ ob.s.color.interaction.fg.contrast_low.inversity_normal
→ ob.s2.color.interaction.fg.contrast_low.inversity_normal
→ ob.s1.color.interaction.emphasis_high.fg.contrast_low.inversity_normal
→ ob.p.color.steelblue.600
```

**Resolve:** follow the reference chain to the final value, for the active modes. In low emphasis, S2 points to the `emphasis_low` token instead. In dark mode, S1 points to another primitive (`ob.p.color.steelblue.100`).

The tiers decide which references are allowed. See [Architecture: Reference Hierarchy Rules](../01-introduction/01-architecture.md#reference-hierarchy-rules).

### **Token fields: `$value`, `$type`, `$description`**
The fields of a token in the JSON (DTCG format):
- **`$value`:** the value, or a reference to another token.
- **`$type`:** the kind of value, for example `color`, `dimension` or `boxShadow`. It controls how Tokens Studio exports the token to Figma. See [Token Types](02-token-types.md).
- **`$description`:** what the token is for. Tokens Studio copies it into the description of the Figma variable.

### **Consumption labels: `[FIGMA-ONLY]`, `[NO-FIGMA]`, `[DOCS-ONLY]`**
A token description can start with one label. The label says where the token is used:
- **No label:** in Figma and in code.
- **`[FIGMA-ONLY]`:** Figma applies it. Developers can ignore it.
- **`[NO-FIGMA]`:** kept out of Figma on purpose. Developers apply it in code.
- **`[DOCS-ONLY]`:** the description of a token family, on every documentation node. Developers skip it.

See [Architecture: Token Classification](../01-introduction/01-architecture.md#signal-3-description-consumption-labels).

### **Token family**
A group of tokens with one purpose, described by one documentation node (`_docs.token_family_info`), for example `ob.s.color.status` or `ob.s.dimension.dynamic.density`. A family can hold smaller families, for example the five status groups. Not the same as a [color family](#color-family) (a primitive color scale).

### **Documentation node**
A node named `_docs.token_family_info`, one per token family. It holds the description of the family as text and carries the label `[DOCS-ONLY]`. It is not a styling token: ignore it when you pick tokens. In Figma it is a string variable when its token set is exported. See [Architecture: Token Classification](../01-introduction/01-architecture.md#signal-1-name-token-vs-documentation).

### **Composite token**
A token whose value has several parts, for example a typography token (font family, font size, font weight, line height and more) or a shadow token (offset, blur, spread, color). A Figma variable holds one value only, so Tokens Studio exports composite tokens in other ways:
- **typography:** a Figma **Text Style**
- **shadow** (`boxShadow`): a Figma **Effect Style**
- **border:** no style; width and color can be separate variables

See [Token Types: Composite Token Figma Export Behaviour](02-token-types.md#composite-token-figma-export-behaviour).

### **Static and dynamic**
- **Static:** the token has the same value in every mode. It points straight to a primitive, for example `ob.s.dimension.static.density.md.px` is 8px in every density mode.
- **Dynamic:** the token has one value per mode. Each mode file gives the same token name its own value, often a primitive × the [multiplier](#multiplier-and-roundto) of the mode.

The two words appear in token names (`ob.s.dimension.static.*`, `ob.s.dimension.dynamic.*`) and in file names (`static.json`). See [Dimension: Static vs dynamic](../03-token-categories/00-dimension.md#static-vs-dynamic).

### **Multiplier and `roundTo`**
A multiplier is a number per mode that scales the dynamic tokens. The multipliers are global tokens, for example `ob.g.mode_collection.ui_scale.multiplier.dimension.sm` (0.8).

| Mode collection | Multiplier per mode |
|---|---|
| `ui_scale`, dimension | `sm` 0.8, `md` 1, `lg` 1.25 |
| `ui_scale`, typography | `sm` 0.875, `md` 1, `lg` 1.125 |
| `density` | `compact` 0.75, `standard` 1, `spacious` 1.5 |

A dynamic token multiplies a primitive by the multiplier. `roundTo(…, 0)` rounds the result to a whole number, so the values have no decimals. Example, in the `compact` file: `roundTo({ob.p.dimension.px.8} * {ob.g.mode_collection.density.multiplier.dimension.compact}, 0)` = 6.

### **Units: px, rem and unitless**
- **px:** a fixed size. The primitive dimension tokens are named after their exact px value, for example `ob.p.dimension.px.16`.
- **rem:** a size relative to the root font size. It grows when the end user sets a larger font size in the browser. Many semantic dimension tokens come as a `.px` and a `.rem` token.
- **Unitless:** a number without a unit, for example a multiplier or a line height (`1.5`).

See [Dimension: Picking px vs rem](../03-token-categories/00-dimension.md#picking-px-vs-rem-at-the-semantic-layer).

### **Size names: `xs`, `sm`, `md`, `lg` …**
T-shirt size names (`xs`, `sm`, `md`, `lg`, `xl`, `2xl` and up) name the steps of a semantic scale, for example `ob.s.dimension.static.density.md.px`. Primitives use the exact value instead (`ob.p.dimension.px.8`).

The same names also name modes. The place in the name tells what is meant:
- a step of a scale: `md` in `ob.s.dimension.dynamic.ui_scale.spacing.md.px`
- a mode of the `ui_scale` mode collection: `sm`, `md`, `lg`
- a mode of the `viewport` mode collection: `xs`, `sm`, `md`, `lg`, `xl`, `2xl`

Example: the step `ob.s.dimension.dynamic.ui_scale.spacing.md.px` is 19px in the `sm` mode, 24px in the `md` mode and 30px in the `lg` mode.

---

## Colors

### **Color category**
The semantic color tokens form six categories:
- **neutral:** page structure: text, backgrounds, borders and dividers
- **interaction:** interactive elements such as buttons, links and form controls
- **status:** system feedback, see [Status](#status)
- **brand:** federal identity, limited use
- **free:** five colors without a fixed meaning: a project gives them one, or uses them for categories
- **navigation:** top navigation bar, left navigation panel and tabs

See [Colors](../03-token-categories/colors/00-overview.md).

### **Color family**
A primitive color with its shades, for example `ob.p.color.cobalt.50` to `ob.p.color.cobalt.900`. Besides these scale colors, there are the basic colors (`white`, `federal_red`, `transparent`) and the alpha colors (`cobalt_alpha`, `white_alpha`), which add opacity. A color family is a primitive; a [color category](#color-category) is semantic. See [Primitive Colors](../03-token-categories/colors/01-primitive.md).

### **`fg`, `bg`, `border`**
The element that a color token colors:
- **`fg`** (foreground): text and icons
- **`bg`** (background): surfaces
- **`border`:** borders and dividers

Use each token only for its element, even when two tokens have the same value today. See [Semantic Tokens: Element-Type Splits](../02-token-tiers/03-semantic.md#element-type-splits-at-obs).

### **Contrast level**
The step of a color token on the contrast scale: `contrast_lowest`, `contrast_low`, `contrast_medium`, `contrast_high`, `contrast_highest`. A higher level has more visual weight. The number of levels differs per category:
- neutral: all five
- status and free: four (`contrast_low` to `contrast_highest`)
- interaction: three (`contrast_low` to `contrast_high`)

Border tokens use `subtle`, `medium` and `strong` instead. Navigation tokens use states (`enabled`, `hover`, `focus`, `pressed`, `selected`, `disabled`). Check each foreground/background pair on the [color contrast pairing pages](#color-contrast-pairing-pages). See [Semantic Colors: Contrast Levels per Category](../03-token-categories/colors/03-semantic.md#contrast-levels-per-category).

### **Inversity**
How the Oblique Next Design System handles surfaces with inverted contrast. Semantic color tokens come in a normal and a flipped variant. Inversity is not the dark mode: `inversity_flipped` is a flipped surface inside one lightness mode, for example a primary button or a footer. The dark mode is the `dark` mode of the `lightness` mode collection.

**Implementation:** 
- `inversity_normal` - Standard contrast relationships
- `inversity_flipped` - Inverted contrast relationships
- Stored flat in color tokens, not as variable modes

### **Status**
The five statuses of the status color category:

| Status | Meaning |
|---|---|
| `info` | General information, tips and announcements. No urgency. |
| `critical` | Errors, system failures and urgent alerts. |
| `resolved` | A task or a process is complete, with a positive outcome. |
| `attention` | Warnings and items to review. Not critical. |
| `fatal` | Emergencies, for example a danger to the population. |

The closest common names: `resolved` for success, `attention` for warning, `critical` for error. See [Status Colors](../03-token-categories/colors/07-semantic-status.md).

### **`emphasis_none`**
Interaction colors without emphasis: they look the same in the `high` and `low` emphasis modes. Use them for the disabled look and for neutral interactive surfaces, such as cards, table rows, menu items and tags. Disabled is not low emphasis. See [Interaction Colors](../03-token-categories/colors/06-semantic-interaction.md#no-emphasis-emphasis_none).

### **Focus ring**
The outline that shows which element has the keyboard focus. `ob.s.border.focus_ring.*` holds the complete ring (color, width and style) as a composite token. `ob.s.color.interaction.focus_ring.*` is its color. `ob.s.outline_offset.*` sets the gap between the ring and the element. See [Border Tokens](../03-token-categories/03-border.md).

---

## In the Figma File

### **Color contrast pairing pages**
The pages **Light mode** and **Dark mode** in the Figma file (section **COLOR CONTRAST PAIRING**). They show the WCAG 2.1 contrast ratio of each foreground/background pair. Choose a pair there, for example at least 4.5:1 for normal text (level AA), and use its tokens in your design.

### **Pseudo header and footer**
The components `_pseudo_header` and `_pseudo_footer` in the Figma file. They are examples that show how the `ob.c` tokens and the `viewport` modes work. They are not released components. See [Component Tokens](../02-token-tiers/04-component.md).

---

## Related Documentation

- **Token Architecture:** [index.md](../index.md) - Full token structure and naming
