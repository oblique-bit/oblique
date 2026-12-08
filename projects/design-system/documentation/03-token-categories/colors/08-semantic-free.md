# Free Colors

The `ob.s.color.free.*` group contains colors that carry no fixed semantic meaning. The name shows the intent: these colors are free for the meaning a project gives them. A project can take one of them for its own semantic meaning, for example a status of its own. It can also use them for categorization, tagging, data visualization, priority levels or swimlane colors.

It may seem unusual that tokens in a semantic color group carry no semantic meaning. This is on purpose. Free colors give the palette range and the contrast levels of the semantic system, and leave the meaning to the design system consumer. Projects attach meaning at their own S-level by creating tokens that reference `free.*`. The design system itself makes no claim about what these colors communicate.

A second reason these colors are not left at the primitive level: the design system needs a complete reference chain up to the semantic level (`ob.s`). Only the semantic tokens change with the lightness mode and offer inversity variants. A raw primitive has one fixed value in every mode.

## The five free colors

The free colors are cobalt, indigo, pink, teal and yellow:

```
ob.s.color.free.{cobalt|indigo|pink|teal|yellow}.{fg|bg}.{contrast_low|contrast_medium|contrast_high|contrast_highest}.{inversity_normal|inversity_flipped}
```

For the role of each primitive family, see [Primitive Colors](01-primitive.md).

## Two usage patterns

### Pattern 1: Project meaning (rename at S-level)

This is the main idea of the free colors: a project gives one of them its own meaning. If the project assigns a named status or workflow state to one of the free colors, the project should create its own S-level token that references the `free.*` token. This gives the color a proper semantic name in the project's token namespace.

Example: a project adds a "Pending" status and decides yellow is the right color for it. Project-level semantic token (in the project's own token layer):

```json
{
  "ob": {
    "s": {
      "color": {
        "status": {
          "pending": {
            "fg": {
              "contrast_high": {
                "$value": "{ob.s.color.free.yellow.fg.contrast_high.inversity_normal}"
              }
            }
          }
        }
      }
    }
  }
}
```

Now `status.pending` is a named concept in the project's token namespace, and components reference `status.pending.*`, not raw `free.yellow.*`. If the project later changes the color, it updates the mapping in one place.

### Pattern 2: Categorical use (no renaming needed)

If the color is used only for visual differentiation and does not carry a named status meaning, consume `free.*` tokens directly. No project-level token is required.

Example: a "Documents" category badge that uses yellow only to stand apart from other categories, not to communicate a workflow state.

```
bg: ob.s.color.free.yellow.bg.contrast_medium.inversity_normal
fg: ob.s.color.free.yellow.fg.contrast_high.inversity_normal
```

This is valid. The token path makes no claim about what the yellow means in this context.

## When to use which pattern

| Situation | Pattern |
|-----------|---------|
| Color assigned to a named status or workflow state | Pattern 1: create a project S-level token that references `free.*` |
| Color needs to appear in a status component (badge, pill) with a label | Pattern 1: create a project S-level token |
| Color used for visual grouping only, no workflow meaning | Pattern 2: use `free.*` directly |
| Data visualization, charts, arbitrary categorical color | Pattern 2: use `free.*` directly |

## Potential use cases by color

These are non-binding examples. Each project assigns its own meaning.

| Color | Example status labels |
|-------|-----------------------|
| **cobalt** | Closed, Archived, Inactive |
| **yellow** | Pending, Waiting, Awaiting reply, Awaiting approval, Draft, Overdue, Flagged |
| **teal** | Confirmed, Active, Open, Approved, Started, Published |
| **indigo** | Progress, In review, Audit, To do, Processing, Modified |
| **pink** | Scheduled, Planned, Upcoming, Recurring |

---

*For related documentation, see [Status Colors](07-semantic-status.md), [Neutral Colors](04-semantic-neutral.md) and [Interaction Colors](06-semantic-interaction.md).*
