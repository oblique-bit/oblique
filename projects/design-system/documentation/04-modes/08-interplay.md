# Modes Interplay

**Cross-mode component behavior and interaction patterns**

---

## **Overview**

This document covers how the token modes interact with each other and how components respond to several modes at once. Understanding mode interplay helps you design consistent experiences across different contexts.

## **Mode Independence**

Token modes are **deliberately independent**. Product designers control several modes together for full layout control, and can use any combination (for example `compact` density + `lg` UI Scale).

### **Mode Responsibility Patterns**

Different modes control different aspects of component behavior:

**UI Scale Mode** (`sm`, `md`, `lg`) controls individual component dimensions:
- **Scope**: Mainly individual interactive controls: small, self-contained elements such as buttons, inputs, tags, or pills
- **Control**: The product designer can change the default component size (`md`) based on contextual importance

**Density Mode** (`compact`, `standard`, `spacious`) controls spacing and layout density:
- **Scope**: Mainly layout containers and data-dense structures: elements that arrange multiple children, such as tables, lists, or forms
- **Purpose**: Information efficiency and use of screen space

**Typography-Context Mode** (`interface`, `prose`) controls text rendering:
- **Scope**: Text-heavy content areas
- **Purpose**: Text presentation that fits the content type

**Motion Mode** (`enabled`, `disabled`) controls animation preference:
- **Scope**: Every animated or transitioning element in the same way. No component-type scoping, unlike UI Scale or Density
- **Behavior**: Fully independent; combines with any state of every other mode (Lightness, Emphasis, UI Scale, Density, Typography-Context, Viewport) with no conflicts. Disabling it shortens transitions to zero rather than removing them, see [07-motion.md](07-motion.md).

### **Key Patterns**
1. **Individual interactive controls** → UI Scale mode only
2. **Layout containers** (elements arranging multiple children, e.g. tabular or list structures) → Density mode only
3. **Text-heavy content** → Typography-Context mode only
4. **Elements that combine structure and substantial text content** → Multiple modes (Density + Typography-Context)
5. **Fixed-size elements** (no size or spacing variation) → No mode reactivity
6. **Any element with a transition** → Motion mode, independent of and combinable with every pattern above

---

## **Recommended Mode Combinations**

### **Context-Based Combinations**

#### **`compact` density + `sm` size**
- **Use case**: Frequently used apps for power user personas
- **User type**: Power users prioritizing information density
- **Context**: Data-heavy interfaces, administrative tools
- **Typography**: `interface` context for UI efficiency

#### **`standard` density + `md` size (base modes)**
- **Use case**: Standard applications
- **User type**: Standard users requiring balanced approach
- **Context**: General purpose applications, dashboards
- **Typography**: Mixed: `interface` for UI, `prose` for content areas

#### **`spacious` density + `lg` size**
- **Use case**: Simple flows, onboarding, simple dashboards, marketing websites
- **User type**: Users prioritizing clarity and ease of use
- **Context**: Marketing sites, onboarding flows, accessibility-focused interfaces
- **Typography**: `prose` context for reading-heavy content

---

## **Cross-Mode Constraints**

### **Viewport-Responsive Mode Selection**

Different viewports impose constraints on mode combinations. The viewport modes are defined in [Viewport Mode](06-viewport.md).

**Viewport `xs`, `sm`**:
- **Density**: `compact` recommended (space limitations)
- **UI Scale**: `sm` to `md` (touch targets vs space)
- **Typography**: `interface` context (scanning efficiency)

**Viewport `md`**:
- **Density**: `compact` and `standard` available
- **UI Scale**: `md` preferred (hybrid interaction)
- **Typography**: Context-dependent (`interface` for apps, `prose` for content)

**Viewport `lg`, `xl`, `2xl`**:
- **Density**: All densities available
- **UI Scale**: All sizes available
- **Typography**: Full context flexibility

### **Accessibility Considerations**

**Touch Target Requirements**:
- Small viewports need 44-48px touch targets in every density mode
- This may override density constraints for interactive elements
- Mixing interactive and non-interactive content can then create different row heights

**Visual Accessibility**:
- `lg` component sizes make controls easier to see and use
- `spacious` density gives better visual separation
- The `prose` typography context helps readability

---

## **Mode Conflicts & Resolution**

### **Known Conflicts**

**Touch Targets on Small Viewports vs `compact` Density**:
- **Conflict**: `compact` density may conflict with minimum touch target sizes
- **Resolution**: Touch target minimums override density constraints
- **Impact**: May create different row heights in mixed layouts

**Information Density vs Readability**:
- **Conflict**: Maximum information density (`compact` + `sm` + `interface`) may reduce readability
- **Resolution**: Test with users and apply accessibility minimums
- **Guidance**: Consider user task complexity when choosing extreme combinations

### **Design Guidelines for Conflicts**

1. **Accessibility First**: Accessibility requirements override mode preferences
2. **User Testing**: Validate extreme combinations with actual users
3. **Context Appropriate**: Match mode intensity to user task complexity
4. **Progressive Enhancement**: Start with moderate combinations, adjust based on feedback
