# Iconography rules

Status: approved.

**Labels:** **source** means a page or its published code states it. **ours** means we chose it. Test it.

**Sources**
- **Lucide**: [version 1](https://lucide.dev/guide/version-1) and its published [icons](https://unpkg.com/lucide-static@1.96.0/)

All values and names are in `packages/icon/tokens.md`.

---

## Library

1. **Every icon comes from Lucide (ours).** It has one style, a free licence and no filled set that people could pick by mistake.
2. **Never mix in another library (ours).** Lines and corners would not match.
3. **Company logos are not icons (source: Lucide has none).** Keep them apart, because each company has its own rules for its logo. Draw them with [Logo](../../../packages/components/icon/logo.tsx), without a box around them (the owner, 2026-12-27).
4. **One icon has one meaning (ours).** If two jobs share a drawing, people learn neither.
5. **Keep the licence file with the icons (source: Lucide).** It is `packages/icon/LICENSE-lucide.txt`.

## Size and line

1. **Use medium unless there is a reason not to (ours).**
2. **Every size has the same line, 1.5px (ours).** Icons of different sizes then look like one family. Without the line tokens, a small icon would have thinner lines than a large one.
3. **Icons and lines grow with the person's text size (ours).** This is why icon lines may be half a pixel, and the edges in [Borders](../border/rules.md) may not.
4. **The size of the icon is not the size of the button (ours).** [Sizing](../sizing/rules.md) sets the button, and [Accessibility](../accessibility/rules.md) the smallest target.
5. **A Loader is medium inside a control and large on its own (ours).**
6. **The marker in Progress Steps is `size-step-marker` (ours),** with `radius-round`. It holds a number, or a small `check` when the step is done. Use it as a minimum size, so it grows with its number.

## Next to text

1. **Centre the icon on the first line of the text (ours).** The `icon` class makes the icon exactly as high as one line, so this works by itself in a `flex` row.
2. **Give the icon the text style of the line beside it (ours).** If the line is a heading, put the class of the heading on the icon too. Otherwise it is centred on a line of another height.
3. **The gap is `space-gap-small` (ours),** and `space-gap-xsmall` in a Status Tag.
4. **An icon that says what the text is stands before it (ours).** One that says where it leads stands after it, such as `next`, `external` and `expand`.

## Colour

1. **An icon beside text has the colour of that text (ours).** It uses `currentColor`, so this happens by itself.
2. **Status and AI icons have their own colour,** such as `color-icon-danger`. [Colour](../color/rules.md) holds them.

## Words

1. **An icon stands next to words (ours).** Few icons mean the same to everyone.
2. **Only these may stand alone (ours):** `close`, `search`, `back`, `more`, `plus` and `minus` in a stepper, `favourite`, `rating` and `bookmark`, `previous-month` and `next-month` in a calendar, and `calendar`, `show`, `hide`, `copy` and `clear` in a field. To add one, ask the user.
3. **An icon button always has a name (source: [Interaction](../interaction/rules.md#keyboard)).** Put `aria-label` on the button, not on the icon.
4. **The drawing itself is always `aria-hidden="true"` (ours).** The words or the name of the button already say it.
5. **A small icon with its words on one line is `IconText` (the owner, 2026-12-27),** in a list or a fact. Do not set the gap and the colour by hand.
6. **A status always has words too (ours).** `info`, `success`, `warning` and `error` have different drawings, but at a small size they are close.

## On and off

1. **Icons are lines (ours).** An icon is filled only when the user turned something on, or to show how work ended, and only if the filled shape is still clear.
2. **Only `favourite`, `rating` and `bookmark` may be filled when they are on (ours).** Each is one closed shape. To add one, ask the user and look at it filled at 16px.
   - **How work ended is the other case (source: [Family Values](https://benji.org/family-values)).** Success, warning and danger are filled in Button, IconButton, Loader and Toast, with their inner lines cut out. `LoaderMark` draws them. In a StatusTag and a TagSelect they are always filled, also when nobody saw the work, such as "Paid" in a list (the owner, 2026-12-25). Anywhere else, a status that did not follow work, such as in an Alert, keeps its line icon.
   - **The sign that empties a field is always filled (the owner, 2026-12-25).** IconButton draws it as `clear`: a filled circle with the cross cut out.
   - **The icons on the timeline of the policy are filled (the owner, 2026-12-27).** They are the shield, the calendar and the flag of Lucide, with the inner line cut out. `PolicyTimeline` draws them.
   - **`CutOut` cuts the inner lines out (the owner, 2026-12-27).** It is in `packages/components/icon/cut-out.tsx`. Never write the mask again.
3. **Never fill the cart (ours).** What is in it is a number, not on or off, and its drawing has open lines. Show the number.
4. **Every other ghost button that stays on gets a fill and an edge (ours):** `color-selection` and `color-border-selected`. Its icon turns from teal to `color-text-primary`, and the pale fill alone is too weak.
5. **A button that stays on has `aria-pressed` (ours).** Keep its name the same: "Favourite, pressed". If the words change instead, from "Save" to "Saved", leave `aria-pressed` out, or the state is said twice.

## Right to left

1. **Icons that point back or forward flip (ours):** `back`, `next`, `previous-month` and `next-month`. Use `icon-mirror`.
2. **All others stay (ours),** such as `check`, `search` and `close`.

## Motion

1. **An icon that changes uses `motion-duration-feedback` and `motion-ease-enter`.** [Motion](../motion/rules.md) holds the rules.
2. **A Loader always has words too.** With reduced motion it stands still. [Interaction](../interaction/rules.md#loading) says when to show it.

## Brands

1. **A brand can pick a line of 1.5, 1.75 or 2px, for all sizes at once (ours).** In its file: `"icon": { "icon-stroke": 2 }`. The brand build checks this.
2. **No line is thinner than 1.5px (ours).** Thin lines are hard to see.
3. **Sizes, names and drawings are locked (ours).** Other drawings would mean checking every icon again.
