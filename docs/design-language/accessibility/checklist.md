# Accessibility checklist

Use this for each component, pattern or screen. Check light and dark.

Passing the automatic tests is not enough. Steps marked **person** need someone to try the real thing.

## Look

- [ ] Text has a contrast of at least 4.5. Icons, control edges and the focus ring have at least 3.
- [ ] Each state is clear in greyscale.
- [ ] Every target is at least 24 by 24px, and on touch, main controls are at least 44 by 44px.
- [ ] Every field has a visible label.

## Keyboard (person)

- [ ] You can do everything without a mouse.
- [ ] You always see where the focus is, and nothing covers it.
- [ ] You can leave every part. Escape closes dialogs and tooltips.

## Zoom and text

- [ ] It works at 320px wide, with no sideways scroll except in parts such as wide tables.
- [ ] It works with text at 200%.
- [ ] Nothing is cut off with the extra text spacing in [the rules](rules.md#zoom-small-screens-and-text).

## Motion

- [ ] It still makes sense with reduced motion on.

## Screen reader (person)

- [ ] Each control says its name, what it is and its state.
- [ ] Errors and results are announced once.
- [ ] The reading order makes sense.

## Forms and flows, if there are any

- [ ] Errors name the field and the problem in words.
- [ ] People can review and correct before a legal or payment step.
- [ ] Nothing is asked twice without a reason.
- [ ] People are warned before time runs out, and can extend it.

## Report

Say what passed, what failed, and what nobody has checked yet.
