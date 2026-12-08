# Emphasis Mode (High/Low)

**Mode collection that switches the interaction colors inside an area**

---

## **Overview**

The emphasis mode sets how strong the interaction color is inside an area of the interface.

- **`high`** (base mode): saturated interaction color, for content areas, forms and primary actions.
- **`low`**: near-neutral interaction color, for passive zones such as headers, footers and sidebars. Actions there should not draw attention away from the content.

The mode applies to an area, not to one element. All interaction tokens inside the area follow it.

## **What the Mode Switches**

The emphasis mode switches 18 tokens: the interaction fg, bg and border tokens.

- `ob.s.color.interaction.fg.<contrast>.<inversity>`: `contrast_high`, `contrast_medium`, `contrast_low` (6 tokens)
- `ob.s.color.interaction.bg.<contrast>.<inversity>`: `contrast_high`, `contrast_medium`, `contrast_low` (6 tokens)
- `ob.s.color.interaction.border.<strength>.<inversity>`: `strong`, `medium`, `subtle` (6 tokens)

`<inversity>` is `inversity_normal` or `inversity_flipped`.

Example in light mode: `ob.s.color.interaction.fg.contrast_high.inversity_normal` resolves to `ob.p.color.steelblue.800` in high and to `ob.p.color.cobalt.800` in low.

## **Outside the Mode**

These interaction tokens stay the same in both emphasis modes:

- `ob.s.color.interaction.emphasis_none.*`: interaction colors without an emphasis level. This group holds the disabled tokens (`fg_disabled`, `bg_disabled`). It also holds hover and active colors for cards, table rows, menu items and tags.
- `ob.s.color.interaction.visited.*` and `ob.s.color.interaction.focus_ring.*`.

Disabled is not low emphasis. Use the `emphasis_none` disabled tokens.

## **Reference Chain**

```
Components → ob.s → S2 Emphasis → S1 Lightness → Primitives
                     ↑
          Emphasis switching occurs here
```

Token files: `03_semantic/color/s2_emphasis/high.json` and `low.json`. Each S2 token points to an S1 token that has the emphasis level in its path:

| File | `ob.s2.color.interaction.fg.contrast_low.inversity_normal` points to |
|---|---|
| `high.json` | `ob.s1.color.interaction.emphasis_high.fg.contrast_low.inversity_normal` |
| `low.json` | `ob.s1.color.interaction.emphasis_low.fg.contrast_low.inversity_normal` |

Use the `ob.s` names only. S2 and S1 are steps inside the chain.

## **Activating Low Emphasis**

- **In Figma:** set the emphasis variable mode of a frame to `low`.
- **Later, in code:** the application adds the class `.ob-emphasis-low` to a container. High is the base mode and has no class.

The class is defined in `ob.g.mode_collection.emphasis.low.selector`.

## **Usage Guidelines**

**High emphasis (base):**
- Primary buttons and call-to-action elements
- Text links in content areas
- Form actions such as submit

**Low emphasis:**
- Navigation links
- Actions in headers, footers and sidebars
- Zones where a monochrome look is preferred

Do not use low emphasis for primary form actions or submit buttons. They need high emphasis to show their role.

Check each fg/bg pair in both modes on the color contrast pairing pages in the Figma file. For the token values, see [Interaction Colors](../03-token-categories/colors/06-semantic-interaction.md).
