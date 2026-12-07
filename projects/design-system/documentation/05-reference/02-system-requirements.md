# Design Token System Requirements

**Purpose:** Define high-level requirements and compatibility priorities for the Oblique Next Design System token architecture

---

## **Tooling Compatibility Priorities**

The design system follows a **pragmatic compatibility hierarchy** where real-world tooling functionality takes precedence over theoretical standards compliance.

### **Priority 1: HIGHEST - Figma Compatibility**
**Status:** Critical - Must Never Break  
**Rationale:** Figma is rigid and provides the design source of truth

#### **Sub-Requirements (Figma):**

**1.1 Token Usability in Figma Variables (HIGH)**
- All tokens must resolve correctly as Figma Variables
- Token structure must be compatible with Figma's variable system
- No token patterns that break Figma's parsing or display
- Variable collections must organize logically in Figma UI
- Mode switching must function correctly within Figma

**1.2 Visual & Functional Consistency for End User UX (HIGH)**  
- Design intent must translate to equivalent end-user experience in code
- Visual hierarchy and relationships maintained between Figma and production
- User interactions must behave consistently with design expectations
- Accessibility features must be represented appropriately (even if simplified)


**1.3 Token Value Usage Consistency (LOW)**
Implementation methods can vary (design approximations acceptable). Focus on end-user outcome rather than technical implementation matching. Allow divergent approaches when tooling limitations require it.

**Decision Rule:** If the DTCG format (Design Tokens Community Group of the W3C; not a W3C standard) conflicts with Figma compatibility → **Choose Figma**

**Exception:** If Figma limitations prevent optimal UX → **Implement design approximations in Figma, prioritize code UX**

---

### **Priority 2: HIGH - Code Compatibility** 
**Status:** Critical - Directly Impacts End User UX  
**Rationale:** Code output directly affects end user experience

**Requirements:**
- All tokens must compile to usable CSS/SCSS variables
- Style Dictionary must successfully process all token formats
- Generated code must work across supported browsers
- No compilation errors or broken references

**Decision Rule:** If the DTCG format creates code compilation issues → **Adapt Style Dictionary scripts, not token structure**

---

## **UX Impact Override**

**Meta-Priority:** When optimal user experience cannot be achieved within tooling constraints, **UX impact overrides tooling consistency**.

### **Figma-Code Divergence Strategy**
When Figma's technical limitations prevent optimal UX implementation:

**Approach:** Implement **design approximations** in Figma while delivering optimal UX in code
- **Focus Ring Anatomy**: Simplified visual representation in Figma, full accessibility implementation in code
- **Responsive Density Modes**: Manual mode switching in Figma, automatic responsive behavior in code (media queries)
- **Complex Interactions**: Design intent representation in Figma, complete functionality in code



---

### **Priority 3: MEDIUM - Tokens Studio Compatibility**
**Status:** Important - Current Token Management Tool  
**Rationale:** Primary tool for token creation and maintenance

**Requirements:**
- Tokens Studio plugin must read/write token files correctly
- Token organization must work within Tokens Studio UI
- Mode switching must function properly
- Sync between Tokens Studio and Figma Variables must work
- Token validation and error reporting should function

**Decision Rule:** Adapt Tokens Studio workflows if needed, but not at expense of Figma or Code compatibility

---

### **Priority 4: LOWEST - DTCG Format Compliance**
**Status:** Preferred When Possible  
**Rationale:** Future-proofing and industry alignment

**Requirements:**
- Follow the DTCG format where it doesn't conflict with higher priorities
- Use standard token types (`$type`, `$value`, `$description`) when possible
- Maintain standard naming patterns where feasible
- Document deviations from the DTCG format with rationale

**Decision Rule:** DTCG compliance is **sacrificed** when it conflicts with tooling functionality

---

## **Cross-Platform Token Type Compliance Analysis**

This section analyzes design token type compatibility across the DTCG format, Figma native support, and Tokens Studio plugin capabilities, following our Figma-first priority hierarchy.

### **Compliance Matrix**

| Token Type | DTCG Format | Figma Native Support | Tokens Studio Plugin | Recommendation (Figma Priority) |
|------------|------------------|---------------------|---------------------|--------------------------------|
| **`color`** | **Valid** | **Native Variables** | **Full Support** | **Use `"color"`** - Universal compatibility |
| **`dimension`** | **Valid** | **Native Variables** | **Full Support** | **Use `"dimension"`** - DTCG compliant, works everywhere |
| **`fontFamily`** | **Valid** | **Text Properties** | **`fontFamilies` type** | **Use `"fontFamily"`** - DTCG compliant |
| **`fontWeight`** | **Valid** | **Text Properties** | **`fontWeights` type** | **Use `"fontWeight"`** - DTCG compliant |
| **`duration`** | **Valid** | **Not supported** | **Not supported** | **Limited use** - No Figma support |
| **`cubicBezier`** | **Valid** | **Not supported** | **Not supported** | **Limited use** - No Figma support |
| **`spacing`** | **Invalid** | **Auto Layout** | **Native Support** | **Keep `"spacing"`** - Figma priority, essential |
| **`borderRadius`** | **Invalid** | **Corner Radius** | **Native Support** | **Keep `"borderRadius"`** - Figma priority, essential |
| **`sizing`** | **Invalid** | **Width/Height** | **Native Support** | **Use `"dimension"`** - DTCG compliant alternative available |
| **`borderWidth`** | **Invalid** | **Stroke Properties** | **Native Support** | **Keep `"borderWidth"`** - No DTCG alternative, essential |
| **`opacity`** | **Invalid** | **Opacity Property** | **Native Support** | **Keep `"opacity"`** - No DTCG alternative, widely used |
| **`boxShadow`** | **Invalid** | **Effects** | **Native Support** | **Keep `"boxShadow"`** - No DTCG alternative, essential |
| **`typography`** | **Invalid** | **Text Styles** | **Native Support** | **Keep `"typography"`** - Composite token, widely used |

### **Implementation Strategy**

Following our priority hierarchy, the recommended balanced approach:

1. **Use DTCG Types When Practical**: `color`, `dimension`, `fontFamily`, `fontWeight` (universal compatibility)
2. **Keep Figma-Essential Types**: `spacing`, `borderRadius`, `borderWidth`, `opacity`, `boxShadow`, `typography` (non-DTCG but essential)
3. **Avoid Poor-Support Types**: `duration`, `cubicBezier` (DTCG compliant but no Figma support)

This strategy provides maximum Figma/tooling compatibility while adopting DTCG compliance where practical, aligning with our tooling priority hierarchy.

