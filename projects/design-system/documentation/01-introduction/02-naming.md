# Token Naming Conventions

**Purpose**: Naming standards and patterns for design tokens  
**Audience**: Design system maintainers, developers, designers  
**Related**: [Architecture](01-architecture.md) | [Token Types](../05-reference/02-token-types.md)

---

## **Token Naming Patterns**

### **Core Patterns**

**Semantic Token Pattern:**
```
ob.{semantic_level}.{type}.{category}.{property}.{variant}
```

**Component Token Pattern:**
```
ob.{component_level}.{component}.{type}.{property}.{variant}.{state}
```

**Global Token Pattern:**
```
ob.g.mode_collection.{mode_collection}.{...path}
```

The `{type}` segment identifies the token's data type (`color`, `dimension`, `typography`, etc.) and must be present in every token path. For the full list of valid types, their mapping to `$type` in JSON, and tooling compatibility, see [Token Types](../05-reference/02-token-types.md).

---

## **Naming Guidelines**

### **Core Rules**
1. **Singular naming** - Use `color` not `colors`
2. **Lowercase only** - All segments lowercase (exception: Tokens Studio `$type` values, see [Tokens Studio `$type` Exceptions](#tokens-studio-type-exceptions) below)
3. **Underscores in folder and file names** - Folders and files also join words with underscores (for example `01_global/mode_collection`, `03_semantic/color/s1_lightness`)
4. **Underscore compounds** - Use underscores for multi-word identifiers within tokens
5. **Two words max** - Keep compound terms concise
6. **Hierarchical order** - Follow established segment order
7. **Reference hierarchy** - Follow proper reference chain (`Component → Semantic → Primitive`), with `ob.g.*` tokens being the exception

### **Tokens Studio `$type` Exceptions**

The `$type` field in token JSON files is controlled by **Tokens Studio conventions**, not Oblique naming rules. These identifiers must match exactly what Tokens Studio expects: changing them to snake_case will cause the token to fall back to `other` type, breaking Figma export.

> **Do not rename `$type` values during naming consistency cleanup.** Only token path segments are in scope for renaming.

Tokens Studio uses camelCase for all unofficial type identifiers, which the DTCG format (Design Tokens Community Group of the W3C; not a W3C standard) does not define:

| `$type` value | Figma output | Rename? |
|---|---|---|
| `boxShadow` | **Effect Style**: must be exactly `boxShadow` | never |
| `fontFamilies` | String variable | never |
| `fontSizes` | Number variable | never |
| `fontWeights` | Number variable | never |
| `lineHeights` | Number variable | never |
| `letterSpacing` | Number variable | never |
| `paragraphSpacing` | Number variable | never |
| `textCase` | String variable | never |
| `textDecoration` | String variable | never |
| `borderRadius` | Number variable | never |
| `borderWidth` | Number variable | never |
| `cubicBezier` | No Figma variable type | never |
| `composition` | Not exported (plugin-only) | never |

**`boxShadow` is particularly critical**: Tokens Studio exports `boxShadow` tokens as Figma **Effect Styles**, not Variables. If the `$type` is changed (e.g. to `box_shadow`), Tokens Studio does not recognise it and the Effect Style is not created. The path segment for shadow tokens uses `shadow` (snake_case) while the `$type` remains `boxShadow`. This is the documented mapping, not an error.

The token **path segment** for these types follows Oblique's snake_case rule as normal. Only the `$type` value is exempt:

```json
{
  "ob": {
    "s": {
      "shadow": {
        "md": {
          "$type": "boxShadow",
          "$value": { ... }
        }
      }
    }
  }
}
```

Here `shadow` (path segment) is snake_case per Oblique convention; `boxShadow` (`$type`) is camelCase per Tokens Studio convention. Both are correct.

### **Layer-Specific Patterns**

#### **Primitive Tokens** - Describe appearance
- **Pattern**: `ob.p.{type}.{name}.{variation}`
- **Examples**: `ob.p.color.red.50`, `ob.p.dimension.px.16`
- **Rule**: Describe *what it looks like*

#### **Semantic Tokens** - Describe intent  
- **Pattern**: `ob.s{level}.{type}.{purpose}.{property}`
- **Examples**: `ob.s.color.neutral.fg.contrast_high`, `ob.s1.color.status.critical.fg`
- **Rule**: Describe *why it's used*

#### **Component Tokens** - Describe usage
- **Pattern**: `ob.c.{component}.{element}.{property}.{variant}.{state}` (custom components) or `ob.h.{element}.{property}.{variant}` (HTML elements)
- **Examples**: `ob.h.link.color.hover`, `ob.c.{component}.border.focus`
- **Rule**: Describe *component-specific styling*

---

## **Primitive vs Semantic Naming**

**Primitive = Appearance** → Describe *what it looks like*  
**Semantic = Intent** → Describe *why it's used*

This separation keeps the abstraction levels clean and the names future-proof:

### **Correct Pattern**
```
ob.p.color.basic.transparent  → transparent (visual appearance)
ob.s.color.neutral.no_color   → references basic.transparent (semantic intent)
ob.c.{component}.bg.secondary → references neutral.no_color (component usage)
```

### **Benefits**
- **Primitive**: Describes visual appearance ("transparent", "blue", "large")
- **Semantic**: Describes usage intent ("no_color", "primary", "emphasis_high")  
- **Component**: Describes component-specific styling, not visual appearance
- **Future-proof**: Changes to semantic meaning won't break component references
- **Timeless naming**: Remains valid regardless of visual changes

### **Example Application**
- **Primitive**: `transparent` → transparent *(what it looks like)*
- **Semantic**: `no_color` → references transparent *(why it's transparent)*
- **Component**: `{component}.bg.secondary` → references no_color *(semantic usage)*

---

## **Compound Units System**

Design tokens use compound units (multi-word identifiers) joined with underscores, for example `contrast_high` or `inversity_normal`. The names are the same in Tokens Studio and in Figma.

### **Key Compound Categories**

#### **Semantic Compounds**
- `inversity_normal` / `inversity_flipped`
- `emphasis_high` / `emphasis_low` / `emphasis_none`
- `contrast_highest` / `contrast_high` / `contrast_medium` / `contrast_low`

#### **State Compounds**
- `bg_disabled` / `fg_disabled`
- `fg_visited`

#### **Property Compounds** (token path segments, snake_case)
- `border_radius` / `font_family` / `font_size` / `font_weight`
- `line_height` / `letter_spacing` / `text_decoration`

> These are **path segment** names, not `$type` values. The corresponding `$type` values use Tokens Studio's camelCase convention (`lineHeights`, `letterSpacing`, etc.). See [Tokens Studio `$type` Exceptions](#tokens-studio-type-exceptions).

---

## **Reference Patterns**

### **Valid Reference Hierarchy**
```
ob.h.link.color.hover → {ob.s.color.interaction.fg.contrast_low.inversity_normal}
ob.s.color.interaction.fg.contrast_low.inversity_normal → {ob.s2.color.interaction.fg.contrast_low.inversity_normal}
ob.s2.color.interaction.fg.contrast_low.inversity_normal → {ob.s1.color.interaction.emphasis_low.fg.contrast_low.inversity_normal}
ob.s1.color.interaction.emphasis_low.fg.contrast_low.inversity_normal → {ob.p.color.cobalt.600}
```
The S2 and S1 steps show the values in the emphasis mode `low` and the lightness mode `light`.

### **Invalid Reference Patterns**
```
ob.h.link.color.hover → {ob.p.color.cobalt.600}                                          (skipping semantic layer)
ob.p.color.cobalt.600 → {ob.s.color.interaction.fg.contrast_low.inversity_normal} (primitive referencing semantic)
ob.s2.color.interaction.fg.contrast_low.inversity_normal → {ob.s.color.interaction.fg.contrast_low.inversity_normal} (S2 referencing ob.s)
```

### **Global Token Exception**
```
ob.s.dimension.dynamic.ui_scale.element.md.px → roundTo({ob.p.dimension.px.8} * {ob.g.mode_collection.ui_scale.multiplier.dimension.md}, 0)
```
A semantic token may reference a global token (`ob.g.*`) next to a primitive, in the same formula. Only the semantic tier does this: component and HTML tokens never use `ob.g` multipliers.

---

## **Names in Figma and Code**

- **Token (JSON, Tokens Studio)**: `ob.s.color.neutral.fg.contrast_high.inversity_normal`
- **Figma variable**: `neutral/fg/contrast_high/inversity_normal`. Figma uses the token path with `/` instead of `.` and shows each segment as a group. The semantic color variables drop the `ob/s/color/` prefix (see [Principles: Exceptions](00-principles.md#exceptions)); all other variables keep the full path, for example `ob/s/dimension/dynamic/density/xs/px`.
- **Later, in code**: developers will use the tokens as CSS custom properties, for example `--ob-s-color-neutral-fg-contrast_high-inversity_normal`.

---

## **Category-Specific Naming**

### **Color Tokens**
- **Structure**: primitives `ob.p.color.{color_name}.{shade}`; semantic `ob.s.color.{family}.{property}.{level}.{inversity}`
- **Examples**: `ob.p.color.red.500`, `ob.s.color.neutral.fg.contrast_high.inversity_normal`
- **Modes**: lightness (light/dark) through S1; emphasis (high/low) through S2, for interaction tokens only

### **Dimension Tokens**  
- **Structure**: `ob.{layer}.dimension.{size_name}`
- **Examples**: `ob.p.dimension.px.16`, `ob.s.dimension.dynamic.ui_scale.element.md.px`
- **Modes**: ui_scale (sm/md/lg), density (compact/standard/spacious), typography_context (interface/prose) and viewport

### **Typography Tokens**
- **Structure**: `ob.{layer}.typography.{property}.{variant}`
- **Examples**: `ob.s.typography.scale.dynamic.font_size.lg`, `ob.h.typography.context.h1.font_size`
- **Modes**: ui_scale (sm/md/lg) and typography_context (interface/prose)

---

## **Best Practices**

### **Naming Strategy**
1. **Start semantic** - Begin with semantic intent, not visual appearance
2. **Layer appropriately** - Use correct abstraction level for each token
3. **Reference properly** - Follow established hierarchy chains
4. **Think future-proof** - Consider how names will age with design changes
5. **Stay consistent** - Follow established patterns within each category

### **Common Pitfalls**
- **Don't mix abstraction levels** - Keep visual and semantic naming separate
- **Don't skip semantic layers** - Always reference through appropriate semantic tokens
- **Don't use visual names semantically** - Avoid `red_button` for semantic tokens
- **Don't break reference chains** - Maintain proper hierarchical references

### **Quality Checks**
- **Semantic names** should describe purpose, not appearance
- **Component tokens** should reference semantic tokens, not primitives
- **Primitive names** should describe visual characteristics
- **Reference chains** should follow established hierarchy patterns
