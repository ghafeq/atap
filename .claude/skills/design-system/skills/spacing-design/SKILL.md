---
name: spacing-design
description: Spacing rules for this design system. Use when choosing, adding, changing or reviewing any padding, margin or gap in the UI, when deciding how far apart parts, groups or page sections are, when setting page margins or the gap between columns, or when a brand changes its section space. Not for the height or width of parts, which belongs to sizing, for paragraph gaps, which belong to typography, or for columns and page widths, which belong to layout.
---

# Spacing design

Spacing has two layers:

1. **Raw scale:** `sp-0` to `sp-80`. The numbers are pixels.
2. **Spacing tokens:** 14 names that start with `space-`. Each one points to a step of the scale.

Components use the spacing tokens, never the raw scale and never a number.

## Before you add space

1. Find the job in `packages/spacing/tokens.md`: inside a part (`space-inset-`), between parts (`space-gap-`), or on the page.
2. Read [rules.md](../../../../../docs/design-language/spacing/rules.md) if two tokens could fit.
3. If nothing fits, do not use a raw value. Say what is missing, and ask the user.

For paragraph gaps, use the `-paragraph` tokens in [typography-design](../typography-design/SKILL.md). For columns and page widths, use [layout-design](../layout-design/SKILL.md).

## To change a value

1. Edit `packages/spacing/tokens.json`. Never edit the CSS or `tokens.md`. They are written for you.
2. In `packages/spacing`, run `npm run build`, then `npm test`.
3. Run `npm test` in `packages/sizing`, `packages/shape`, `packages/layout` and `packages/color` too. They use these tokens.
4. Look at `packages/layout/examples/index.html` at 320px, 768px, 1024px and 1440px wide.

## Status

- The rules, the scale and the three page tokens are approved.
- The eleven `space-inset-` and `space-gap-` tokens follow the approved rules, but their names and values are starting values. Test them on real components.
- `sp-0` and `sp-80` have no token yet. `sp-80` is there for brands with more section space.
- Checked only on a sample page, in one desktop browser.
