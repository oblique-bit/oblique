# Design Tokens: Foundation Architecture

**Purpose**: Core architectural principles and token structure for the Oblique Next Design System  
**Audience**: Design system maintainers, token architects, technical leads  
**Related**: [Token Naming](02-naming.md) | [Token Types](../05-reference/02-token-types.md)

---

## **Foundation Principles**

### **Code-Figma Token Alignment**
Code and Figma tokens stay in seamless consistency, with narrow, documented exceptions. See [Principles: Exceptions](00-principles.md#exceptions).

### **Figma-First Token Creation**
- **Primary Rule**: If a token cannot be used in Figma, it should not be created
- **Implementation Flexibility**: Developers can work around code limitations through creative implementation
- **Design Intent Preservation**: All design decisions preserved (tokenized or documented)

---

## **Token Architecture Hierarchy**

### **Layer Structure**
```
ob.{layer}.{category}.{...path}

Foundation Layers:
  g  → Global tokens (system-wide foundation)
  p  → Primitive (raw foundation values)

Semantic Layers:
  s1 → Lightness (light/dark mode switching)
  s2 → Emphasis (high/low, only the interaction fg/bg/border tokens)
  s  → Compilation (complete semantic colors, the tier consumers use)

Application Layers:
  c  → Component tokens
  h  → HTML element tokens
```

### **Reference Hierarchy Rules**
1. **Consumers use ob.s only**: component (`ob.c`) and HTML (`ob.h`) tokens, designers and developers reference `ob.s` tokens
2. **Never consume primitives directly**: components must never reference `ob.p.*` tokens
3. **Color chain**: most `ob.s` color tokens reference S1: `ob.s` → S1 → primitive. Only the 18 interaction fg/bg/border tokens go through S2: `ob.s` → S2 → S1 → primitive. 3 `ob.s` tokens point straight to a primitive (for example `ob.s.color.neutral.no_color` → `ob.p.color.basic.transparent`)
4. **S1 handles the lightness mode, S2 the emphasis mode**: light/dark values are resolved in S1, high/low values in S2
5. **Global tokens**: `ob.g.*` multipliers are referenced only in the semantic tier, inside formulas (see [No Calculations in Consumer Layers](#no-calculations-in-consumer-layers))

### **Token Naming**
Complete naming conventions and patterns are documented in [Token Naming Conventions](02-naming.md).

---

## **Semantic Layer System (S1/S2/ob.s)**

### **S1: Lightness Layer**
- **Purpose**: Light/dark mode switching
- **Files**: `03_semantic/color/s1_lightness/light.json`, `dark.json`
- **References**: Primitives
- **Usage**: Referenced by S2 and ob.s, never consumed directly

### **S2: Emphasis Layer**
- **Purpose**: High/low emphasis, only for the 18 interaction fg/bg/border tokens
- **Files**: `03_semantic/color/s2_emphasis/high.json`, `low.json`
- **References**: S1 interaction tokens (`emphasis_high` or `emphasis_low`)
- **Usage**: Referenced only by ob.s, never consumed directly

### **ob.s: Compilation Layer**
- **Purpose**: Complete semantic color collection (no modes of its own)
- **File**: `03_semantic/color/compiled.json`
- **References**: S1 for most tokens, S2 for the 18 interaction fg/bg/border tokens, a primitive for 3 tokens
- **Usage**: **The only color tier for consumers**: designers, developers, component and HTML tokens

---

## **Token Categories**

### **Color Tokens**
- **Structure**: primitives `ob.p.color.{color_name}.{shade}`; semantic `ob.s.color.{family}.{property}.{level}.{inversity}`
- **Examples**: `ob.p.color.red.50`, `ob.s.color.neutral.fg.contrast_high.inversity_normal`
- **Modes**: lightness (light/dark) through S1; emphasis (high/low) through S2, for interaction tokens only

### **Spacing Tokens**
- **Structure**: in the semantic tier, spacing is a group inside dimension: `ob.s.dimension.{static|dynamic}.{mode_collection}.{group}.{size}.{px|rem}`. Component and HTML tokens use a `spacing` segment.
- **Examples**: `ob.s.dimension.dynamic.ui_scale.spacing.md.px`, `ob.h.link.spacing.gap`
- **Scaling**: Mathematical multipliers prevent token explosion

### **Typography Tokens**
- **Structure**: `ob.{layer}.typography.{category}.{...path}`
- **Examples**: `ob.s.typography.scale.dynamic.font_size.lg`, `ob.h.typography.context.h1.font_size`
- **Scaling**: dynamic tokens multiply a unitless primitive by the ui_scale typography multiplier, rounded with `roundTo(..., 0)`; static tokens use fixed rem primitives

### **Dimension/Sizing Tokens**
- **Structure**: `ob.{layer}.dimension.{category}.{...path}`
- **Examples**: `ob.s.dimension.dynamic.ui_scale.element.md.rem`, `ob.c.{component}.dimension.height` (pattern for future components)
- **Modes**: Support density and ui_scale scaling

---

## **Global Token System**

### **Multiplier Architecture**
**Purpose**: Enable proportional scaling without token explosion

**Structure Pattern**:
```
ob.g.mode_collection.{mode_collection}.multiplier.{category}.{size}
```

**Examples**:
```
ob.g.mode_collection.ui_scale.multiplier.dimension.sm    → 0.8   (80% scaling)
ob.g.mode_collection.ui_scale.multiplier.dimension.md    → 1     (100% baseline)  
ob.g.mode_collection.ui_scale.multiplier.dimension.lg    → 1.25  (125% scaling)
```

**Usage**: Mathematical scaling maintains relationships while enabling modes

### **What `ob.g` holds**
All `ob.g` tokens sit under `ob.g.mode_collection`. See [Configuration & documentation tokens](#configuration--documentation-tokens) below.

---

## **File Structure vs Token Names**

### **CRITICAL: Structure Independence**
**Token names DO NOT follow folder and JSON file naming conventions.**

**Example**:
```
File: src/lib/themes/01_global/mode_collection/ui_scale.json
Token Name: ob.g.mode_collection.ui_scale.multiplier.dimension.md
```

**Rule**: You cannot create tokens by knowing only file paths. You must understand the documented architecture patterns and naming conventions.

---

## **Technical Architecture Requirements**

### **No Calculations in Consumer Layers**

All calculations, particularly those involving global-tier (01_global) multipliers (`ob.g.*`), **must** occur exclusively within the semantic layer (`ob.s`). Component layers (`ob.h`, `ob.c`) are forbidden from performing calculations and must consume pre-defined `static` or `dynamic` semantic tokens. See the [Reference Hierarchy Rules](#reference-hierarchy-rules) above.

### **Architecture Examples**

#### Do: Consume pre-defined semantic tokens in components
Component-level tokens should directly reference a token from the semantic layer (`ob.s`). This keeps the component layer clean and free of logic.

```json
// In: 05_html/link/link.json (Component Layer)
{
  "color": {
    "hover": {
      "$value": "{ob.s.color.interaction.fg.contrast_low.inversity_normal}"
    }
  }
}
```

#### Don't: Perform calculations in the component layer
Calculations using global-tier (01_global) multipliers (`ob.g.*`) are strictly forbidden at the component (`ob.h`, `ob.c`) level. All calculations must be done in the semantic layer.

```json
// In: 05_html/link/link.json (Component Layer)
// Not allowed
{
  "font_size": {
    "$value": "{ob.p.font_size_unitless.400} * {ob.g.mode_collection.ui_scale.multiplier.typography.md}"
  }
}
```

---

## **Configuration & documentation tokens**

Most tokens hold a styling value. A small group does not: these tokens configure the modes or document the token families.

### **Mode-collection config: `ob.g.mode_collection.*`**

Defines the seven mode collections: lightness, emphasis, ui_scale, density, typography_context, motion, viewport.

- **Per mode**: the class that will activate the mode in code later, for example `ob.g.mode_collection.lightness.dark.selector` = `.ob-lightness-dark` (`$type: "other"`). The base mode has the value `default`: it needs no class. The viewport collection uses `ob.g.mode_collection.viewport.css_selector.<mode>`.
- **ui_scale and density**: the multipliers (`$type: "number"`).
- **viewport**: the breakpoints, the range bounds and `ob.g.mode_collection.viewport.min_supported_width`.

In Figma, each mode collection is a variable collection, with one Figma mode per mode.

### **Documentation nodes**

One per token family: `<family>._docs.token_family_info`, holding the family's description as text (`$type: "text"`). See Signal 1 below.

---

## **Token Classification**

Most tokens are ordinary, consumable design values. A few are "special": documentation nodes, or values that one environment uses and the other does not. There is no hidden flag system. A token's role is readable from three visible signals: its name, its tier, and its description.

### **Signal 1: Name (token vs documentation)**

A node named `_docs.token_family_info` is a documentation node, **not a styling token**. It holds the description of a token family and carries the label `[DOCS-ONLY]` (Signal 3). Ignore it when you pick tokens. Every other node is a real token.

### **Signal 2: Folder / tier (who consumes it)**

The tier a token lives in says whether it is for direct use:

- **Primitive (`ob.p.*`)**: raw material; never consumed directly (see the [Reference Hierarchy Rules](#reference-hierarchy-rules) above).
- **S1 (`ob.s1.*`) and S2 (`ob.s2.*`)**: internal steps of the color chain; never consumed directly.
- **Semantic (`ob.s.*`), component (`ob.c.*`), HTML (`ob.h.*`)**: the working tokens consumers use.

### **Signal 3: Description (consumption labels)**

A token's `$description` may begin with **at most one** label. The label lives in the description because the description is the only field that publishes through to Figma, where designers can read it.

| Label | Meaning |
|---|---|
| *(none)* | Normal: used in both Figma and code. |
| `[FIGMA-ONLY]` | Figma applies it automatically; developers can ignore it. |
| `[NO-FIGMA]` | Kept out of Figma on purpose; developers apply it in code. |
| `[DOCS-ONLY]` | The description of a token family, on every documentation node. Not a design value. |

In code, skip every token whose `$description` starts with `[FIGMA-ONLY]` or `[DOCS-ONLY]`.

`[NO-FIGMA]` records a decision. The token stays out of Figma in one of three ways: a tool does not accept it, its token set is not exported (status `source` in Tokens Studio, for example the mode selectors), or a cleanup script removes it after the export. A token that should be in Figma but that a tool cannot take yet, for example the rem values, has no label.

### **`$extensions`**

The DTCG format (Design Tokens Community Group of the W3C; not a W3C standard) reserves the `$extensions` key for non-standard, tooling-specific metadata. **Oblique does not use `$extensions` to classify or mark tokens**: classification uses the three signals above. `$extensions` carries no Oblique metadata and is not read by the build, the resolver, or Figma.

Tokens Studio writes its own `$extensions` entry on some tokens (for example a colour modifier). That belongs to Tokens Studio and is not an Oblique marker.
