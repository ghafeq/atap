# Icon tokens and icons

Written by `build.mjs` from [tokens.json](tokens.json) and [icons.json](icons.json). Do not edit.

## Sizes

In pixels. In code they are `rem`, so they follow the person's browser settings. The raw values are the `sz-` scale of [Sizing](../sizing/tokens.md).

| Token | Used for | Touch | Mouse |
| --- | --- | --- | --- |
| `size-icon-small` | Status Tag, small controls | 16 | 16 |
| `size-icon-medium` | The default: buttons, fields, tabs, menus | 20 | 16 |
| `size-icon-large` | Loader on its own | 24 | 24 |
| `size-step-marker` | The circle in Progress Steps | 28 | 28 |

## Lines

Every line is 1.5px thick. The tokens are numbers on Lucide's grid of 24, because the line grows and shrinks with the icon.

| Token | Touch | Mouse |
| --- | --- | --- |
| `icon-stroke-small` | 2.25 | 2.25 |
| `icon-stroke-medium` | 1.8 | 2.25 |
| `icon-stroke-large` | 1.5 | 1.5 |

**Raw values:** `iw-150` (1.5px), `iw-175` (1.75px), `iw-200` (2px). They are only in `tokens.json`, not in the CSS. A brand picks one of them, and the build works out all three tokens.

## Icons (42)

Drawings from Lucide 1.96.0. Components use our name.

### Actions

| Name | Used for | Lucide | Flips in right-to-left | May be filled |
| --- | --- | --- | --- | --- |
| `close` | Close a dialog, sheet, toast or alert | `x` |  |  |
| `search` | Search | `search` |  |  |
| `plus` | Add, or more in a stepper | `plus` |  |  |
| `minus` | Less in a stepper | `minus` |  |  |
| `edit` | Change a value | `pencil` |  |  |
| `delete` | Delete | `trash` |  |  |
| `copy` | Copy | `copy` |  |  |
| `upload` | Upload a file | `upload` |  |  |
| `download` | Download a file | `download` |  |  |
| `undo` | Undo | `undo-2` |  |  |
| `retry` | Try again, or update | `rotate-cw` |  |  |
| `filter` | Filter a list | `funnel` |  |  |
| `sort` | Sort a column | `arrow-up-down` |  |  |
| `more` | More actions | `ellipsis` |  |  |
| `menu` | Open the main menu | `menu` |  |  |
| `settings` | Settings | `settings` |  |  |

### Direction

| Name | Used for | Lucide | Flips in right-to-left | May be filled |
| --- | --- | --- | --- | --- |
| `back` | Go to the step or page before | `arrow-left` | Yes |  |
| `next` | Go to the next step or page | `arrow-right` | Yes |  |
| `expand` | Open a select or an accordion part | `chevron-down` |  |  |
| `collapse` | Close an accordion part | `chevron-up` |  |  |
| `previous-month` | The month before in a calendar, or the page before in a list | `chevron-left` | Yes |  |
| `next-month` | The next month in a calendar, or the next page in a list | `chevron-right` | Yes |  |
| `external` | A link that opens in a new tab | `external-link` |  |  |

### Status

| Name | Used for | Lucide | Flips in right-to-left | May be filled |
| --- | --- | --- | --- | --- |
| `info` | Information | `info` |  |  |
| `success` | It worked | `circle-check` |  |  |
| `warning` | Take care | `triangle-exclamation-point` |  |  |
| `error` | It failed, or something is wrong | `octagon-alert` |  |  |
| `locked` | Cannot be changed | `lock` |  |  |
| `out-of-date` | The value is old | `clock` |  |  |
| `loading` | Work is going on | `loader-circle` |  |  |
| `help` | More explanation | `circle-question-mark` |  |  |

### Objects

| Name | Used for | Lucide | Flips in right-to-left | May be filled |
| --- | --- | --- | --- | --- |
| `calendar` | Pick a date | `calendar` |  |  |
| `file` | A file | `file` |  |  |
| `user` | A person or account | `user` |  |  |
| `cart` | The cart. Show the number of items next to it, never fill it. | `shopping-cart` |  |  |
| `show` | Show a password | `eye` |  |  |
| `hide` | Hide a password | `eye-off` |  |  |
| `check` | A finished step, or a chosen option | `check` |  |  |
| `ai` | Made or filled in by AI | `sparkles` |  |  |

### Can be filled

| Name | Used for | Lucide | Flips in right-to-left | May be filled |
| --- | --- | --- | --- | --- |
| `favourite` | Saved as a favourite | `heart` |  | Yes |
| `rating` | Given a star | `star` |  | Yes |
| `bookmark` | Saved for later | `bookmark` |  | Yes |
