# Typography-Context Mode

Typography contexts for interface vs. prose content. Two modes: `interface` (the base mode) and `prose`.

## **What the Mode Switches**

The typography_context mode collection switches three token groups. Each group has an `interface.json` and a `prose.json`:

| Group | Tokens | Located in |
|---|---|---|
| HTML typography | `ob.h.typography.context.*` (headings h1 to h6, body, paragraph spacing) | `05_html/typography/context/` |
| Link | `ob.h.link.icon.size` | `05_html/link/` |
| Dimension | `ob.s.dimension.dynamic.typography_context.*` | `03_semantic/dimension/typography_context/` |

- **`interface`**: compact typography for UI elements
- **`prose`**: generous typography for reading content

## **Key Differences**

| Token | Interface | Prose | Use Case |
|---|---|---|---|
| `ob.h.typography.context.h1.font_size` | `3xl` | `6xl` | UI headers vs. article titles |
| `ob.h.typography.context.h2.font_size` | `2xl` | `5xl` | Sections vs. major headings |
| Font weight, h1 to h4 | `bold` | `semiBold` | Contrast vs. readability |
| `ob.h.typography.context.body.normal.font_size` | `md` | `lg` | Body text |
| `ob.h.link.icon.size` | `md` | `lg` | Link icon follows the body text size |
| `ob.s.dimension.dynamic.typography_context.md` | 16px | 20px | Spacing around text |

The size names (`3xl`, `md`, ...) are the `<step>` in `ob.s.typography.scale.static.font_size.<step>`.

## **Usage Guidelines**

**Interface Context** (base). Use for:
- Navigation, forms, buttons
- Dashboards, sidebars
- UI controls and labels

**Prose Context**. Use for:
- Articles, documentation
- Marketing content
- Long-form text

## **Activating Prose**

- **In Figma:** set the typography_context variable mode of a frame to `prose`.
- **Later, in code:** the application adds the class `.ob-typography-context-prose` to a container. `interface` is the base mode and has no class.

The class is defined in `ob.g.mode_collection.typography_context.prose.selector`. Both modes can be used on the same page: for example, interface for the navigation and prose for the article.
