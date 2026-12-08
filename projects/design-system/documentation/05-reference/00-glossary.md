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

---

## Design System Architecture

### **Inversity**
Oblique's approach to surfaces with inverted contrast. Semantic color tokens come in a normal and a flipped variant. Inversity is not the dark mode: `inversity_flipped` is a flipped surface inside one lightness mode, for example a primary button or a footer. The dark mode is the `dark` mode of the `lightness` mode collection.

**Implementation:** 
- `inversity_normal` - Standard contrast relationships
- `inversity_flipped` - Inverted contrast relationships
- Stored flat in color tokens, not as variable modes

### **Mode**
A single value within a mode collection. Switching a mode swaps one collection's active value; tokens scoped to that collection re-resolve accordingly.

**Examples:**
- in the `lightness` collection: `light`, `dark`
- in the `ui_scale` collection: `sm`, `md`, `lg`
- in the `viewport` collection: `xs`, `sm`, `md`, `lg`, `xl`, `2xl`

### **Mode collection**
An axis along which the design system varies: a named group of mutually exclusive modes that the user, the device or the application switches between. The Oblique Next Design System has seven mode collections: `lightness`, `emphasis`, `ui_scale`, `density`, `typography_context`, `motion`, `viewport`.

**In Figma:** each mode collection is a Figma variable collection, with one Figma mode per Oblique mode. In Figma, "collection" alone means any group of variables, also one without mode switching: write "mode collection" when you mean the axis.

---

## Component Architecture

### **Modable Property**
A component property where the identity and intent remain the same, but the attribute or value changes based on context.

**Characteristics:**
- Same functional purpose across contexts
- Systematic value relationships
- Suitable for variable mode implementation

**Examples:**
- Size: same button, different dimensions
- Context: same tag, different usage scenarios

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
- **`g`** Global (`ob.g.*`): only the mode collections under `ob.g.mode_collection.*`, with the class per mode, the ui_scale and density multipliers and the viewport breakpoints.
- **`p`** Primitive (`ob.p.*`): atomic, context-agnostic values such as colour scales, dimension scales, motion and typography primitives.
- **`s`** Semantic (`ob.s.*`, `ob.s1.*`, `ob.s2.*`): mode-aware, role-based tokens. Consumers use `ob.s` only; S1 and S2 are internal steps.
- **`c`** / **`h`** Component, split by origin:
  - **`c`** Custom Oblique component (`ob.c.*`): tokens owned by components built specifically for Oblique. In this preview, only a pseudo header and footer, as examples in Figma.
  - **`h`** Native HTML element (`ob.h.*`): tokens for elements provided by HTML markup (link, typography).

### **Aliasing**
The practice of having one variable reference another variable, enabling hierarchical token relationships and systematic design token implementation.

**Example:** A component color token referencing a semantic color token, which references a primitive color value.

---

## Related Documentation

- **Token Architecture:** [index.md](../index.md) - Full token structure and naming
