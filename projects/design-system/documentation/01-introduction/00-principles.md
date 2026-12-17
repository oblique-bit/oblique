# Oblique Next Design System Principles
Principles governing the relationship between the Oblique Next Design System's code and Figma design assets.

---

##  **Introduction**

The Oblique Next Design System provides two primary deliverables for federal application development. This release is a preview: both are for exploration and information, not for production.

### **Code Assets (Implementation)**
**Purpose:** The base for later implementation in federal applications  
**Contains:** Design tokens as JSON; production-ready components are planned for 2027  
**Target Users:** Frontend developers, full-stack developers, technical teams  
**Output (later):** Functional user interfaces that citizens interact with  

### **Design Files (Figma - Design Process)**
**Purpose:** To explore the design tokens in Figma (to design products, use the latest [Oblique library](https://www.figma.com/community/file/1425598192993509544/ob-library-16-0-2-f1-3))  
**Contains:** Design tokens (variables and styles) and an icon set; component libraries, templates, and guidelines are planned for 2027  
**Target Users:** UX/UI designers, product designers, design teams  
**Output:** Design specifications and prototypes for development implementation  

### **Seamless Token Consistency**
**Design Tokens (Variables in Figma):** We maintain **seamless consistency** between code and design environments.

**Implementation:**
- **Same Token Names:** `ob.p.color.steelblue.600` is the same token in the JSON and in Figma (later also in code)
- **Same Token Values:** `#2379A4` is the same value in the JSON and in Figma (later also in code)  
- **Same Token Structure:** Hierarchical organization (`primitive → semantic → component`) mirrors across platforms
- **Synchronized Updates:** Token changes are made once, in the JSON, and go to Figma (later also to code)

**Benefits:**
- **Workflow Efficiency:** Designers and developers use identical references  
- **Visual Consistency:** No discrepancy between design intent and implementation  
- **Interaction Consistency:** Behavioral tokens give the same behavior in design and code  
- **Maintenance Simplicity:** One change in the JSON is enough for Figma (later also for code)  
- **Team Communication:** Shared vocabulary eliminates translation errors  

With the same tokens in both environments, what end users experience matches what designers intended, across federal applications.

### **Exceptions**
Besides consistency, each environment and target audience has its own needs. We allow minimal deviations: in exceptional cases, for a specific environment (CSS or Figma), the context of use (compatibility, user expectations) takes a slight priority over consistency.

- **Compiled Color Variables (Figma):** the `ob.s.color.*` variable names drop the `ob/s/color/` prefix (e.g. `neutral/fg/contrast_medium/inversity_normal`) for usability in the Figma variables panel. Figma only: the JSON token keeps the full `ob.s.color` path. All other variables keep the full path.
- **Code Transforms (later, in code):** Developers may adapt token values to the needs of code when they turn the JSON into CSS custom properties.

---

## **Design System Principles**

The Oblique Next Design System is built on the principle of **Code-Figma Alignment** with **Code Priority** for implementation accuracy and user experience fidelity.

### **Principle 1: Code-Figma Convergence**
**"Design and code should be as close as possible to each other"**

**Implementation:**
- Design tokens shared between Figma and code
- Visual consistency maintained through synchronized updates
- Single source of truth for design decisions

**Goal:** Eliminate the traditional design-to-development handoff friction through shared design tokens.

---

### **Principle 2: Code-First Implementation Priority**
**"Code has slightly higher priority as the primary reference for user-facing behavior"**

**Rationale:**
- **User Reality:** Code generates the actual appearance and behavior that users see and interact with
- **Technical Completeness:** Code represents the full spectrum of possible user interactions
- **Performance Impact:** Code implementation directly affects user experience performance
- **Accessibility Implementation:** Code handles actual screen reader support, keyboard navigation, and ARIA attributes

**Implementation Hierarchy:**
```
1. User Experience (Code-generated)
2. Design Intent (Figma representation)  
3. Documentation (Supporting context)
```
