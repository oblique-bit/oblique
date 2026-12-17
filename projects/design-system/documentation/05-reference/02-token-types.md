# Token Types

**Purpose**: Reference for all token types used in Oblique, including tooling compatibility and standard alignment  
**Audience**: Design system maintainers, designers, engineers  
**Related**: [Architecture](../01-introduction/01-architecture.md) | [Token Naming](../01-introduction/02-naming.md)

---

## What is a token type

A token type declares the semantic category of a token's value: what kind of thing it represents. It is distinct from the value itself and from the token's name.

### Where the type lives

A token type appears in two places:

**1. In the JSON source: as `$type`**

Every token object in Oblique's token files carries a `$type` field:

```json
{
  "background": {
    "$type": "color",
    "$value": "{ob.p.color.blue.500}"
  }
}
```

This annotation is the authoritative declaration. It controls how Tokens Studio interprets and exports the token.

**2. In the token path: as the `{type}` segment**

The same type must also appear as a segment in the token key itself (the `ob.{layer}.{type}.{...path}` structure). This makes the type readable without opening the JSON:

```
ob.h.link.color.default
        ↑
        type = color
```

See [Requirement R1](#r1-type-must-appear-in-the-token-path) for the full rule.

### Where the type lands

Beyond the source JSON, the type determines how a token is handled downstream:

**Figma Variables**: Tokens Studio maps each `$type` to one of Figma's four variable types: Color, Number, String, or Boolean. This mapping is not always one-to-one. A `spacing` token, for example, arrives in Figma as a Number variable. The Figma variable type does not need to match the source `$type` precisely: what matters is that the token lands in Figma as a bindable variable.

**Code (later)**: developers will use the tokens as CSS custom properties. The type then sets the value format, for example a `px` or `rem` unit for a `dimension` token. The type is also readable directly from the token path.

---

## Tools and the DTCG Format

- **Tokens Studio**: the authoring tool. It supports both the official types of the DTCG format (Design Tokens Community Group of the W3C; not a W3C standard) and its own unofficial types.
- **Figma Variables**: a token must land in Figma as a variable (Color, Number, String, or Boolean) or as a style. The Figma variable type does not need to match the source `$type` precisely. For example, `spacing` arrives as a Number variable.
- **DTCG format**: the stable version is 2025.10 (Final Community Group Report, 28 October 2025). Figma and Tokens Studio do not yet fully support it.

---

## Requirements

### R1: Type must appear in the token path

The `$type` field in JSON is only visible inside the source file. Design system consumers (engineers integrating tokens into apps, designers reading token documentation) must be able to identify a token's type from the token key alone, without inspecting the JSON.

**Requirement**: Every token path must contain the type as a path segment (the `{type}` position: `ob.{layer}.{type}.{...path}`).

```
ob.h.link.color.default                    OK     type is "color"
ob.h.link.spacing.gap                      OK     type is "spacing"
ob.h.link.motion.duration                  OK     type is "motion"
ob.h.link.default                          wrong  type "color" is not readable from the path
ob.h.link.gap                              wrong  type cannot be inferred
```

This makes the token path self-describing and reduces reliance on tooling to understand token intent.

### R2: Path segment and `$type` must correspond

The `{type}` path segment and the `$type` annotation must refer to the same semantic concept. They do not need to be word-for-word identical (since `$type` is controlled by tooling conventions while the path segment is controlled by Oblique naming conventions), but the mapping must be explicit and consistent.

Defined mappings:

| Path segment | `$type` value(s) | Notes |
|--------------|------------------|-------|
| `color` | `color` | Direct match |
| `dimension` | `dimension`, `sizing`, `borderRadius`, `borderWidth` | All TS unofficial types that convert to `dimension` |
| `spacing` | `spacing` | Direct match. Standalone path segment, see [Dimension & Spacing](#dimension--spacing) below |
| `typography` | `typography`, `fontSizes`, `fontWeights`, `fontFamilies`, `lineHeights`, `letterSpacing`, `paragraphSpacing`, `textCase`, `textDecoration`, `textAlign` | Typography composite or its sub-properties |
| `motion` | `duration`, `cubicBezier` | Motion timing (`…motion.duration.*`) and curves (`…motion.easing.*`) |
| `shadow` | `boxShadow` | TS composite name for DTCG `shadow` |
| `border` | `border` | DTCG composite |
| `multiplier` | `number` | Unitless ratio or scale factor |

> **`$type` values are immutable: do not rename them.** These identifiers are Tokens Studio's internal conventions. Renaming any `$type` value (e.g. `boxShadow` → `box_shadow`) causes Tokens Studio to fall back to `other`, silently dropping the token from all Figma export pipelines. The path segment (left column) follows Oblique's snake\_case rule; the `$type` value (right column) follows Tokens Studio's camelCase convention. Both are intentional and coexist by design. See [Tokens Studio `$type` Exceptions](../01-introduction/02-naming.md#tokens-studio-type-exceptions) in the naming reference.

> **Note on `other`**: `other` is the correct type for a token that carries no styling value: the mode selectors (see *Configuration & documentation tokens* in [Architecture](../01-introduction/01-architecture.md)). They are intentionally `other` and need no `{type}` path segment: rule R1 exists so consumers can read a *styling* type from the path, which does not apply here. `other` is a problem only when used as a catch-all on a token that does hold a styling value. The documentation nodes (`_docs.token_family_info`) carry no styling value either, but use `text`, so that they reach Figma as string variables.

Per the DTCG format, type must not be inferred from the file or folder an object is stored in. The `$type` annotation is authoritative. The `{type}` path segment and `$type` must independently convey the type: neither replaces the other.

---

## Figma Variable Types (4 native types)

Figma supports only four variable types. All token values ultimately resolve to one of these:

| Figma Type | Accepts | Notes |
|------------|---------|-------|
| **Color** | Hex strings, rgba | Applied to fills, strokes, shadows, text colors |
| **Number** | Integers, decimals | Applied to corner radius, spacing, font size, font weight, opacity, stroke width, shadow values |
| **String** | Text strings | Applied to font family, font style, font weight (name), text content |
| **Boolean** | `true` / `false` | Applied to layer visibility, variant properties |

Figma has **no native type for duration, gradients, or composite tokens** (typography, shadow, border). These either resolve to multiple Number/Color variables or are handled via Figma Styles instead. For Oblique's purposes, this is not a blocking issue: tokens that arrive in Figma as a Number rather than a hypothetical Dimension variable are still usable. Figma type precision is not a requirement.

---

## Token Types Reference Table

The tables below list the types used in Oblique token files (via `$type`), mapped to their tooling and standard equivalents.

### Legend for support levels

- **Native**: first-class support, maps directly without transformation
- **Supported**: works in the tool; may require configuration or transforms
- **Unofficial**: tool-specific type, not in the DTCG format
- **Partial**: limited support; some properties may not sync
- **Not supported**: cannot be used without workaround
- **Not specified**: not defined in the DTCG format

---

### Color & Visual

| Oblique `$type` | DTCG | Tokens Studio | Figma Variables | Notes |
|-----------------|----------|---------------|-----------------|-------|
| `color` | `color` (§8.1) | Native | **Color** | Full round-trip support. Handles light/dark via mode aliasing. |
| `boxShadow` | `shadow` (§9.6) | Unofficial composite | **Effect Style** | Exported as Figma Effect Style, not a Variable. The `$type` identifier must be exactly `boxShadow` (camelCase): Tokens Studio uses this string to route the token into the Effect Style pipeline. Renaming it breaks export silently. |
| `border` | `border` (§9.4) | Supported composite | Not supported as composite | Border width and color can each bind to Number/Color variables. Style property cannot. |

---

### Dimension & Spacing

| Oblique `$type` | DTCG | Tokens Studio | Figma Variables | Notes |
|-----------------|----------|---------------|-----------------|-------|
| `dimension` | `dimension` (§8.2) | Native | **Number** | Official. Value must include `px` or `rem` unit. |
| `spacing` | Not specified | Unofficial → `dimension` | **Number** | Tokens Studio–specific. Figma binds as Number. |
| `sizing` | Not specified | Unofficial → `dimension` | **Number** | Tokens Studio–specific. Figma binds as Number. |
| `borderRadius` | Not specified | Unofficial → `dimension` | **Number** | Unofficial. |
| `borderWidth` | Not specified | Unofficial → `dimension` | **Number** | Unofficial. |
| `number` | `number` (§8.7) | Native | **Number** | Unitless. Used for multipliers, ratios, percentages. Official DTCG type. |

---

### Typography

| Oblique `$type` | DTCG | Tokens Studio | Figma Variables | Notes |
|-----------------|----------|---------------|-----------------|-------|
| `typography` | `typography` (§9.8) | Supported composite | **Text Style** | Figma cannot bind a full typography composite to a Variable. Tokens Studio exports it as a Figma Text Style. Individual sub-properties (fontSize, fontWeight, etc.) can each also bind to Number or String variables when exported separately. |
| `fontSizes` | `dimension` (fontSize sub-value) | Unofficial → `dimension` | **Number** | Tokens Studio name. Official DTCG sub-value. Figma binds as Number. |
| `fontWeights` | `fontWeight` (§8.4) | Unofficial → `fontWeight` | **Number** (numeric only) | Figma supports font weight as Number variable. String weights (e.g. "bold") are not bindable as variables. |
| `fontFamilies` | `fontFamily` (§8.3) | Unofficial → `fontFamily` | **String** | Figma binds as String. Must match exact installed font name. |
| `lineHeights` | Not specified | Unofficial → `number` | **Number** | Not in the DTCG format. Figma binds as Number (interpreted as `%`). |
| `letterSpacing` | `dimension` (sub-value) | Unofficial → `dimension` | **Number** | Figma interprets letter spacing in `px`, not `%`. |
| `paragraphSpacing` | Not specified | Unofficial → `dimension` | **Number** | Figma-specific text property. Not in the DTCG format. |
| `textCase` | Not specified | Unofficial → `string` | **String** | Not in the DTCG format. |
| `textDecoration` | Not specified | Unofficial → `string` | **String** | Not in the DTCG format. |
| `textAlign` | Not specified | Unofficial → `string` | Not supported | No Figma variable binding. Applied via Style or code only. |

---

### Animation & Motion

| Oblique `$type` | DTCG | Tokens Studio | Figma Variables | Notes |
|-----------------|----------|---------------|-----------------|-------|
| `duration` | `duration` (§8.5) | Native | No duration type | Official DTCG type. Value must include `ms` unit. |
| `cubicBezier` | `cubicBezier` (§8.6) | Native | No cubicBezier type | Official DTCG type. Array of 4 numbers defining a timing curve. |

---

### Structural & Utility

| Oblique `$type` | DTCG | Tokens Studio | Figma Variables | Notes |
|-----------------|----------|---------------|-----------------|-------|
| `other` | Not specified | Unofficial | Not supported | Tokens Studio's type for values with no styling meaning. Correct for the mode selectors (*Configuration & documentation tokens*). A problem only when used as a catch-all on a token that has a real styling value. |
| `text` | Not specified | Unofficial → `string` | **String** | Tokens Studio label for string/text tokens. Used by the documentation nodes (`_docs.token_family_info`). |
| `asset` | Not specified | Unofficial | Not supported | Asset references, for example an icon name. Not in the DTCG format. No Figma variable binding. |

---

## Composite Token Figma Export Behaviour

Composite tokens cannot map to Figma Variables (Figma only accepts single-value tokens). Tokens Studio handles each composite type differently:

| `$type` | Figma output | How it works |
|---|---|---|
| `typography` | **Text Style** | Tokens Studio creates a named Figma Text Style. Each sub-property of the composite (fontFamily, fontWeight, fontSize, …) is mapped to the Style. Sub-properties can additionally be exported as individual Number/String variables when exported separately. |
| `boxShadow` | **Effect Style** | Tokens Studio creates a named Figma Effect Style. The composite value (offsetX, offsetY, blur, spread, color) is applied as a drop shadow or inner shadow effect. **The `$type` identifier must be exactly `boxShadow`**: Tokens Studio uses this exact string to identify Effect Style candidates. |
| `border` | No Style | Border composites are not exportable as a named Figma Style. Individual sub-values (border-width, border-color) can be exported as Number/Color variables. |

### Path segment vs `$type` for composite types

The Oblique path segment and the Tokens Studio `$type` value intentionally differ in case for composites:

| Oblique path segment | `$type` (immutable) | Reason |
|---|---|---|
| `shadow` | `boxShadow` | TS convention; must stay `boxShadow` for Effect Style routing |
| `typography` | `typography` | Single word: no case conflict |
| `border` | `border` | Single word: no case conflict |

Do not rename `boxShadow` to `box_shadow` in `$type` fields. The path segment `shadow` is correct snake\_case. Only the `$type` value is the exception.

### Types in the DTCG format

Types defined in the stable version 2025.10 (28 October 2025):

**Scalar types** (§8): `color`, `dimension`, `fontFamily`, `fontWeight`, `duration`, `cubicBezier`, `number`

**Composite types** (§9): `strokeStyle`, `border`, `transition`, `shadow`, `gradient`, `typography`

**Not yet in spec** (planned): font style, percentage/ratio, file/asset

The spec explicitly states that tools **must not** use groups to infer type: only `$type` declarations count. The format allows only its own types: every token must use one of them. Unofficial Tokens Studio types are therefore converted to DTCG types during the build.

---

## References

- Design Tokens Community Group (DTCG, a W3C Community Group): [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/#types)
- Tokens Studio: [Token Types Documentation](https://docs.tokens.studio/manage-tokens/token-types)
- Figma: [Overview of Variables, Collections, and Modes](https://help.figma.com/hc/en-us/articles/14506821864087)
- `@tokens-studio/sd-transforms`: [SD-Transforms preprocessor](https://github.com/Tokens-studio/sd-transforms/?tab=readme-ov-file#using-the-preprocessor)
