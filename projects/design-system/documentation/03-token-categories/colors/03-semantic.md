# Semantic Colors

**About this document:** This document defines the semantic color system structure, static colors, and organization within the Oblique Next Design System.

**Scope:** All semantic color tokens including hierarchical layers, static values, and category organization.

---

## **Semantic Color Architecture**

The semantic color system is organized into **layers** (S1, S2, `ob.s`) and a few **static values**.

### **File Structure**

```
src/lib/themes/03_semantic/color/
├── s1_lightness/          # S1: light/dark mode
│   ├── light.json         # Light mode colors
│   └── dark.json          # Dark mode colors
├── s2_emphasis/           # S2: high/low emphasis
│   ├── high.json          # High emphasis colors
│   └── low.json           # Low emphasis colors
└── compiled.json          # ob.s: the complete semantic color set
```

### **Semantic Level System Logic**

#### **S1 - Lightness Semantic Level** (`s1_lightness/`)
- **Purpose**: Light/dark mode adaptation
- **Contains**: `neutral`, `interaction`, `status`, `free` and `navigation` categories
- **Files**: `light.json`, `dark.json`
- **Reference**: S1 tokens reference primitives
- **Inversity**: Most tokens have flat `inversity_normal` and `inversity_flipped` variants (not a separate semantic level)
- **Example token**: `ob.s1.color.neutral.bg.contrast_high.inversity_normal`

#### **S2 - Emphasis Semantic Level** (`s2_emphasis/`)
- **Purpose**: High/low emphasis for interactive elements
- **Contains**: The interaction `fg`, `bg` and `border` tokens only
- **Files**: `high.json`, `low.json`
- **Reference**: All S2 tokens reference S1 tokens
- **Example token**: `ob.s2.color.interaction.fg.contrast_low.inversity_normal`

#### **ob.s - Semantic Compilation** (`compiled.json`)
- **Purpose**: Complete, clean collection of all semantic colors
- **Contains**: All categories (neutral, interaction, status, free, brand, navigation)
- **File**: `compiled.json`
- **Reference**: Most tokens reference S1. The 18 interaction `fg`, `bg` and `border` tokens reference S2. Three static tokens reference a primitive directly (see [Static Colors](#static-colors)).
- **Usage**: The only tier that components and projects use
- **Inversity**: Flat inversity variants are kept in `ob.s` (not a mode)
- **Example token**: `ob.s.color.neutral.fg.contrast_highest.inversity_normal`

---

## **Static Colors**

Static colors do not depend on a mode. They are the same in light and dark mode and in every emphasis mode. Three `ob.s` tokens are static: they point straight to a primitive.

| Token | Value | Use |
|---|---|---|
| `ob.s.color.brand.1` | `{ob.p.color.basic.federal_red}` | Federal identity color (Bundesrot) |
| `ob.s.color.brand.2` | `{ob.p.color.basic.white}` | Second federal color |
| `ob.s.color.neutral.no_color` | `{ob.p.color.basic.transparent}` | Transparent elements: hidden borders, transparent backgrounds |

For the brand tokens, see [Brand Colors](05-semantic-brand.md).

---

## **Category Organization**

The semantic color system is organized into these main categories:

### **Brand Category**
- **Location**: `compiled.json` only (static, no S1 entry)
- **Purpose**: Federal identity
- **Includes**: `brand.1` (federal red) and `brand.2` (white)

### **Neutral Category**
- **Location**: S1 (`s1_lightness/`) + `ob.s` (`compiled.json`)
- **Purpose**: Non-interactive UI elements
- **Includes**:
  - Background colors (`bg`)
  - Text and icon colors (`fg`)
  - Border colors (`border`)
  - Shadow colors (`shadow`)
  - Transparent utility (`no_color`)

### **Interaction Category**
- **Location**: S1 (`s1_lightness/`) + S2 (`s2_emphasis/`) + `ob.s` (`compiled.json`)
- **Purpose**: Interactive UI elements
- **Naming**: Tokens are not named after a state (`selected`, `enabled`, ...). They use a contrast scale. The component picks the token for each state.
- **Includes**:
  - `fg`, `bg`, `border`: follow the emphasis mode (through S2)
  - `emphasis_none`: hover and active feedback with no emphasis level (no S2 entry)
  - `visited`: visited links
  - `focus_ring`: keyboard focus

### **Status Category**
- **Location**: S1 (`s1_lightness/`) + `ob.s` (`compiled.json`)
- **Purpose**: System state communication
- **Includes**:
  - Five statuses: `info`, `resolved`, `critical`, `attention`, `fatal`
  - Foreground and background variations (`fg`, `bg`)

### **Free Category**
- **Location**: S1 (`s1_lightness/`) + `ob.s` (`compiled.json`)
- **Purpose**: Colors with no meaning in the design system. A project can take one of them for its own meaning (for example its own status), or use them for tags, categories and data visualization
- **Includes**:
  - Five hues: cobalt, indigo, pink, teal, yellow
  - Foreground and background variations (`fg`, `bg`)
  - No emphasis variations

### **Navigation Category**
- **Location**: S1 (`s1_lightness/`) + `ob.s` (`compiled.json`)
- **Purpose**: Navigation elements (top navigation bar, left navigation panel, tabs)
- **Includes**:
  - Foreground, background and border colors (`fg`, `bg`, `border`)
  - One token per state: enabled, hover, focus, pressed, selected, disabled
  - No emphasis variations

### **Contrast Levels per Category**

Semantic color tokens use a **contrast scale** (`lowest` → `low` → `medium` → `high` → `highest`) to express visual weight. The number of levels differs per category:

| Category        | Contrast levels used                              |
|-----------------|---------------------------------------------------|
| **Neutral**     | All 5: `lowest`, `low`, `medium`, `high`, `highest` |
| **Status**      | 4: `low`, `medium`, `high`, `highest`             |
| **Interaction** | 3: `low`, `medium`, `high`                        |
| **Free**        | 4: `low`, `medium`, `high`, `highest`             |

Only the **Neutral** category (`fg` and `bg`) has the full 5-level scale. The number of options is kept small on purpose, so that projects make consistent design choices.

---

## **Token Resolution Flow**

### **Layered Token Examples**

Interaction token (light mode, high emphasis):
```
ob.s.color.interaction.fg.contrast_high.inversity_normal
└─ S2 (high):  ob.s2.color.interaction.fg.contrast_high.inversity_normal
   └─ S1 (light): ob.s1.color.interaction.emphasis_high.fg.contrast_high.inversity_normal
      └─ primitive: ob.p.color.steelblue.800
```

Neutral token (no S2):
```
ob.s.color.neutral.fg.contrast_highest.inversity_normal
└─ S1: ob.s1.color.neutral.fg.contrast_highest.inversity_normal
   └─ primitive: ob.p.color.cobalt.900 (light) / ob.p.color.basic.white (dark)
```

Static token:
```
ob.s.color.brand.1 → {ob.p.color.basic.federal_red} → #ff0000
```

### **Inversity as Flat Property**
- **Not a layer or mode**: inversity is a token variant
- **Not dark mode**: `inversity_flipped` is a flipped surface inside one lightness mode
- **Available on most tokens**: most tokens have both `inversity_normal` and `inversity_flipped`
- **Component-level choice**: the component chooses which inversity variant to use

---

## **Usage Guidelines**

### **When to Use Layered Colors (S1/S2)**
- **UI backgrounds** that should adapt to the lightness mode
- **Interactive elements** that need emphasis variations
- **Text colors** that should keep their contrast role in all modes
- **Component colors** that should follow the modes

### **When to Use Static Colors**
- **Brand elements** that must keep their visual identity
- **Logo colors** that should never change
- **Transparent/utility** values that are always the same

### **Anti-Patterns**
- **Don't use static colors** for general UI backgrounds
- **Don't use layered colors** for brand elements
- **Don't mix static and layered** without a reason
- **Don't create static colors** for values that should follow the modes

---

## **File Organization Rationale**

### **Why Separate Files by Layer?**
1. **Dimensional separation**: Each layer represents a different axis of variation
2. **Figma integration**: Each file corresponds to a Figma variable mode
3. **Maintenance clarity**: Easy to understand which tokens change together

---

## **Contrast Pairings**

Check each foreground/background pair on the color contrast pairing pages in the Figma file.
