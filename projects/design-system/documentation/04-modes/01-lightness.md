# Lightness Mode (Light/Dark)

**Mode collection that switches the interface between light and dark**

---

## **Overview**

Lightness mode lets users switch between a light and a dark interface, based on their personal preference, their environment or their accessibility needs.

## **Implementation**

### **Mode Files**
- **`light.json`**: light mode with light backgrounds and dark text (the base mode)
- **`dark.json`**: dark mode with dark backgrounds and light text

### **Token Architecture**
Located in: `03_semantic/color/s1_lightness/`

Both files hold the same S1 token names (`ob.s1.color.*`) with different primitive values. Example: the neutral foreground for body text.

| Token | Light | Dark |
|---|---|---|
| `ob.s1.color.neutral.fg.contrast_high.inversity_normal` | `ob.p.color.cobalt.800` (#1c2834) | `ob.p.color.cobalt.50` (#f0f4f7) |

Consumers use the `ob.s` name. `ob.s.color.neutral.fg.contrast_high.inversity_normal` points to this S1 token, so it follows the lightness mode.

`inversity_flipped` is not the dark mode. It is a flipped surface inside one lightness mode (for example a dark band on a light page).

### **Reference Chain**
```
Components → ob.s → S1 Lightness → Primitives
                     ↑
           Mode switching occurs here
```

- Most `ob.s` color tokens point to S1 directly.
- The 18 interaction fg/bg/border tokens go through S2 first: `ob.s` → S2 (emphasis) → S1. See [Emphasis Mode](02-emphasis.md).
- Three `ob.s` color tokens point straight to primitives and stay the same in both modes: `ob.s.color.brand.1`, `ob.s.color.brand.2`, `ob.s.color.neutral.no_color`.

### **Activating Dark Mode**
- **In Figma:** set the lightness variable mode of a frame to `dark`.
- **Later, in code:** the application adds the class `.ob-lightness-dark` to `<body>`. Light is the base mode and has no class.

The class is defined in `ob.g.mode_collection.lightness.dark.selector`.

## **Usage Guidelines**

### **For Designers**
- Design both light and dark versions of components
- Check each foreground/background pair in both modes on the color contrast pairing pages in the Figma file
- Test readability and usability in both contexts
- Consider environmental usage (bright daylight vs. dim environments)

### **For Developers**
- Switch to dark mode with the class `.ob-lightness-dark` on `<body>`
- Let users choose the mode
- Test functionality in both modes

## **Design Considerations**

### **Color Adaptations**
- **Brand Colors**: May need different shades to stay visible
- **Status Colors**: Adjust intensity for both contexts
- **Neutral Colors**: Keep a clear hierarchy in both modes

### **Visual Comfort**
- **Light Mode**: Suitable for well-lit environments, office use
- **Dark Mode**: Suitable for low-light conditions
