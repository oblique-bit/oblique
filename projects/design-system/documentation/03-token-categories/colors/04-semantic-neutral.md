# Neutral Colors

**About:** Foundational colors for backgrounds, text, borders, and shadows.  
**Token Path:** `ob.s.color.neutral.*`  
**Architecture:** See [Semantic Color Architecture](03-semantic.md) for system overview.

---

## Token Structure

Neutral tokens use three name patterns:

```
ob.s.color.neutral.{fg|bg}.{contrast_level}.{inversity}
ob.s.color.neutral.border.{subtle|medium|strong}.{inversity}
ob.s.color.neutral.shadow.{first|second}
```

- **`contrast_level`**: `contrast_lowest`, `contrast_low`, `contrast_medium`, `contrast_high`, `contrast_highest`
- **`inversity`**: `inversity_normal` (default) or `inversity_flipped` (a flipped surface inside one lightness mode, not dark mode)
- **Shadow tokens** have no inversity variant.
- **One static utility** has no level and no inversity: `ob.s.color.neutral.no_color` (transparent).

**Properties:**
- `bg`: Background colors for surfaces, containers, layouts
- `fg`: Foreground colors for text and icons
- `border`: Border colors for component outlines, dividers
- `shadow`: Shadow colors for depth

## Roles per Level

The roles below follow the token descriptions in the JSON.

**Background (`bg`):**

| Level | Role |
|---|---|
| `contrast_highest` | Maximum-contrast surfaces; avoid on large areas that need to recede |
| `contrast_high` | Distinct surfaces that need strong background separation |
| `contrast_medium` | Elevated surfaces and content containers |
| `contrast_low` | Subtle surface differentiation and secondary areas |
| `contrast_lowest` | Value: `ob.p.color.cobalt.300` in light and dark mode and in both inversity variants |

**Foreground (`fg`):**

| Level | Role |
|---|---|
| `contrast_highest` | Headings, primary content, maximum legibility |
| `contrast_high` | Body text, primary labels, standard readable content |
| `contrast_medium` | Secondary labels and supporting content |
| `contrast_low` | Supplementary or de-emphasized text; avoid where readable body text is needed |
| `contrast_lowest` | Placeholder text or minimum-visibility elements |

**Border (`border`):**

| Level | Role |
|---|---|
| `subtle` | Low-emphasis dividers and structural separators |
| `medium` | Standard form controls, table cells, and contained areas |
| `strong` | Selected states and maximum-emphasis borders |

For keyboard focus, use `ob.s.color.interaction.focus_ring`.

**Shadow (`shadow`):**

| Token | Role |
|---|---|
| `first` | Primary depth layer: near-surface elevation on raised elements |
| `second` | Secondary depth layer: deeper elevation or layered shadows on raised elements |

For the composite shadow tokens, see [Shadow Tokens](../04-shadow.md).

## Component Applications

### Primary Purpose: Content Structure & Organization

Neutral colors are the main semantic tool to organize and structure information. Background colors create visual boundaries. They help users understand how content is related, nested and grouped, without decorative color.

**Key Applications:**
- **Information Architecture**: Cards, panels, and sections that group related content
- **Visual Hierarchy**: Different background levels that show content importance and nesting
- **Content Boundaries**: Clear separation between different types of information
- **Structural Foundation**: The neutral canvas that lets other semantic colors (status, interaction) communicate

## Neutral Color Architecture

**Note**: Neutral colors skip the S2 emphasis level. They go from S1 (lightness) directly to `ob.s`. For details, see [Semantic Colors Architecture](03-semantic.md).

### Static Utility
`ob.s.color.neutral.no_color` points straight to `ob.p.color.basic.transparent`. It is the same in every mode.
- **Transparent elements**: Hidden borders, transparent backgrounds
- **No-color state**: When full transparency is needed

## Technical Implementation

### File Structure
- `src/lib/themes/03_semantic/color/s1_lightness/light.json`: Light mode neutral colors
- `src/lib/themes/03_semantic/color/s1_lightness/dark.json`: Dark mode neutral colors
- `src/lib/themes/03_semantic/color/compiled.json`: `ob.s` neutral colors (neutral has no S2 emphasis file, see the note above)

## Contrast

Check each fg/bg pair on the color contrast pairing pages in the Figma file.

### Usage Recommendations
1. **Text on backgrounds**: Use `fg.contrast_high` for body text and `fg.contrast_highest` for headings and primary content
2. **Subtle elements**: Use lower contrast levels for supporting information
3. **Borders and dividers**: Use `subtle`, `medium` or `strong` to match the emphasis of the separation
