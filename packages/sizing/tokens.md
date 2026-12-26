# Sizing tokens

Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.

Values are in pixels. In code they are `rem`, so they follow the person's browser settings.

**Mouse** means a screen from 64rem wide, with a mouse or trackpad. **Touch** is everything else, also a narrow window on a computer.

## Controls

| Token | Used for | Touch | Mouse | Brand can change |
| --- | --- | --- | --- | --- |
| `size-control-small` | Buttons and fields in tables, toolbars and Workspace | 32 | 28 |  |
| `size-control-medium` | The default: buttons, icon buttons, fields, selects, steppers, tabs, and every row people tap | 44 | 32 | Up to 48 |
| `size-control-large` | Main button and fields on Sign-in, Question and Checkout | 48 | 40 | Up to 56 |

## Small parts

| Token | Used for | Touch | Mouse | Brand can change |
| --- | --- | --- | --- | --- |
| `size-mark` | The box of a checkbox and the circle of a radio. The row around it reacts too. | 20 | 16 |  |
| `size-tag-small` | Small Status Tag, in a dense table. People only read it. | 20 | 20 |  |
| `size-tag` | Status Tag | 24 | 24 |  |
| `size-tag-large` | Large Status Tag, next to a page title or a value. As tall as a small button. | 32 | 28 |  |
| `size-progress` | Height of a progress bar. People only read it. | 6 | 6 |  |

## Widths

| Token | Used for | Touch | Mouse | Brand can change |
| --- | --- | --- | --- | --- |
| `size-button-min` | Narrowest a button with text gets | 64 | 64 |  |
| `size-tooltip-max` | Widest a tooltip gets | 280 | 280 |  |
| `size-toast-min` | Narrowest a toast gets, if the screen has room | 300 | 300 |  |
| `size-box-max` | Widest a sign-in box, confirmation dialog or toast gets | 400 | 400 |  |

## Heights

| Token | Used for | Touch | Mouse | Brand can change |
| --- | --- | --- | --- | --- |
| `size-toast` | Lowest a toast gets, with its edge. It grows with its words. | 64 | 64 |  |
| `size-list-max` | Tallest an open list of options gets, then it scrolls. It shows 7.5 options: 330 on touch, 240 with a mouse. | `calc(7.5 * var(--size-control-medium))` | `calc(7.5 * var(--size-control-medium))` |  |
| `size-sheet-max` | Tallest a Drawer gets, as part of the screen | `90dvh` | `90dvh` |  |

Controls also have a floor in pixels, from [Accessibility](../accessibility/tokens.css): 44 for medium and large on touch, 24 for the rest.

## Raw scale

Components do not use these: `sz-6`, `sz-16`, `sz-20`, `sz-24`, `sz-28`, `sz-32`, `sz-40`, `sz-44`, `sz-48`, `sz-56`, `sz-64`, `sz-280`, `sz-300`, `sz-400`.
