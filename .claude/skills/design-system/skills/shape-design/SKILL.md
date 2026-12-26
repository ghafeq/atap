---
name: shape-design
description: Shape and corner radius rules for this design system. Use when choosing, adding, changing or reviewing the corners of anything in the UI, such as buttons, fields, cards, tags, dialogs, sheets, tooltips, lists, avatars or skeletons, when parts sit inside each other or touch, when something should be a pill, a circle or square, or when a brand changes its corners. Not for border thickness or the focus ring, which belong to borders, for heights and widths, which belong to sizing, or for shadows, which belong to elevation.
---

# Shape design

Shape has two layers:

1. **Raw scale:** `rd-0` to `rd-24`, and `rd-full`. The numbers are pixels.
2. **Radius tokens:** 8 names that start with `radius-`.

Components use the radius tokens, never the raw scale and never a number.

| Token | Value | Used for |
| --- | --- | --- |
| `radius-none` | 0 | Sides that touch another part or the edge of the screen, and a document that looks like paper |
| `radius-detail` | 4 | Checkbox, tag, tooltip, options inside a list |
| `radius-button` | 6 | Buttons and icon buttons, unless they have `shape="pill"` |
| `radius-field` | 6 | Fields, selects |
| `radius-container` | 8 | Cards, alerts, toasts, open lists, tables |
| `radius-dialog` | 12 | Dialogs, sheets, sign-in box |
| `radius-workspace` | 24 | The container of a journey, and the panel that fills it |
| `radius-round` | Full | Radio, avatar, counter, progress bar, calendar days |

The full list is in `packages/shape/tokens.md`.

## Before you round a corner

1. Choose by job, not by number. A button and a field have the same value today, but a brand can change one alone.
2. If parts sit inside each other, or touch, read [rules.md](../../../../../docs/design-language/shape/rules.md).
3. If nothing fits, do not use a raw value. Say what is missing, and ask the user.

## To change a value

1. Edit `packages/shape/tokens.json`. Never edit the CSS or `tokens.md`. They are written for you.
2. In `packages/shape`, run `npm run build`, then `npm test`.
3. Run `npm test` in `packages/color` too. Its brand build uses these tokens.
4. Look at `packages/shape/examples/index.html` at 320px and at 1024px or wider, with all three corner choices.
5. Update the table above.

## Status

- The scale, the tokens, the rules and the brand limits are approved.
- `shape="pill"` for Button, IconButton and LinkButton is approved and built. No other part has it.
- `rd-2` and `rd-16` have no token of their own. They are there for brands.
- The focus ring follows the corners of its control by itself, so it has no radius token.
- Sequence still has its own 50% for the badge. It should use `radius-round`. The motion code was not changed.
- Checked only on a sample page, in one desktop browser. No finished component uses these tokens yet.
