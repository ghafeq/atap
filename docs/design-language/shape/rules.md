# Shape rules

Status: approved.

**Labels:** **source** means a page or its published code states it. **ours** means we chose it. Test it.

**Sources**
- **Primer**: [size tokens](https://primer.style/product/primitives/size/), GitHub, and its published component code
- **Atlassian**: [Radius](https://atlassian.design/foundations/radius), and its published code
- **Fluent**: [Shapes](https://fluent2.microsoft.design/shapes), Microsoft
- Also compared: shadcn/ui, Radix Themes, Polaris and Tailwind

All values are in `packages/shape/tokens.md`.

---

## Values

1. **Buttons and fields are 6px (source: Primer, Atlassian).**
2. **Tags are 4px, not pills (source: Atlassian).** Primer uses pills. Ours must not look like a pill button.
3. **Cards are 8px and dialogs 12px (source: Atlassian).** The container of a journey is 24px (ours).
4. **Larger parts have larger corners (ours):** detail, field, container, dialog, workspace, in that order. Two may be equal. Buttons are not in this order, because a brand may want pills.
5. **The radius is the same in every state, control size and screen (ours).** A corner that changes looks like a different part. Only an object that turns into another, as in Move, changes its corners on the way.

## Parts inside each other

1. **Inner radius = outer radius minus the space between them (ours).** The two curves then run side by side. An open list has `radius-container` and `space-inset-xsmall`, so its options get `radius-detail`: 8 − 4 = 4. The container of a journey has `radius-workspace` and `space-inset-medium`, so its panel gets `radius-dialog`: 24 − 12 = 12.
2. **If the space is as large as the outer radius or larger, the inner part keeps its own token (ours).** A button in a card is an example.
3. **A picture without space around it is cropped to the corners of its container (ours).** The crop must never cut off a focus ring. Crop the picture, not the whole card.

## Parts that touch

1. **Parts that touch are square where they meet (source: Fluent).** Only the outer corners of the group are round. Use `radius-none`.
2. **Corners at the edge of the screen are square (source: Fluent).** A Drawer from the bottom is round only at the top. From the side it has no round corners.
3. **Use names that follow the reading direction (ours),** such as `border-start-start-radius`. The round side is then right in right-to-left text too.

## Shapes with a meaning

1. **A radio is round and a checkbox is not (ours).** The shape tells people if they can choose one or more. `radius-detail` never goes above 4, so no brand can mix them up.
2. **`radius-round` is only for the parts in its list (ours).** A brand makes all its buttons pills with `radius-button`. For one kind of button, use `shape="pill"`. It has round ends, but if the words wrap, its corners stay as round as those of one line. Never mix both shapes in one row.
3. **An icon button has `radius-button` (ours).** It becomes a circle by itself if a brand uses pills, or with `shape="pill"`.
4. **A Skeleton has the shape of what it replaces (ours).** For text, use `radius-detail`.

## Brands

1. **A brand can change six tokens (ours).** `packages/shape/tokens.md` lists the steps for each one.
2. **Only buttons and calendar days can be pills (ours).** A pill-shaped Text Area looks broken. The days are always pills: a brand cannot change that.
3. **The order of rule 4 above also counts for brands (ours).** Sometimes two tokens must change together. A field of 12 also needs a container of 12. The brand build checks this.
4. **`radius-none` and `radius-round` are locked (ours).**
