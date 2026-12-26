---
name: sizing-design
description: Sizing rules for this design system. Use when choosing, adding, changing or reviewing the height or width of anything in the UI, such as buttons, inputs, selects, tabs, checkboxes, menu options, calendar days, tags, dialogs, tooltips, toasts, sheets or lists, when picking a small, medium or large control, or when a brand changes its control heights. Not for padding and gaps, which belong to spacing, for page and reading width, which belong to layout, or for icon sizes, which belong to iconography.
---

# Sizing design

Sizing has two layers:

1. **Raw scale:** `sz-6` to `sz-400`. The numbers are pixels.
2. **Sizing tokens:** 15 names that start with `size-`.

Components use the sizing tokens, never the raw scale and never a number.

## Controls

Buttons, icon buttons, fields, selects, steppers and date fields share three heights.

| Size | Touch | Mouse | Left and right padding | Used for |
| --- | --- | --- | --- | --- |
| Small | 32 | 28 | `space-inset-small` | Tables, toolbars, Workspace |
| **Medium**, the default | 44 | 32 | `space-inset-medium` | Most screens |
| Large | 48 | 40 | `space-inset-large` | Main button and fields on Sign-in, Question and Checkout. Every control in Atap |

**Mouse** means a screen from 1024px wide, with a mouse or trackpad. **Touch** is everything else.

```css
.control {
  box-sizing: border-box;
  min-height: var(--size-control-medium);
  padding: var(--space-inset-control) var(--space-inset-medium);
}
.icon-button {
  min-width: var(--size-control-medium);
  min-height: var(--size-control-medium);
}
```

## Before you size something

1. Find the part in `packages/sizing/tokens.md`.
2. Read [rules.md](../../../../../docs/design-language/sizing/rules.md).
3. If nothing fits, do not use a raw value. Say what is missing, and ask the user.

## To change a value

1. Edit `packages/sizing/tokens.json`. Never edit the CSS or `tokens.md`. They are written for you.
2. In `packages/sizing`, run `npm run build`, then `npm test`.
3. Run `npm test` in `packages/color`, `packages/shape` and `packages/icon` too. They use these tokens.
4. Look at `packages/sizing/examples/index.html` at 320px and at 1024px or wider.
5. If a control height changes, update the table above.

## Status

- The sizes are approved. The token names and the raw scale are new.
- `sz-56` has no token. It is there for brands with taller controls.
- Icon sizes and the markers of Progress Steps are in [Iconography](../iconography-design/SKILL.md). They use this raw scale.
- The tests leave room for the edge of a control. [Borders](../border-design/SKILL.md) sets its thickness.
- Checked only on a sample page, in one desktop browser. Not with real fingers, and not on a laptop with a touchscreen.
