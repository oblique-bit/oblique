# Token Usage Guide

**Purpose**: Practical guide for choosing the right token when building or styling a component  
**Audience**: System consumers (designers, developers) and system maintainers  
**Related**: [Architecture](../01-introduction/01-architecture.md) | [Token Naming](../01-introduction/02-naming.md) | [Token Types](02-token-types.md) | [Color Tokens](../03-token-categories/colors/00-overview.md)

---

## Who This Guide Is For

If you're staring at hundreds of tokens and wondering "which one do I use?", this page is for you. It covers the three most complex token categories (**color**, **dimension** and **typography**) and gives you a decision path for each.

---

## Color Tokens

### Before You Pick a Color: Use Components First

A component carries the right color tokens. When a component covers your need, use it: you do not need to pick a color token. Pick an individual color token only when no component covers your need.

> **Note on this preview**: there are no released components yet. For now, you pick color tokens yourself more often. The steps below help you choose.

---

Color is by far the most complex token category. The system has multiple semantic layers (S1, S2, ob.s), multiple color categories, and two inversity variants. This section starts with the absolute basics and then walks you through the full decision path.

### Getting Started: Your First Two Tokens

Before diving into the full system, here are the two most fundamental color tokens. If you're building anything (a page, a card, a component), you'll almost certainly need a background and a foreground (text) color. These are your starting point:

| What | Token | Description |
|---|---|---|
| **Background** | `ob.s.color.neutral.bg.contrast_highest.inversity_normal` | The standard page/canvas background. Highest contrast: the primary surface everything else sits on. |
| **Foreground (text)** | `ob.s.color.neutral.fg.contrast_highest.inversity_normal` | The standard body text / heading color. Highest contrast: maximum legibility against the background. |

These two tokens give you the most basic readable layout: dark text on a light surface. In the dark lightness mode, the same tokens give light text on a dark surface.

From here, you can layer in more tokens as needed:
- A **high-contrast background** (`ob.s.color.neutral.bg.contrast_high.inversity_normal`) for cards or surfaces that need to stand out from the page
- A **high-contrast foreground** (`ob.s.color.neutral.fg.contrast_high.inversity_normal`) for body text and primary labels (one step below the absolute maximum)
- [**Border**](../03-token-categories/03-border.md) and [**shadow**](../03-token-categories/04-shadow.md) tokens for structural separation

Once you have the basics, use the decision steps below to find the right token for more specific needs.

### Step 1: Do You Need a Token at All?

- **Yes**: if the element participates in the design system in any way (background, text, border, status, interaction feedback, decorative element). This is almost always the case.
- **No**: only for content that lives entirely outside the design system (e.g., an embedded third-party widget or a static raster image). If in doubt, use a token.

### Step 2: Does a Component Token Already Exist?

Before reaching for a semantic token, check if an `ob.c.*` (component-level) token already covers your use case. Component tokens are the highest abstraction and would encode the correct semantic + emphasis + inversity decisions. In this preview, `ob.c` holds only the pseudo header and footer, as examples in Figma. There are no released components, so continue with Step 3.

- If a component token exists → **use it**.
- If you're building a new component, or no component token covers your case yet → continue to Step 3.

### Step 3: Which Color Category?

| Intent | Color category | Typical elements |
|---|---|---|
| Layout structure, text, backgrounds, borders | **Neutral** | Page background, body text, card surfaces, dividers |
| User-interactive elements | **Interaction** | Buttons, links, form controls, hover/focus/active states |
| System feedback | **Status** | Alerts, validation messages, badges (`info`, `critical`, `resolved`, `attention`, `fatal`) |
| Federal identity | **Brand** | Logo area, brand bar (limited use) |
| Project-specific meaning | **Free** | A status of the project, tags, categories, data visualization (no meaning in the design system: the project gives it) |
| Navigation elements | **Navigation** | Top navigation bar, left navigation panel, tabs |

**Detailed documentation per family:**
- [Neutral](../03-token-categories/colors/04-semantic-neutral.md)
- [Interaction](../03-token-categories/colors/06-semantic-interaction.md)
- [Status](../03-token-categories/colors/07-semantic-status.md)
- [Brand](../03-token-categories/colors/05-semantic-brand.md)
- [Free](../03-token-categories/colors/08-semantic-free.md)

### Step 4: Which Property?

Once you know the family, pick the property that matches what you're styling:

| Property | Meaning | Example |
|---|---|---|
| `bg` | Background fill | Card surface, button background |
| `fg` | Foreground (text, icons) | Body text, icon color |
| `border` | Border / stroke | Input border, divider line |
| `shadow` | Drop shadow | Card, dropdown |

### Step 5: Inversity: Normal vs. Flipped

Every semantic color token exists in two inversity variants. This is one of the most important decisions when building components.

#### `inversity_normal`: The Default

Use `inversity_normal` unless you have a specific reason to flip. This is the recommended, standard appearance. The vast majority of components use `inversity_normal`.

#### `inversity_flipped`: The Exception

Use `inversity_flipped` only in these cases:

| Reason | Examples | Rationale |
|---|---|---|
| **Small elements that must visually stand out** | Primary button, badge, tag | Compact elements need the inverted color scheme to create sufficient visual contrast and draw attention |
| **Design decision based on expected component appearance** | Footer | Users expect the footer to appear flipped. This is a deliberate design convention and brand alignment choice |

**Rule of thumb**: If the element is small and needs to pop, or if convention dictates a flipped appearance, use `inversity_flipped`. Otherwise, default to `inversity_normal`.

### Step 6: Which Semantic Level?

| Level | Role | Who consumes it |
|---|---|---|
| **S1** (Lightness) | Light/dark mode switching. Referenced by S2 and ob.s. | **Internal only**: never consumed directly. |
| **S2** (Emphasis) | High/low emphasis, only for the 18 interaction fg/bg/border tokens. References S1. | **Internal only**: referenced only by ob.s. |
| **ob.s** (Compiled semantic) | Complete collection of all semantic colors. References S1 for most tokens and S2 for the 18 interaction tokens. | **The only consumption point**: designers, developers and all component tokens reference this layer. |

**Always consume from ob.s** (`ob.s.color.*`). S1 and S2 are internal layers: they feed into ob.s and are never referenced directly.

### Step 7: Contrast Level

Semantic color tokens use a contrast scale to express visual weight. Check each foreground/background pair on the color contrast pairing pages in the Figma file. The number of levels available differs by category:

| Category | Available contrast levels |
|---|---|
| **Neutral** | `lowest`, `low`, `medium`, `high`, `highest` (all 5) |
| **Status** | `low`, `medium`, `high`, `highest` (4 levels) |
| **Interaction** | `low`, `medium`, `high` (3 levels at S1) |
| **Free** | `low`, `medium`, `high`, `highest` (4 levels) |

Not every primitive shade is available as a semantic token: shades that would produce unreadable pairings are deliberately excluded. The intent is to keep the number of options limited, for visual consistency across projects.

Choose the contrast level that matches the visual importance of the element in its context.

### Color Decision Flowchart (Summary)

```
Need to style something with color?
│
├─ Component token exists? → Use ob.c.* token
│
├─ No component token → Pick color category:
│   ├─ Layout/structure → Neutral
│   ├─ Interactive → Interaction
│   ├─ Feedback → Status
│   ├─ Brand identity → Brand
│   └─ Project-specific meaning → Free
│
├─ Pick property: bg, fg, border, shadow
│
├─ Pick inversity:
│   ├─ Default → inversity_normal
│   └─ Small & must stand out, or design convention → inversity_flipped
│
├─ Pick semantic level:
│   └─ Default → ob.s (ob.s.*), the primary consumption layer
│
└─ Pick contrast: highest / high / medium / low
```

### Common Color Mistakes

| Mistake | Why it's wrong | What to do instead |
|---|---|---|
| Using a primitive token (`ob.p.*`) directly in a component | Violates the architecture rule: primitives exist only as the foundation for the reference chain. They don't adapt to modes (lightness, emphasis). | Use semantic tokens (`ob.s.*`) or component tokens (`ob.c.*`) |
| Hardcoding a hex value | Breaks mode switching entirely | Always use a token |
| Using `inversity_flipped` "just because it looks better" | Flipped has specific use cases; inconsistent inversity breaks the system | Default to `inversity_normal`; only flip for prominence or convention |
| Reaching for S1 or S2 directly | S1 and S2 are internal layers: never consumed directly | Use ob.s tokens (`ob.s.color.*`). The ob.s interaction tokens already go through S2 and follow the emphasis mode. |
| Pairing `contrast_low` fg with `contrast_low` bg | Low-contrast text on a low-contrast background is often too weak to read (WCAG 2.1 SC 1.4.3 asks for 4.5:1 for normal text) | Pair high-contrast foreground with high-contrast background. Check the pair on the color contrast pairing pages in the Figma file. |

---

## Dimension Tokens

Dimension tokens control spacing, sizing, border radius, and border width. They are less layered than color tokens but still require deliberate choices.

### Spacing

Spacing tokens control the gaps and distances between and within elements.

| Context | Token pattern | Controlled by |
|---|---|---|
| **Inside a component** (padding, inset) | Component-specific or `ui_scale` dimension tokens | UI Scale mode (sm/md/lg) |
| **Outside a component** (margin, gap between siblings) | Layout dimension tokens | Density mode (compact/standard/spacious) |

**Key distinction**: Inset spacing (inside) is driven by **UI Scale**. Outer spacing (between components) is driven by **Density**. Don't mix them up.

### Sizing

| What you're sizing | Where to look |
|---|---|
| Component overall dimensions (button height, input height) | Component tokens (`ob.c.{component}.dimension.*`) when a component has them; until then, UI Scale semantic tokens (`ob.s.dimension.*.ui_scale.element.*`) |
| Icon size | Component or HTML tokens, for example `ob.h.link.icon.size` |
| Page container width | `ob.s.dimension.viewport.min_width` and `ob.s.dimension.viewport.max_width` (they change with the viewport mode) |

### Border Radius

Use the design system's border radius tokens (`ob.s.border_radius.*`) rather than hardcoding pixel values.

### Border Width

Use the design system's border width tokens (`ob.s.border_width.*`) rather than hardcoding pixel values.

Radius, width, outline offset and the focus-ring composites are all documented in [Border Tokens](../03-token-categories/03-border.md).

### px vs rem — Which Unit When Building a Component?

The system provides **both px and rem** at the semantic layer. Most semantic dimension tokens (ui_scale and density) have a `.px` and a `.rem` variant side by side. The `.rem` variant is computed from the `.px` value (`{...px} / 16 * 1rem`).

Exceptions:
- The typography_context tokens (`ob.s.dimension.*.typography_context.*`) and the viewport tokens (`ob.s.dimension.viewport.*`) have no unit suffix.
- The border tokens (`ob.s.border_radius.*`, `ob.s.border_width.*`, `ob.s.outline_offset.*`) are px only.

The unit choice is made when you wire a component token to a semantic token: you pick one.

#### Where the choice happens

| Layer | What's available |
|---|---|
| **Primitive** (`ob.p.dimension.*`) | Only `.px.*`: there is no primitive `.rem` scale |
| **Semantic** (`ob.s.dimension.*`) | Most tokens expose both (`…element.md.px` and `…element.md.rem`); typography_context and viewport tokens have no unit suffix |
| **Component** (`ob.c.*`, `ob.h.*`) | **You pick one.** The component token references either the `.px` or the `.rem` semantic variant. |

#### The rule

**Default to `.rem`** for all dimension properties that should scale with the user's browser font-size setting. This covers padding, margins, gaps, component heights and icon sizes: essentially everything that contributes to the spatial layout of a component.

**Use `.px` only for micro-level adjustments** where sub-rem precision matters and scaling would cause visual artifacts: border widths, focus indicator thickness, and optical baseline offsets.

#### Decision table for component maintainers

| Property | Unit | Why |
|---|---|---|
| Padding / inset | `.rem` | Scales with user font-size preference (accessibility) |
| Gap / spacing between child elements | `.rem` | Scales with user font-size preference |
| Component height / width | `.rem` | Component grows proportionally with content |
| Icon size | `.rem` | Icons stay proportional to surrounding text |
| Border width | `.px` | 1px and 2px borders must stay crisp; scaling a 1px border to 1.5px causes rendering artifacts |
| Focus indicator thickness | `.px` | Fixed visual weight required for consistent accessibility indicator (e.g., 3px) |
| Optical baseline offset (inline icon next to text) | `.px` | Small optical correction |

#### Real example

```
Element size (rem):
  ob.s.dimension.static.ui_scale.element.md.rem
    → {ob.s.dimension.static.ui_scale.element.md.px} / 16 * 1rem

Micro-level offset (px):
  ob.s.dimension.dynamic.ui_scale.micro.sm.px
    → {ob.p.dimension.px.2}
```

The size uses `.rem` because icons should scale with the user's font-size setting. The vertical offset uses `.px` because it's a 2px optical correction that would blur at non-integer rem values.

#### Why this matters for accessibility

When a user increases their browser's default font size (e.g., from 16px to 20px), all `rem`-based dimensions scale proportionally. A button with `rem` padding grows to accommodate larger text. A button with hardcoded `px` padding stays the same size, potentially clipping the larger text.

WCAG 2.1 SC 1.4.4 (Resize Text) asks that text can be resized up to 200% without loss of content or functionality. `rem` values help with this; check each component.

### Dimension Decision Flowchart (Summary)

```
Need a spacing/sizing value?
│
├─ Inside a component (padding, inset)?
│   └─ UI Scale dimension tokens
│
├─ Between components (gap, margin)?
│   └─ Density dimension tokens
│
├─ Component size (height, width)?
│   └─ Component tokens (ob.c.*) or UI Scale
│
├─ Page container width?
│   └─ Viewport tokens (ob.s.dimension.viewport.*)
│
└─ Border radius / border width?
    └─ Design system border tokens
```

### Common Dimension Mistakes

| Mistake | Why it's wrong | What to do instead |
|---|---|---|
| Hardcoding `8px` or `16px` | Doesn't adapt to density or scale modes | Use spacing tokens |
| Using a density token for component padding | Density controls outer spacing, not inset | Use UI Scale tokens for inset |
| Using UI Scale tokens for layout gaps | UI Scale controls component internals | Use Density tokens for layout gaps |
| Using `.px` for component padding or sizing | Does not scale with the user's browser font size setting | Use the `.rem` variant of the same semantic token |
| Using `.rem` for border width or focus ring | Sub-rem values (1px, 2px, 3px) render inconsistently when scaled | Use the `.px` variant: these are the documented micro-level exceptions |

---

## Typography Tokens

Typography is the least complex of the three categories. The system provides predefined typography tokens that combine font family, size, weight, and line height.

### Which Typography Token?

The system provides two approaches for typography tokens:

| Approach | When to use | Example patterns |
|---|---|---|
| **Semantic typography styles** (composition tokens) | Headings and body text: combines font family, size, weight, line height into one token | `ob.h.heading.H1` |
| **Element typography tokens** (individual properties) | HTML elements and component parts: separate tokens for each property | `ob.h.typography.context.h1.font_size`, `ob.h.typography.context.h1.line_height` |

Semantic typography tokens come in two variants:
- **Grouped** (`/grouped/`): Pre-composed tokens combining all typography properties: used in Figma styles and for direct application.
- **Single** (`/single/`): Individual property tokens (fontSize, lineHeight, fontWeight, etc.): used when granular control is needed within component construction.

Both variants exist in **dynamic** (scale with global multipliers) and **static** (fixed values) forms.

### Typography Context Mode

The system provides two typography contexts:

| Mode | Use for |
|---|---|
| **Interface** | UI elements: buttons, labels, navigation, form controls, compact layouts |
| **Prose** | Long-form reading: documentation, articles, content-heavy pages with generous line heights |

In Figma, set the `typography_context` mode on a frame. In code later, the class `.ob-typography-context-prose` will switch an area to prose. **Interface** is the base mode and needs no class.

### Common Typography Mistakes

| Mistake | Why it's wrong | What to do instead |
|---|---|---|
| Manually setting font-size and line-height | Breaks typography context mode switching and multiplier scaling | Use typography tokens that bundle all properties (grouped tokens) or the individual element typography tokens |

---

## WCAG 2.1 and the Token System

The federal administration requires WCAG 2.1 at level AA, through the accessibility standard eCH-0059 (see [Accessibility Regulations](https://oblique.bit.admin.ch/guidelines/accessibility)).

Some [Web Content Accessibility Guidelines (WCAG) 2.1](https://www.w3.org/TR/WCAG21/) success criteria depend on which tokens you choose. Tokens alone do not make a component accessible: check each component. Many criteria concern behavior, semantics or content structure, not tokens.

### Token-Related Success Criteria

| SC | Level | Criterion | Token choice | Key tokens |
|---|---|---|---|---|
| **1.4.3** | AA | Contrast (Minimum) | Pick fg/bg pairs from the contrast scale (`contrast_lowest` to `contrast_highest`). Check each pair on the color contrast pairing pages in the Figma file. | `ob.s.color.{family}.fg.*`, `ob.s.color.{family}.bg.*` |
| **1.4.4** | AA | Resize Text | `.rem` variants scale with the browser font size. See the [px vs rem section](#px-vs-rem--which-unit-when-building-a-component) above. | `ob.s.dimension.*.rem` variants |
| **1.4.11** | AA | Non-text Contrast | Border tokens come in `subtle`, `medium` and `strong`. Check the pair on the color contrast pairing pages in the Figma file. | `ob.s.color.neutral.border.{level}.*`, `ob.s.color.{family}.fg.*` |
| **2.4.7** | AA | Focus Visible | The focus ring tokens bundle color, width (3px) and style (solid). The outline offset tokens set the gap between the focus ring and the component edge. | `ob.s.border.focus_ring.*`, `ob.s.outline_offset.*`, `ob.s.border_width.md` (3px) |

### Criteria That Tokens Do NOT Cover

Many WCAG 2.1 requirements depend on component behavior and semantic HTML rather than token values:

- **Keyboard accessibility** (2.1.1, 2.1.2): implementation concern, not token-driven
- **Focus order** (2.4.3): DOM order, not visual tokens
- **Name, Role, Value** (4.1.2): ARIA attributes and semantic markup
- **Use of Color** (1.4.1): tokens provide the palette, but the requirement to not rely on color alone is a design/implementation decision (e.g., adding icons or text labels alongside color indicators)
- **Content on Hover or Focus** (1.4.13): behavior (dismiss, hover, persist)

---

## Quick Reference: Token Resolution Chain

```
Global (ob.g.*)          ← mode collection config, used in semantic formulas
       │
Primitive (ob.p.*)       ← raw values (colors, base dimensions)
       │
Semantic (ob.s1/s2/s.*)  ← mode-aware tokens; consumers use ob.s only
       │
Component (ob.c.*, ob.h.*) ← highest abstraction, component-specific
```

**Always consume from the highest available level.** If a component token exists, use that. If not, use semantic. Never use primitive tokens directly: they exist only as the foundation for the reference chain.
