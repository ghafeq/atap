---
name: border-design
description: Border rules for this design system. Use when choosing, adding, changing or reviewing any edge, line, divider, outline or focus ring in the UI, such as the edge of a field, card or button, the line of an active tab, the edge of an error or a chosen card, lines between rows, or when a focus ring is cut off, hidden or missing. Not for border colours, which belong to colour, for corners, which belong to shape, for when focus shows or where it goes, which belongs to interaction, or for shadows, which belong to elevation.
---

# Border design

Borders has two layers:

1. **Raw scale:** `bw-1`, `bw-2` and `bw-6`. The numbers are pixels.
2. **Border tokens:** 7 names that start with `border-width-` or `focus-ring-`.

Components use the border tokens, never the raw scale and never a number. No brand can change them.

| Token | Value | Used for |
| --- | --- | --- |
| `border-width-default` | 1px | Edges of fields, tertiary buttons, checkboxes, cards, alerts, open lists |
| `border-width-divider` | 1px | Lines between rows |
| `border-width-emphasis` | 2px | Chosen card, active tab, current step, field with an error |
| `border-width-accent` | 6px | The thick line at the start of an accent Alert |
| `focus-ring-width` | 2px | The focus ring |
| `focus-ring-gap` | 2px | Space between a control and its ring |
| `focus-ring-inside` | −2px | Full-width table rows, tables that move sideways, and Accordion headers only |

## Focus ring

Every control has the same ring.

```css
:focus-visible {
  outline: var(--focus-ring-width) solid var(--color-focus);
  outline-offset: var(--focus-ring-gap);
}
```

On an inverse surface, use `color-focus-inverse`. The ring follows the corners of the control by itself.

## A 2px edge that moves nothing

Keep the normal edge, and add the rest inside.

```css
.field[aria-invalid="true"] {
  border-color: var(--color-border-danger);
  box-shadow: inset 0 0 0 calc(var(--border-width-emphasis) - var(--border-width-default)) var(--color-border-danger);
}
```

Windows high contrast removes this shadow. So a chosen card also needs a radio or check mark, and an error an icon and words.

## Before you add a line

1. Try space first. Add a line only when space does not separate the parts.
2. Read [rules.md](../../../../../docs/design-language/border/rules.md). It says which part has which edge.
3. If nothing fits, do not use a raw value. Say what is missing, and ask the user.

## To change a value

1. Edit `packages/border/tokens.json`. Never edit the CSS or `tokens.md`. They are written for you.
2. In `packages/border`, run `npm run build`, then `npm test`.
3. Run `npm test` in `packages/sizing` too. It checks that text still fits inside the edges.
4. Look at `packages/border/examples/index.html` in light and dark, and go through it with Tab.
5. Update the table above.

## Status

- The tokens and rules are approved. The user compared 1px, 1.5px and 2px, and chose 2px.
- The edge of a dialog stays 1px. Elevation confirmed it, because the shadow is weak in dark mode.
- High contrast may need thicker lines. Theming has not designed it yet, so there is no step for it.
- Checked only on a sample page, in one desktop browser. Not in Windows high contrast, not on a phone, and not on a screen with standard resolution.
