---
name: accessibility-design
description: Accessibility minimums for this design system. Use when building, changing or reviewing any component, pattern or screen, when choosing the size of anything people tap or click, when checking contrast, keyboard access, focus visibility, zoom, small screens or screen reader names, or when writing forms, errors, tooltips, checkout, consent or time limits. Not for how keys and focus behave, which belongs to interaction, or for reduced-motion details, which belong to motion.
---

# Accessibility design

The baseline is WCAG 2.2, level AA. Some of our rules are stricter.

These are minimums. A project or brand can go further, but never below them.

## Before you build or change something

1. Read [rules.md](../../../../../docs/design-language/accessibility/rules.md). It has the minimums, and the rules for components and patterns.
2. Use the tokens in `packages/sizing/tokens.css` for the size of controls. They never go below the minimums in `packages/accessibility/tokens.css`. Never write 24px or 44px by hand.
3. When it works, go through [checklist.md](../../../../../docs/design-language/accessibility/checklist.md). Say which checks you did, and which still need a person.

## Who holds what

Accessibility holds the minimum. Other foundations decide how to meet it.

| Topic | Where to look |
| --- | --- |
| Keys, moving the focus, announcements | [interaction-design](../interaction-design/SKILL.md) |
| Reduced motion | [motion-design](../motion-design/SKILL.md) |
| Colours that meet the contrast minimum | [color-design](../color-design/SKILL.md) |
| Sizes of controls, on touch and with a mouse | [sizing-design](../sizing-design/SKILL.md) |
| Look of the focus ring | [border-design](../border-design/SKILL.md) |

## Status

- The rules and the two tokens are approved.
- The checklist is new. It turns the approved rules into steps and adds no rules.
- The seven motions and their examples have not been checked against this skill.
- Nothing in the system has been tested with a screen reader.
- Reduced motion can still be switched off by accident, by a hand-written file loaded after the motion tokens. The brand build cannot do this, because it only writes tokens that a brand may change.
