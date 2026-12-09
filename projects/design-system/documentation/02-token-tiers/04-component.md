# Component Tokens

**Purpose:** Define component token patterns and consumption guidelines

**Scope:** Component-specific token creation, naming patterns, hierarchical relationships, and standard practices.

---

## What Are Component Tokens?

Component tokens are the top level of the token hierarchy, providing component-specific styling definitions that reference `03_semantic` tokens. They describe **component-specific styling patterns**, not visual appearance.

**Component Token Purpose:**
- Define component-specific styling patterns
- Establish variant systems within components
- Provide component-level abstraction over `03_semantic` tokens
- Allow component-specific customization
- Act as a shield to protect developers from changes when refactoring happens only on global, primitive, or `03_semantic` token level

**Current state:** This preview has no released components. `ob.c` holds only the pseudo header and footer. They are examples in Figma:

| File | Token | Value |
|---|---|---|
| `04_component/molecule/header/<viewport>.json` | `ob.c.header.variant` | `mobile` in xs, sm, md; `desktop` in lg, xl, 2xl |
| `04_component/molecule/footer/<viewport>.json` | `ob.c.footer.variant` | `mobile` in xs, sm, md; `desktop` in lg, xl, 2xl |

- Both tokens are [FIGMA-ONLY]. They have one value per viewport mode and switch the variant of the `_pseudo_header` and `_pseudo_footer` components in Figma.
- The guidance below shows how to build component tokens on the semantic tokens, for example for your own components. Names like `ob.c.{component}` and `button` are placeholders, not released components.

## Component Token Levels

The Oblique Next Design System uses **two distinct component token levels**:

### **`ob.c.*`: Custom Oblique Components**

Custom components built specifically for the Oblique Next Design System with unique styling patterns and behaviors. In this preview, only the pseudo header and footer use this level (see above).

```
ob.c.{component}.{category}.{property}.{variant}
│   │  │           │          │          │
│   │  │           │          │          └─ Component variant
│   │  │           │          └─ Visual property
│   │  │           └─ Token category
│   │  └─ Custom component identifier
│   └─ Custom component level
└─ Oblique namespace
```

### **`ob.h.*`: HTML Components and Elements**

Native HTML elements and components that require consistent styling across the design system. In this preview: `link` and `typography` (heading and body styles).

```
ob.h.{element}.{category}.{property}.{variant}
│   │  │         │          │          │
│   │  │         │          │          └─ Element variant
│   │  │         │          └─ Visual property
│   │  │         └─ Token category
│   │  └─ HTML element identifier
│   └─ HTML component level
└─ Oblique namespace
```

**Real example** (from `05_html/link/link.json`):
```json
{
  "ob.h.link.color.default": { "$value": "{ob.s.color.interaction.fg.contrast_medium.inversity_normal}" },
  "ob.h.link.color.hover": { "$value": "{ob.s.color.interaction.fg.contrast_low.inversity_normal}" },
  "ob.h.link.color.active": { "$value": "{ob.s.color.interaction.fg.contrast_high.inversity_normal}" }
}
```

---

## Hierarchical Position

```
Component Tokens (ob.c.* / ob.h.*)
  → Semantic Tokens (ob.s.*)
  → S2 (ob.s2.*): only the 18 interaction fg / bg / border color tokens
  → S1 (ob.s1.*): color tokens only
  → Primitives (ob.p.*)
```

- S1 and S2 exist for colors only. See [Semantic Tokens](03-semantic.md).
- Only semantic tokens reference global tokens (`ob.g.*`). See [Global Tokens](01-global.md).

## Naming Conventions

- **Custom components (`ob.c.*`)**: lowercase with underscores, e.g. `ob.c.{component}.*`
- **HTML elements (`ob.h.*`)**: standard HTML element names, e.g. `ob.h.link.*`, `ob.h.typography.*`
- Use singular form: `button` not `buttons`
- Variant names use `03_semantic` purpose (`primary`, `secondary`, `destructive`), not visual descriptions (`red`, `large`, `bold`)
- Property names use standard terms: `bg`, `fg`, `border`; group related properties under `color.*`, `spacing.*`, `typography.*`
- **Never use `default` as a variant name**: it overwrites the actual distinctive name and hides the specific variant. Use the real semantic name (e.g. `md`, `primary`) and mark the default in the token's `$description` instead.

## Token Reference Pattern

Component tokens consume the semantic layer (`ob.s.*`) only, never S1, S2, or primitives directly.

```json
// DO: reference ob.s.*
{
  "ob.h.link.color.hover": { "$value": "{ob.s.color.interaction.fg.contrast_low.inversity_normal}" }
}

// DON'T: reference S1 or S2 directly
{
  "ob.h.link.color.hover": { "$value": "{ob.s2.color.interaction.fg.contrast_low.inversity_normal}" }
}

// DON'T: reference primitives directly
{
  "ob.h.link.color.hover": { "$value": "{ob.p.color.cobalt.500}" }
}
```

**Validation checklist for a new component token:**
- [ ] No primitive consumption (`ob.p.*` referenced directly)
- [ ] No S1/S2 consumption (`ob.s1.*` / `ob.s2.*` referenced directly)
- [ ] Consistent naming, following the conventions above
- [ ] Works with the emphasis mode and with inversity (see below)
- [ ] `$description` documents the token's purpose and default status

## Interaction Colors: `fg` / `bg` / `border`, `emphasis_none`, `visited`, `focus_ring`

When a component token needs an interaction color, it consumes one of four groups in the semantic interaction color category, not a raw state name:

- **`fg`, `bg`, `border`**: a visual-weight scale directly under `interaction`: `contrast_low` / `contrast_medium` / `contrast_high` for `fg` and `bg`, and `subtle` / `medium` / `strong` for `border`, e.g. `ob.s.color.interaction.fg.contrast_medium.inversity_normal`. These follow the emphasis mode. Most interactive elements reference them for their default, hover and active colors, as in the link example above.
- **`emphasis_none`**: `ob.s.color.interaction.emphasis_none.*`, a separate group (a peer of `emphasis_high` / `emphasis_low` in S1). It is for elements that need hover/active feedback but must not follow the emphasis mode, for example cards, table rows, menu items or tags.
- **`visited`**: the visited-link color, kept as its own segment rather than a `contrast_low` / `contrast_medium` / `contrast_high` step.
- **`focus_ring`**: the focus-indicator color, kept as its own segment rather than a `contrast_low` / `contrast_medium` / `contrast_high` step.

None of the four is a synonym for another. None is named after an interaction state (`enabled`/`hover`/`focus`/`active`/`disabled`). Check the token files under `03_semantic/color/` before you write a new reference: do not assume that a state name maps directly to a path segment.

## Emphasis Mode Support

Component tokens follow the emphasis mode through the semantic tokens they reference. The component itself does not branch on the mode.

- In Figma, set the emphasis mode (high or low) on a frame. The interaction `fg`, `bg` and `border` tokens inside it resolve to the high or low emphasis values.
- Later, in code: the class `.ob-emphasis-low` on a container activates low emphasis. High emphasis is the base mode and has no class.

## Inversity: Component-Level Contrast Inversion

`inversity_normal` / `inversity_flipped` provide component-level contrast inversion, similar to Material's `onSurface` pattern. Inversity is a designer's decision at the component level (does this component need to stand out against its surroundings?), not a user preference like light/dark switching.

Example for a future component (placeholder name):

```json
{
  "ob.c.{component}.color.bg.surface.inversity_normal": { "$value": "{ob.s.color.neutral.bg.contrast_lowest.inversity_normal}" },
  "ob.c.{component}.color.bg.surface.inversity_flipped": { "$value": "{ob.s.color.neutral.bg.contrast_lowest.inversity_flipped}" }
}
```

**Double inversion:** when a component that is inherently flipped by nature sits inside a container that is itself flipped, the nested component uses `inversity_normal` to cancel the double inversion and stay readable. Which components are "inherently flipped" is a decision per component. It is not decided yet.

## When to Create a Component Token

**Create one when:**
- The component has styling patterns that differ from `03_semantic` defaults
- The component needs variant management (primary/secondary/tertiary)
- The component needs component-specific overrides
- The pattern will be reused across multiple instances

**Don't, when:**
- Direct `03_semantic` token consumption is sufficient
- No component-specific pattern exists
- It's a one-off implementation

## Migration and Maintenance

When migrating a component onto this token tier:

1. Audit the component's existing color/spacing/typography usage
2. Map each usage to the right `03_semantic` reference (see above)
3. Preserve visual consistency across the migration
4. Check that the emphasis mode and inversity still resolve correctly
5. Document the new tokens' purpose in their `$description`

---

## Related Documentation

- [Architecture](../01-introduction/01-architecture.md): overall token hierarchy and patterns
- [Token Usage Guide](../05-reference/01-token-usage-guide.md): which token to use, and how to consume it
- [Colors](../03-token-categories/colors/00-overview.md): semantic color architecture, including the interaction `fg` / `bg` / `border` set and `emphasis_none`
