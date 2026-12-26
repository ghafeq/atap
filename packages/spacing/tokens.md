# Spacing tokens

Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.

Values are in pixels. In code they are `rem`, so they follow the person's browser settings.

## Inside a part (padding)

The same on every screen.

| Token | Used for | Base | Medium | Large | Brand can change |
| --- | --- | --- | --- | --- | --- |
| `space-inset-control` | Top and bottom of buttons, fields, tabs and menu options. Sizing sets their height. | 2 | 2 | 2 |  |
| `space-inset-xsmall` | Top and bottom of tooltips, tags and other very small parts | 4 | 4 | 4 |  |
| `space-inset-small` | Top and bottom of table cells. Left and right of tags and small controls. | 8 | 8 | 8 |  |
| `space-inset-medium` | Left and right of medium controls, menu options and table cells | 12 | 12 | 12 |  |
| `space-inset-large` | Left and right of large controls. All sides of cards. | 16 | 16 | 16 |  |
| `space-inset-xlarge` | Dialogs, sheets and large cards | 24 | 24 | 24 |  |

## Between parts (gap)

The same on every screen.

| Token | Used for | Base | Medium | Large | Brand can change |
| --- | --- | --- | --- | --- | --- |
| `space-gap-xsmall` | A label and its hint, field and error. An icon and its text in a Status Tag. | 4 | 4 | 4 |  |
| `space-gap-small` | An icon and its text, tags in a row, options in a list | 8 | 8 | 8 |  |
| `space-gap-medium` | A heading and its text, buttons in a row, parts of a card | 16 | 16 | 16 |  |
| `space-gap-large` | One field and the next | 24 | 24 | 24 |  |
| `space-gap-xlarge` | Groups inside one section | 32 | 32 | 32 |  |

## Page

Medium starts at 48rem and large at 64rem.

| Token | Used for | Base | Medium | Large | Brand can change |
| --- | --- | --- | --- | --- | --- |
| `space-section` | Between the main sections of a page | 48 | 48 | 64 | Yes |
| `space-page-margin` | Left and right edge of the page | 16 | 24 | 32 |  |
| `space-column-gap` | Between the columns of the grid. Between cards, in both directions. | 16 | 24 | 24 |  |

## Raw scale

Components do not use these: `sp-0`, `sp-2`, `sp-4`, `sp-8`, `sp-12`, `sp-16`, `sp-24`, `sp-32`, `sp-40`, `sp-48`, `sp-64`, `sp-80`.
