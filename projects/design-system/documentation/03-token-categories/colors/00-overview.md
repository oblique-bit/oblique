# Color Tokens

**About this document:** This document introduces the color system within the design token architecture of the Oblique Next Design System.

**Scope:** Token fundamentals, [semantic layer architecture](03-semantic.md), and navigation to specialized color documentation.

**Technical Context:** This documentation reflects the current implementation state of the design token architecture. It serves as a development reference and is not intended as a standalone design guide.

---

**Navigation to Color Topics:**
- [**Primitive Colors**](01-primitive.md): Base color values and the role of each color family
- [**Semantic Colors**](03-semantic.md): Layer system, token resolution, and consumption patterns
  - [**Neutral Colors**](04-semantic-neutral.md): Backgrounds, text, borders, shadows
  - [**Brand Colors**](05-semantic-brand.md): Federal identity colors
  - [**Interaction Colors**](06-semantic-interaction.md): Interactive elements, visited links, focus ring
  - [**Status Colors**](07-semantic-status.md): Info, resolved, critical, attention, fatal
  - [**Free Colors**](08-semantic-free.md): Colors with no fixed meaning, for project-specific use

---

## Introduction

The Oblique Next Design System provides one shared color system for federal applications. Each semantic color token has a clear meaning, and it keeps this meaning in light and dark mode.

### Color System Benefits
- **Light and dark mode**: Semantic color tokens resolve to other values in the dark lightness mode.
- **Consistent relationships**: Color relationships stay the same across modes.
- **Inversity**: A component can use a flipped surface (`inversity_flipped`) inside one lightness mode. This is not dark mode.
- **Contrast**: Check each foreground/background pair on the color contrast pairing pages in the Figma file.

### Color Categories

The color system includes these main categories:

#### Brand Colors
Federal identity colors:
- **`brand.1`**: Federal red (Bundesrot), the primary federal identity color
- **`brand.2`**: White, the second federal color

[View Brand Colors Documentation →](05-semantic-brand.md)

#### Neutral Colors
Foundational colors for backgrounds, text, borders, and shadows:
- **Background levels**: Surface colors from highest to lowest contrast
- **Foreground levels**: Text and icon colors from highest to lowest contrast
- **Border levels**: Subtle, medium and strong separators
- **Shadow levels**: Colors for depth

[View Neutral Colors Documentation →](04-semantic-neutral.md)

#### Interaction Colors
Colors for interactive elements:
- **`fg`, `bg`, `border`**: Buttons, links, form controls and other focusable elements. They follow the emphasis mode (high/low).
- **`emphasis_none`**: The disabled look, and neutral interactive surfaces such as cards, table rows, menu items and tags. The emphasis mode does not change them.
- **`visited`**: Text color of visited links
- **`focus_ring`**: Focus ring for keyboard focus

[View Interaction Colors Documentation →](06-semantic-interaction.md)

#### Status Colors
Colors that communicate a system or process state:
- **`info`**: General information, tips and announcements. No urgency.
- **`critical`**: Errors, system failures and urgent alerts
- **`resolved`**: A task or a process is complete, with a positive outcome
- **`attention`**: Warnings and items to review. Not critical.
- **`fatal`**: Emergencies, for example a danger to the population

[View Status Colors Documentation →](07-semantic-status.md)

#### Free Colors
Colors with no meaning in the design system: cobalt, indigo, pink, teal, yellow. The project gives them a meaning.
- **Project meaning**: A project takes one of them for its own semantic meaning, for example its own status, at the project's S-level
- **Categories**: Visual grouping, categorization, tagging without workflow meaning
- **Data visualization**: Charts, graphs, and other categorical color needs

[View Free Colors Documentation →](08-semantic-free.md)

#### Navigation Colors
Colors for navigation elements: top navigation bar, left navigation panel and tabs:
- **States**: Foreground, background and border colors for enabled, hover, focus, pressed, selected and disabled
- **Emphasis**: Emphasis mode (high/low) has no effect
- **Brand red**: Reserved for borders and brand indicators; backgrounds use the cobalt scale

## Token Structure

### Semantic Naming Convention
```
ob.s.color.{category}.{group}.{property}.{level}.{inversity}
```

`{group}` exists only in some categories. Some tokens have no `{level}` or no `{inversity}`.

| Pattern | Example |
|---|---|
| `ob.s.color.neutral.{fg\|bg}.{contrast_level}.{inversity}` | `ob.s.color.neutral.fg.contrast_highest.inversity_normal` |
| `ob.s.color.neutral.border.{subtle\|medium\|strong}.{inversity}` | `ob.s.color.neutral.border.medium.inversity_normal` |
| `ob.s.color.neutral.shadow.{first\|second}` | `ob.s.color.neutral.shadow.first` |
| `ob.s.color.interaction.{fg\|bg}.{contrast_level}.{inversity}` | `ob.s.color.interaction.bg.contrast_high.inversity_normal` |
| `ob.s.color.interaction.border.{subtle\|medium\|strong}.{inversity}` | `ob.s.color.interaction.border.strong.inversity_normal` |
| `ob.s.color.interaction.{emphasis_none\|visited}.{property}.{level}.{inversity}` | `ob.s.color.interaction.visited.fg.contrast_high.inversity_normal` |
| `ob.s.color.interaction.focus_ring.{inversity}` | `ob.s.color.interaction.focus_ring.inversity_normal` |
| `ob.s.color.status.{status}.{fg\|bg}.{contrast_level}.{inversity}` | `ob.s.color.status.critical.bg.contrast_low.inversity_normal` |
| `ob.s.color.free.{hue}.{fg\|bg}.{contrast_level}.{inversity}` | `ob.s.color.free.teal.fg.contrast_high.inversity_normal` |
| `ob.s.color.navigation.{fg\|bg\|border}.{state}` | `ob.s.color.navigation.border.selected` |
| `ob.s.color.brand.{1\|2}` | `ob.s.color.brand.1` |

#### Structure Components
- **`category`**: Semantic purpose: `neutral`, `interaction`, `status`, `free`, `navigation`, `brand`
- **`group`**: Status name (`info`, `resolved`, `critical`, `attention`, `fatal`), free hue (`cobalt`, `indigo`, `pink`, `teal`, `yellow`), or interaction branch (`emphasis_none`, `visited`)
- **`property`**: Visual property: `fg`, `bg`, `border`, `shadow`
- **`level`**: `contrast_lowest` to `contrast_highest` for `fg` and `bg`; `subtle`, `medium`, `strong` for `border`
- **`inversity`**: `inversity_normal` or `inversity_flipped`

### Layer Architecture

Colors pass through four tiers. For details, see [Semantic Color Architecture](03-semantic.md).

#### Key Layers Overview
- **Primitives (`ob.p`)**: Base color values
- **Lightness Semantic Level (S1, `ob.s1`)**: Light/dark mode
- **Emphasis Semantic Level (S2, `ob.s2`)**: High/low emphasis, only for the interaction `fg`, `bg` and `border` tokens
- **Semantic (`ob.s`)**: The complete semantic color set. Projects and components use only this tier.

**Note**: Inversity (normal/flipped) is a **flat property** available on most tokens, not a separate layer or mode. Components choose between `inversity_normal` and `inversity_flipped` as needed.

## Cross-Category Consumption

Some components may consume tokens from multiple color categories to create complete interactive experiences:

#### Complex Components
- **Form fields**: Neutral structure + interaction feedback + status validation
- **Navigation**: Neutral content + interaction states + brand accents
- **Status panels**: Status communication + neutral content + interaction controls

#### Consumption Patterns

Components consume color tokens based on their semantic role. For details, see the specialized color documentation:

| Component Type | Primary Category | Documentation Reference |
|---------------|------------------|-------------------------|
| **Branding elements** | brand | [Brand Colors](05-semantic-brand.md) |
| **Typography** | neutral | [Neutral Colors](04-semantic-neutral.md) |
| **Buttons** | interaction | [Interaction Colors](06-semantic-interaction.md) |
| **Form inputs** | interaction + status | [Interaction Colors](06-semantic-interaction.md) + [Status Colors](07-semantic-status.md) |
| **Status indicators** | status | [Status Colors](07-semantic-status.md) |
| **Project-specific meaning, categorical labels, data viz** | free | [Free Colors](08-semantic-free.md) |

#### Design Consistency
When combining categories, maintain:
- **Visual hierarchy**: Status and interaction colors should not compete with content
- **Contrast**: Check each foreground/background pair on the color contrast pairing pages in the Figma file

## Architecture and Implementation

### File Organization
- `src/lib/themes/02_primitive/color.json`: Primitive colors
- `src/lib/themes/03_semantic/color/`: Semantic colors
  - `s1_lightness/light.json`, `s1_lightness/dark.json`: S1, one file per lightness mode
  - `s2_emphasis/high.json`, `s2_emphasis/low.json`: S2, one file per emphasis mode
  - `compiled.json`: `ob.s`, the complete semantic color set

### Token Resolution Flow
```
Component token → ob.s → (S2, interaction fg/bg/border only) → S1 → primitive
```

Three `ob.s` tokens point straight to a primitive: `ob.s.color.brand.1`, `ob.s.color.brand.2` and `ob.s.color.neutral.no_color`.

---

## Advanced Usage Guidelines

**Target Audience**: This section is for:
- **System Designers** creating new components for the design system
- **Product Designers** (design system consumers) who have explored all existing semantic colors and components

**Prerequisites**: Before you use these guidelines, check that you have:
1. Reviewed all existing components for suitable color solutions
2. Explored all relevant semantic color categories (neutral, status, interaction, brand, free)
3. Confirmed that no existing color token meets your needs

### Token Selection Process
1. **Select the semantic category** based on the color's purpose
2. **Choose the property** (`fg`, `bg`, `border`, `shadow`) for the semantic role
3. **Apply the contrast level** that creates the right information hierarchy
4. **Choose the inversity variant**: `inversity_normal`, or `inversity_flipped` for a surface that must stand out

For examples, see [Semantic Color Architecture](03-semantic.md).

### Standard Practices
- **Use semantic tokens only**: Never reference primitive colors directly in components
- **Respect contrast hierarchies**: Higher contrast levels for more important content
- **Stay neutral to the lightness mode**: Let the tokens handle light/dark adaptation
- **Test in every mode**: Check that components work in all modes

### Decorative vs Semantic Color Usage

The system puts semantic color first. Decorative color is allowed when it adds context, but use it sparingly.

- **Semantic first**: Use semantic tokens for content structure (neutral backgrounds), status, interaction states and system feedback.
- **What decoration is**: Visual elements that support understanding but carry no semantic meaning and trigger no interaction. Users must be able to use the interface even if all decorative colors were removed.
- **Prefer non-color decoration**: Photography, icons from the design system icon set (multipurpose icons only), and typography (hierarchy and weight).
- **If you need a decorative color**: Use `ob.s.color.free.*`, see [Free Colors](08-semantic-free.md). Do not pick primitive colors directly. The role of each primitive family is listed in [Primitive Colors](01-primitive.md).
- **Large colored surfaces**: Do not use design system colors for large decorative surfaces. A surface that groups content is not decoration: use neutral background tokens.
- **Isolated color**: A single color with no other colors around it competes with semantic colors (status, interaction, focus). Do not use it as the main decorative element.
