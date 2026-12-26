---
name: elevation-design
description: Elevation rules for this design system. Use when choosing, adding, changing or reviewing any shadow, z-index or overlay in the UI, such as menus, open lists, popovers, tooltips, toasts, dialogs, sheets, backdrops, sticky headers and bottom bars, when one part covers or hides another, when Escape closes two things, when a toast and a dialog meet, or when a brand changes its shadow. Not for surface, backdrop or shadow colours, which belong to colour, for edges and the focus ring, which belong to borders, for how an overlay moves, which belongs to motion, or for where the focus goes, which belongs to interaction.
---

# Elevation design

Elevation says what lies on top, and how people can see it. It has two layers:

1. **Raw scales:** shadows `sh-1` and `sh-2`, and layers `z-1`, `z-100` and `z-200`.
2. **Elevation tokens:** 5 names that start with `shadow-` or `layer-`.

Components use the elevation tokens, never the raw scales and never a number.

| Token | Value | Used for |
| --- | --- | --- |
| `shadow-card` | `sh-1` | A white card or a picture card. Not a card in a card. |
| `shadow-overlay` | `sh-2` | Menus, open lists, calendar popup, Toast, Dialog |
| `layer-focus` | `z-1` | A focused part, so its ring lies above the parts next to it |
| `layer-sticky` | `z-100` | Sticky header, bottom bar |
| `layer-skip-link` | `z-200` | "Skip to content" link |

The colour is `color-shadow`. Both shadows already contain it.

## An overlay

```html
<div class="menu" popover="manual" role="menu">…</div>
```

```css
.menu {
  border: var(--border-width-default) solid var(--color-border-subtle);
  border-radius: var(--radius-container);
  background: var(--color-overlay-surface);
  box-shadow: var(--shadow-overlay);
}
```

It needs no `z-index`. The browser draws a popover above the page.

## Before you add a shadow or a layer

1. Find the part in the table of [rules.md](../../../../../docs/design-language/elevation/rules.md). It says which level each part has.
2. If the part is not a card and does not lie on top of others, it gets no shadow.
3. If more than one overlay can be open, read "Overlays together" there.
4. If nothing fits, do not use a raw value. Say what is missing, and ask the user.

## To change a value

1. Edit `packages/elevation/tokens.json`. Never edit the CSS or `tokens.md`. They are written for you.
2. In `packages/elevation`, run `npm run build`, then `npm test`.
3. Run `npm test` in `packages/color` too. Its brand build uses these tokens.
4. Look at `packages/elevation/examples/index.html` in light and dark, with a menu open inside the dialog.
5. Update the table above.

## Status

- The scales, the tokens, the rules and the brand limits are approved.
- `shadow-card` was approved on 2026-12-25, together with the Card. Not checked on a phone or in other browsers.
- There is no level for cards that people can move, because we have none.
- The motion spec for Menu is a draft. Dialog, Drawer, Toast and Tooltip are built. This skill says only how they lie, not how they move.
- Checked on a sample page in one desktop browser, in light and dark. The Escape rule was also checked with the real `useModal`. Not checked in Windows high contrast, on a phone, in other browsers or with a screen reader.
