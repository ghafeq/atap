# Elevation tokens

Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.

The colour of the shadow is `color-shadow`, and that of glass is `color-glass-surface`. Both are in [Colour](../color/tokens.md).

| Token | Used for | Value | A brand can pick |
| --- | --- | --- | --- |
| `shadow-card` | Card. Not a card inside another card | `sh-1` |  |
| `shadow-overlay` | Menus, open lists, calendar popup, Toast, Dialog | `sh-2` | `sh-1`, `sh-2` |
| `blur-glass` | A sticky bar of glass. Only with `color-glass-surface` | `gl-16` |  |
| `opacity-behind` | The page behind a message that covers it for a moment | `op-30` |  |
| `opacity-quiet` | A mark that only decorates, such as the logo on a paper | `op-40` |  |
| `opacity-pulse` | The lightest moment of a placeholder that breathes | `op-50` |  |
| `layer-focus` | A part that lies above its neighbours in the same component, such as one with the focus ring, or a label on an edge | `z-1` |  |
| `layer-sticky` | Sticky header, bottom bar | `z-100` |  |
| `layer-skip-link` | The "Skip to content" link | `z-200` |  |
| `layer-splash` | The splash screen, over the whole page | `z-300` |  |

## Raw scales

Components do not use these.

| Shadow | Down | Blur |
| --- | --- | --- |
| `sh-1` | 2px | 4px |
| `sh-2` | 8px | 12px |

Blurs: `gl-16`. The number is in pixels.

Opacities: `op-30`, `op-40`, `op-50`. The number is a percentage.

Layers: `z-1`, `z-100`, `z-200`, `z-300`. The number is the `z-index`.
