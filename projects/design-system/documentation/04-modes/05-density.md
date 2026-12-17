# Density Mode (Compact/Standard/Spacious)

**System-level mode controlling spacing and layout density across containers**

---

## **Overview**

Density mode controls the outer spacing and layout breathing room of containers. A product designer uses it to match the interface density to the user's context. Compact density fits more content on screen for data-heavy workflows. Spacious density gives focus-intensive tasks room to breathe. Standard density is the balanced base mode.

Unlike lightness, density is usually not an end-user toggle: a product designer sets it per interface to match product needs. Products may still offer it as an application setting for specific use cases.

## **Implementation**

### **Mode Files**
- **`compact.json`**: reduced spacing, multiplier `0.75`
- **`standard.json`**: base spacing, multiplier `1` (the base mode)
- **`spacious.json`**: increased spacing, multiplier `1.5`
- **`static.json`**: density-independent spacing that stays fixed in every density mode

### **Token Architecture**
Located in: `03_semantic/dimension/density/`

The `.rem` tokens of the same steps are in `03_semantic/dimension/rem/density/`, with the same file names.

**Structure Pattern:**
```json
{
  "ob": {
    "s": {
      "dimension": {
        "dynamic": {
          "density": {
            "md": {
              "px": {
                "$value": "roundTo({ob.p.dimension.px.8} * {ob.g.mode_collection.density.multiplier.dimension.compact}, 0)"    // compact.json  → 6px
                // "$value": "roundTo({ob.p.dimension.px.8} * {...standard}, 0)"                                                // standard.json → 8px
                // "$value": "roundTo({ob.p.dimension.px.8} * {...spacious}, 0)"                                                // spacious.json → 12px
              }
            }
          }
        }
      }
    }
  }
}
```

Each mode multiplies the same primitive base value by its mode multiplier. The multipliers are defined once in `01_global/mode_collection/density.json` as `ob.g.mode_collection.density.multiplier.dimension.{compact|standard|spacious}` (`0.75` / `1` / `1.5`). Some steps also add or subtract a small correction before rounding (a whole number, or 0.5 for some steps), so that no two modes land on the same value and results stay on the grid. Standard mode is never corrected: it is always the pure base value.

### **Reference Chain**
```
Components → ob.s Dimension (Density) → ob.p Dimension Primitives
                                ↑
                     Mode multiplier applied here
```

### **Activating a Density**
- **In Figma:** set the density variable mode of a frame to `compact` or `spacious`.
- **Later, in code:** the application adds the class `.ob-density-compact` or `.ob-density-spacious` to a container. Standard is the base mode and has no class.

## **Scope & Distinction: Density vs Other Modes**

**Density controls:**
- Container-level spacing for data components and organisms: **tables**, **lists**, **forms**
- Outer spacing: section gaps, card gaps, component margins, layout breathing room
- Information efficiency: how much content fits on screen without losing usability

**Density does not control:**
- Individual component dimensions or internal padding: that is the **UI Scale** mode (`sm`/`md`/`lg`)
- Typography density: that is the **Typography-Context** mode (`interface`/`prose`)

Density works independently alongside these modes. A compact container can sit inside an `lg` UI Scale context without conflict. See [Modes Interplay](08-interplay.md) for how the modes combine.

## **Usage Guidelines**

### **Compact**
**Use for:** administrative tools, dashboards, data tables: data-heavy interfaces and power-user workflows.
**Characteristics:** minimal breathing room, maximum information density.

### **Standard (Base)**
**Use for:** most web applications and standard interfaces: general-purpose products.
**Characteristics:** balanced approach between information density and comfort.

### **Spacious**
**Use for:** onboarding flows, marketing sites, accessibility-focused interfaces: focus-intensive tasks.
**Characteristics:** generous breathing room for clarity and ease of interaction.

## **Token Resolution**

Density tokens use a flat T-shirt scale (`xs` through `11xl`) rather than hierarchical categories. The same names apply in all three modes:

| T-Shirt | Compact | Standard | Spacious |
|---------|---------|----------|----------|
| xs | 2px / 0.125rem | 4px / 0.25rem | 8px / 0.5rem |
| sm | 4px / 0.25rem | 6px / 0.375rem | 8px / 0.5rem |
| md | 6px / 0.375rem | 8px / 0.5rem | 12px / 0.75rem |
| lg | 8px / 0.5rem | 10px / 0.625rem | 16px / 1rem |
| xl | 10px / 0.625rem | 12px / 0.75rem | 18px / 1.125rem |
| 2xl | 12px / 0.75rem | 16px / 1rem | 24px / 1.5rem |
| 3xl | 16px / 1rem | 20px / 1.25rem | 32px / 2rem |
| 4xl | 20px / 1.25rem | 24px / 1.5rem | 40px / 2.5rem |
| 5xl | 24px / 1.5rem | 28px / 1.75rem | 44px / 2.75rem |
| 6xl | 24px / 1.5rem | 32px / 2rem | 48px / 3rem |
| 7xl | 32px / 2rem | 36px / 2.25rem | 56px / 3.5rem |
| 8xl | 32px / 2rem | 40px / 2.5rem | 64px / 4rem |
| 9xl | 36px / 2.25rem | 48px / 3rem | 72px / 4.5rem |
| 10xl | 44px / 2.75rem | 56px / 3.5rem | 88px / 5.5rem |
| 11xl | 48px / 3rem | 64px / 4rem | 96px / 6rem |

### **Example Token Paths**
- `ob.s.dimension.dynamic.density.md.px` → `6px` (compact) / `8px` (standard) / `12px` (spacious)
- `ob.s.dimension.static.density.md.px` → `8px` in every density mode. Use this family when spacing must stay fixed (for example a hairline gap that should not compress or expand).

---

*Density mode gives product designers one system-wide lever for layout breathing room. It is independent of component sizing and typography, so it combines freely with UI Scale and Typography-Context.*
