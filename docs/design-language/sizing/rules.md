# Sizing rules

Status: approved.

**Labels:** **source** means a page or its published code states it. **ours** means we chose it. Test it.

**Sources**
- **Primer**: [Button](https://primer.style/product/components/button/), GitHub, and its size tokens
- **Atlassian**: [Button](https://atlassian.design/components/button/link-button/examples), and its published code
- Also compared: Fluent, Radix Themes, shadcn/ui, Bootstrap, Material and Carbon

All values are in `packages/sizing/tokens.md`.

---

## Heights

1. **Medium is 32px with a mouse (source: Primer, Atlassian).** Most systems we compared use 32 to 40px. Carbon's 48px is too large for our desktop screens.
2. **Medium is 44px on touch (source: Primer, for its touch targets).** Fingers are less exact than a mouse.
3. **Heights are minimums (ours).** Use `min-height`, never `height`, so a control grows with larger text.
4. **Control heights change together with the text (ours),** on a large screen with a mouse. A narrow window on a computer gets the touch sizes.
5. **The height token sets the height, not the padding (ours).** Use `space-inset-control` at the top and bottom.

## Choosing a control size

1. **Use medium unless there is a reason not to (ours).**
2. **Large is for the main step of a page (ours):** Sign-in, Question and Checkout. In Atap every control is large, also the ones that are not the main step. Only buttons that edit an answer are medium, because they are quieter than the main action. The owner chose this on 2026-12-26.
3. **Small is only for tight places (ours),** and never for the main action, above all on touch.
4. **Controls in one row or group have one size (ours).** A button next to a field is as tall as the field.
5. **An icon button is square (ours).** The icon may look small, but the whole square reacts.

## Button widths

1. **A button with text is at least `size-button-min` wide (ours),** 64px. A short word such as "OK" is then still easy to hit.
2. **On a phone, the main button on Sign-in, Question and Checkout fills the width (ours).** From the medium screen on, it is as wide as its text. Other buttons never fill the width.
3. **A control is as wide as what it says now (ours, from [Family Values](https://benji.org/family-values)).** When its words change, the width flows to the new size: see [Motion](../motion/rules.md#width-of-a-control). Never give a control a fixed width to stop this.
4. **Put a control that changes its words last in its row (ours).** What stands after it moves too, and people could press the wrong one.

## Rows, menus and calendars

1. **Every row people tap is at least as tall as a medium control, and the whole row reacts (ours).** It grows when its content needs more. This covers checkboxes, radios, tabs, menu options, Choice Cards, Accordion headers, and files in File Upload.
2. **Parts that people only read fit their content (ours).** These are Alert, Toast and Skeleton. Their buttons follow the control sizes. A toast is at least `size-toast-min` wide and `size-toast` high, and all toasts in a pile are as wide as the widest one.
3. **Calendar days are seven equal columns (ours).** Use `repeat(7, minmax(0, 1fr))` and no minimum width, so a week always fits. They are about 41px wide on a 320px phone, and keep the full height.
4. **[Iconography](../iconography/rules.md#size-and-line) sets the size of Loader and of the markers in Progress Steps.**

## Widths

1. **Use a maximum width, never a fixed one (ours).** Everything still has to fit a 320px screen, with the page margins.
2. **A dialog with a form uses `layout-reading-max` (ours),** the same as a form on a page. A question uses `size-box-max`.
3. **The width of a field hints at the answer (ours).** A postcode field is shorter than an address field. The full width is always fine on a phone. In Atap, fields below each other all fill the column (the owner, 2026-12-27): one long list with four different widths looked untidy. Two short ones can share a row with Grid.

## Heights of lists and sheets

1. **A long list of options stops at `size-list-max`, then scrolls (ours).** That is 7.5 options, so half an option shows that there is more. The list also stays inside the screen.
2. **A Drawer leaves some of the page in view (ours),** so people know where they are. From the side it is 400px or 576px wide at most. From the bottom it is 576px wide and `size-sheet-max` high at most.
3. **A Text Area starts with at least three lines (ours).** Use `rows="3"` or more. It shows that a longer answer is welcome.

## Brands

1. **A brand can raise `size-control-medium` up to 48px and `size-control-large` up to 56px (ours).** It can never lower them. Large must stay larger than medium. The brand build checks this.
2. **All other sizes are locked (ours).**
