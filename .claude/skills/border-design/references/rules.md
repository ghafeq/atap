# Border rules

Status: approved.

**Labels:** **source** means a page or its published code states it. **ours** means we chose it. Test it.

**Sources**
- **Primer**: published [border tokens](https://unpkg.com/@primer/primitives/dist/css/functional/size/border.css), GitHub
- **Atlassian**: published [tokens](https://unpkg.com/@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-shape.js) and [focus ring](https://unpkg.com/@atlaskit/focus-ring/dist/esm/focus-ring.js)
- Also compared: Fluent, Carbon, Polaris and shadcn/ui

All values are in `packages/border/tokens.md`. All colours are in `packages/color/tokens.md`.

---

## Which part has which edge

| Part | Thickness | Colour |
| --- | --- | --- |
| Field, checkbox, radio | `default` | `color-border-strong` |
| Field with an error | `emphasis` | `color-border-danger` |
| Field that is valid or has a warning | `default` | `color-border-strong`, as usual. Its sign and words say it (the owner, 2026-12-25). |
| Checkbox or radio with a warning, not chosen | `default` | `color-border-warning` |
| Read-only field | `default` | `color-border-subtle` |
| Choice Card | `default` | `color-border-strong` |
| Chosen Choice Card | `emphasis` | `color-border-selected` |
| File Upload area, dashed | `default` | `color-border-strong` |
| Tertiary button | `default` | `color-border-brand` |
| Outline button | `default` | `color-border-strong` |
| Inherit button with words | `default` | The colour of its text |
| Ghost button that stays on | `default` | `color-border-selected` |
| All other buttons | `default` | See-through |
| Active tab, a line at the bottom. In a column, at the start | `emphasis` | `color-border-selected` |
| Current step | `emphasis` | `color-border-brand` |
| Plain card, open list, dialog, sheet | `default` | `color-border-subtle` |
| Alert | `default` | By its `variant`: see-through, `color-border-subtle`, or the edge of its status. `accent` has a line of `border-width-accent` at the start. |
| Toast | `default` | See-through |
| Tooltip | `default` | See-through |
| Lines between rows | `divider` | `color-border-subtle` |

`default` means `border-width-default`, and so on.

## Edges

1. **Normal edges are 1px and chosen ones 2px (source: Atlassian).** A ghost button that stays on is the exception (ours). Its edge cannot be seen when off, so 1px is enough.
2. **A field with an error is 2px (ours).** Our red and grey edges are equally bright. People who cannot tell the hues apart see only the thickness. An icon and words must also say it.
3. **Keep 2px rare (ours).** If many edges are thick, none stands out.
4. **No half pixels (ours).** A standard screen cannot draw them. The lines inside icons follow [Iconography](../../iconography-design/references/rules.md#size-and-line).
5. **Values are in `px`, not `rem` (ours).** The focus ring must never get thinner than 2px, also with smaller text.
6. **A thicker edge never changes the size of a part (source: Primer).** Add the extra pixel inside. The code is in [SKILL.md](../SKILL.md).
7. **Parts that people can use have a strong edge (ours).** A Choice Card and an upload area are controls, so their edges need a contrast of 3. Plain cards may be subtle.
8. **Every button has an edge, also if you cannot see it (ours).** All buttons then have the same height, and Windows high contrast can show the edge. Tooltips have one for the same reason.
9. **Lines are solid (ours).** The one exception is the File Upload area.
10. **Parts that touch share one line (ours).** Remove the edge of the second one. Two lines next to each other look like a thick one.
11. **A picture at the edge of a card has slightly smaller corners (ours):** the radius of the card minus `border-width-default`.

## Dividers

1. **Use space before a line (ours).** [Spacing](../../spacing-design/references/rules.md) sets the gaps.
2. **A divider stands between parts (ours).** There is none before the first or after the last.

## Focus ring

[Interaction](../../interaction-design/references/rules.md) says when the focus shows and where it goes. [Accessibility](../../accessibility-design/references/rules.md) holds the minimum.

1. **Every control has the same ring (ours),** also fields and parts with an error. People learn one sign.
2. **It lies outside, with a gap of 2px (source: Atlassian).** In light mode it is as bright as a primary button, so without the gap it cannot be seen. The gap also keeps an error edge in view.
3. **`focus-ring-inside` is only for full-width table rows, tables that move sideways, and Accordion headers (ours).** There, a ring outside would be cut off. Use it only on pale or see-through fills, never on a primary colour. In a box with round corners, the first and last header follow those corners, or the ring gets cropped.
4. **Tabs use the normal ring (ours).** An inside ring covers the line of the active tab.
5. **Options in a list use the normal ring (ours).** The space around them, `space-inset-xsmall`, is just large enough.
6. **The ring lies above the parts next to it (ours),** for example in a calendar. Give these parts `position: relative` and `z-index: var(--layer-focus)`. [Elevation](../../elevation-design/references/rules.md#layers) says where not to.
7. **Leave room for the ring where a part scrolls or crops (ours).** It needs 4px on each side.
8. **When a whole card is the control, the ring goes around the card (ours),** not around the small radio inside.
9. **The ring is written once (ours):** `outline: var(--focus-ring)`, then `outline-offset` with `focus-ring-gap` or `focus-ring-inside`. Never put its width and colour together by hand.
10. **Always use `outline`, never only a shadow (ours).** Windows high contrast removes shadows.

## Brands

1. **All border tokens are locked (ours).** Chosen parts and errors rely on 1 against 2. A brand changes edges with its colours and corners.
