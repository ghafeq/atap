# Border tokens

Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.

Values are in pixels, also in code. A line then never gets thinner when people choose smaller text. No brand can change them.

| Token | Used for | Value |
| --- | --- | --- |
| `border-width-default` | Edges of fields, tertiary buttons, checkboxes, cards, alerts and open lists | 1 |
| `border-width-divider` | Lines between table rows, Summary Rows and Accordion parts | 1 |
| `border-width-emphasis` | Chosen Choice Card, current step, field with an error | 2 |
| `border-width-accent` | The thick line at the start of an accent Alert | 6 |
| `focus-ring-width` | The focus ring | 2 |
| `focus-ring-gap` | Space between a control and its ring | 2 |
| `focus-ring-inside` | Replaces the gap on full-width table rows, tables that move sideways, and Accordion headers only | −2 |

`focus-ring` is the whole ring: its width and its colour. Use it as `outline: var(--focus-ring)`, with `focus-ring-gap` or `focus-ring-inside` as the `outline-offset`.

`edge-inside` makes an edge of `border-width-default` look like `border-width-emphasis`, and nothing moves: the second pixel lies inside. Use it with the colour of the edge, as in `box-shadow: var(--edge-inside) var(--color-border-danger)`.

The colours are in [Colour](../color/tokens.md): `color-border-…` and `color-focus`.

## Raw scale

Components do not use these: `bw-1`, `bw-2`, `bw-6`.
