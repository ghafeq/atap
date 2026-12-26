# Radius tokens

Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.

Values are in pixels. In code they are `rem`, so they follow the person's browser settings. **Full** makes a circle or a pill.

| Token | Used for | Value | A brand can pick |
| --- | --- | --- | --- |
| `radius-none` | Sides that touch another part or the edge of the screen, and a document that looks like paper | 0 |  |
| `radius-detail` | Checkbox, Status Tag, Tooltip, keyboard shortcut, code in a sentence, options inside a list | 4 | 0, 2, 4 |
| `radius-button` | Buttons and icon buttons, in all three sizes | 6 | 0, 2, 4, 6, 8, 12, 16, Full |
| `radius-field` | Text Input, Text Area, Select, Number Stepper, Date Picker field | 6 | 0, 2, 4, 6, 8, 12 |
| `radius-container` | Card, Choice Card, Alert, Toast, File Upload, open lists, calendar, table, code block | 8 | 0, 2, 4, 6, 8, 12, 16 |
| `radius-dialog` | Dialog, Drawer, Sign-in box | 12 | 0, 2, 4, 6, 8, 12, 16, 24 |
| `radius-workspace` | The container of a journey, and the panel that fills it | 24 | 0, 2, 4, 6, 8, 12, 16, 24 |
| `radius-round` | Radio, avatar, counter, progress bar, Loader, success badge, calendar days | Full |  |

## Raw scale

Components do not use these: `rd-0`, `rd-2`, `rd-4`, `rd-6`, `rd-8`, `rd-12`, `rd-16`, `rd-24`, `rd-full`.
