# Semantic colours

176 tokens. Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.

In CSS, add two dashes: `var(--color-text-primary)`.

## Backgrounds (17)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-surface-page` | The page | `Base/White` | `Gray/Default/100` |  |
| `color-surface-shell` | The page behind the container of a journey, where its steps stand | `Gray/Default/5` | `Gray/Default/100` |  |
| `color-surface-1` | A panel or a quiet, filled card on the page | `Gray/Default/10` | `Gray/Default/90` |  |
| `color-surface-2` | A Card, on the page or on surface 1 | `Base/White` | `Gray/Default/80` |  |
| `color-surface-3` | A part inside surface 2. The deepest level. | `Gray/Default/10` | `Gray/Hover/80` |  |
| `color-overlay-surface` | Menus, dialogs, sheets and toasts | `Base/White` | `Gray/Default/80` |  |
| `color-overlay-backdrop` | Dims the page behind a dialog or sheet | `Black/Alpha/50` | `Black/Alpha/70` |  |
| `color-glass-surface` | A bar of glass that stays on screen while the page scrolls under it. Only with `blur-glass`. | `White/Alpha/80` | `Gray 100/Alpha/80` |  |
| `color-shadow` | The colour of every shadow. Use it through `shadow-overlay`, not alone. | `Black/Alpha/15` | `Black/Alpha/50` |  |
| `color-inverse-surface` | Tooltips | `Gray/Default/80` | `Gray/Default/10` |  |
| `color-input` | Form fields | `Base/White` | `Gray/Default/90` |  |
| `color-input-hover` | A form field under the pointer | `Gray/Hover/10` | `Gray/Hover/90` |  |
| `color-highlight` | Search matches, and source text that AI used | `Yellow/Default/20` | `Yellow/Default/80` |  |
| `color-code-surface` | Code blocks | `Gray/Default/10` | `Gray/Default/90` |  |
| `color-code-line-highlight` | One marked line of code | `Gray/Alpha/12` | `Gray/Alpha/8` |  |
| `color-code-added` | Lines added in a comparison | `Green/Default/10` | `Green/Default/90` |  |
| `color-code-removed` | Lines removed in a comparison | `Red/Default/10` | `Red/Default/90` |  |

## Interactive components (25)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-surface-hover` | Anything without a fill of its own, under the pointer: a row, an item, or a tertiary, ghost, subtle or outline button | `Gray/Alpha/20` | `Gray/Alpha/12` |  |
| `color-surface-active` | The same, while pressed | `Gray/Alpha/28` | `Gray/Alpha/16` |  |
| `color-surface-disabled` | The fill of any control that is off | `Gray/Default/20` | `Gray/Alpha/16` |  |
| `color-action-secondary` | Secondary button | `Gray/Alpha/12` | `Gray/Alpha/20` |  |
| `color-action-secondary-hover` | Secondary button under the pointer | `Gray/Alpha/20` | `Gray/Alpha/28` |  |
| `color-action-secondary-active` | Secondary button while pressed | `Gray/Alpha/28` | `Gray/Alpha/40` |  |
| `color-selection` | The fill of whatever is chosen: a list option, a card, a tag, a button that is on, the days of a range. Also a file drop area while dragging. | `Gray/Default/10` | `Gray/Hover/80` |  |
| `color-status-neutral-soft` | Neutral tags, and pending when it is not urgent | `Gray/Alpha/12` | `Gray/Default/70` |  |
| `color-status-info-soft` | Info alerts and tags, and values that changed | `Blue/Default/10` | `Blue/Default/90` |  |
| `color-status-info-soft-hover` | The same, under the pointer | `Blue/Hover/10` | `Blue/Hover/90` |  |
| `color-status-info-soft-active` | The same, while pressed | `Blue/Default/20` | `Blue/Default/80` |  |
| `color-status-success-soft` | Success alerts and tags | `Green/Default/10` | `Green/Default/90` |  |
| `color-status-success-soft-hover` | The same, under the pointer | `Green/Hover/10` | `Green/Hover/90` |  |
| `color-status-success-soft-active` | The same, while pressed | `Green/Default/20` | `Green/Default/80` |  |
| `color-status-warning-soft` | Warning alerts and tags, and out-of-date values | `Yellow/Default/10` | `Yellow/Default/90` |  |
| `color-status-warning-soft-hover` | The same, under the pointer | `Yellow/Hover/10` | `Yellow/Hover/90` |  |
| `color-status-warning-soft-active` | The same, while pressed | `Yellow/Default/20` | `Yellow/Default/80` |  |
| `color-status-danger-soft` | Error alerts and tags, and failed or declined states | `Red/Default/10` | `Red/Default/90` |  |
| `color-status-danger-soft-hover` | The same, under the pointer | `Red/Hover/10` | `Red/Hover/90` |  |
| `color-status-danger-soft-active` | The same, while pressed | `Red/Default/20` | `Red/Default/80` |  |
| `color-ai-soft` | Content that AI filled in, before the user confirms it | `Purple/Default/10` | `Purple/Default/90` |  |
| `color-ai-soft-hover` | The same, under the pointer | `Purple/Hover/10` | `Purple/Hover/90` |  |
| `color-ai-soft-active` | The same, while pressed | `Purple/Default/20` | `Purple/Default/80` |  |
| `color-loading-skeleton` | Placeholder shapes | `Gray/Alpha/20` | `Gray/Alpha/12` |  |
| `color-loading-track` | The empty part of a progress bar or spinner | `Gray/Default/20` | `Gray/Default/70` |  |

## Borders and separators (18)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-border-subtle` | Dividers and decoration only, and read-only fields | `Gray/Alpha/28` | `Gray/Alpha/40` |  |
| `color-border-strong` | Edges of fields and controls | `Gray/Default/50` | `Gray/Default/40` |  |
| `color-border-strong-hover` | The same, under the pointer | `Gray/Default/60` | `Gray/Default/30` |  |
| `color-border-disabled` | Edges of anything that is off | `Gray/Default/30` | `Gray/Default/70` |  |
| `color-border-brand` | Tertiary buttons, the current step, and today in a calendar | `Teal/Default/60` | `Teal/Default/40` | Yes |
| `color-border-selected` | The edge of a chosen card, tag or button | `Teal/Default/60` | `Teal/Default/40` | Yes |
| `color-border-info` | A strong info edge | `Blue/Default/60` | `Blue/Default/40` |  |
| `color-border-info-subtle` | The edge of an info alert. Decoration only. | `Blue/Default/30` | `Blue/Default/70` |  |
| `color-border-success` | A valid checkbox or radio, and a success alert. Not a field. | `Green/Default/60` | `Green/Default/40` |  |
| `color-border-success-subtle` | The edge of a success alert. Decoration only. | `Green/Default/30` | `Green/Default/70` |  |
| `color-border-warning` | A checkbox or radio that needs attention, and a warning alert. Not a field. | `Yellow/Default/60` | `Yellow/Default/30` |  |
| `color-border-warning-subtle` | The edge of a warning alert. Decoration only. | `Yellow/Default/30` | `Yellow/Default/70` |  |
| `color-border-danger` | A field with an error | `Red/Default/60` | `Red/Default/40` |  |
| `color-border-danger-subtle` | The edge of an error alert. Decoration only. | `Red/Default/30` | `Red/Default/70` |  |
| `color-border-ai` | A field that AI filled in | `Purple/Default/60` | `Purple/Default/40` |  |
| `color-border-ai-subtle` | The edge of an AI area. Decoration only. | `Purple/Default/30` | `Purple/Default/70` |  |
| `color-focus` | The focus ring. Leave a gap between the ring and the control. | `Blue/Default/60` | `Base/White` |  |
| `color-focus-inverse` | The focus ring on an inverse surface | `Base/White` | `Blue/Default/60` |  |

## Solid colours (23)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-action-primary` | Primary button | `Teal/Default/60` | `Teal/Default/60` | Yes |
| `color-action-primary-hover` | Primary button under the pointer | `Teal/Hover/60` | `Teal/Hover/60` | Yes |
| `color-action-primary-active` | Primary button while pressed | `Teal/Default/80` | `Teal/Default/80` | Yes |
| `color-action-danger` | Delete or remove button | `Red/Default/60` | `Red/Default/60` |  |
| `color-action-danger-hover` | The same, under the pointer | `Red/Hover/60` | `Red/Hover/60` |  |
| `color-action-danger-active` | The same, while pressed | `Red/Default/80` | `Red/Default/80` |  |
| `color-brand-soft` | A quiet brand area, such as a completed step. Text on it: `color-text-brand`. | `Teal/Default/10` | `Teal/Default/90` | Yes |
| `color-brand-solid` | Brand areas with text on them | `Teal/Default/60` | `Teal/Default/60` | Yes |
| `color-control-checked` | A checked checkbox or radio, and the chosen day in a calendar | `Teal/Default/60` | `Teal/Default/40` | Yes |
| `color-control-checked-hover` | The same, under the pointer | `Teal/Hover/60` | `Teal/Default/30` | Yes |
| `color-control-checked-disabled` | Checked, but off | `Gray/Default/40` | `Gray/Default/60` | Yes |
| `color-status-info-solid` | A strong info fill with text on it | `Blue/Default/60` | `Blue/Default/60` |  |
| `color-status-success-solid` | A strong success fill, such as the badge in Sequence | `Green/Default/60` | `Green/Default/60` |  |
| `color-status-warning-solid` | A strong warning fill with dark text on it | `Yellow/Default/30` | `Yellow/Default/30` |  |
| `color-status-danger-solid` | A strong error fill with text on it | `Red/Default/60` | `Red/Default/60` |  |
| `color-status-success-highlight` | The light that crosses the badge in Sequence | `White/Alpha/50` | `White/Alpha/50` |  |
| `color-ai-solid` | AI button or badge | `Purple/Default/60` | `Purple/Default/60` |  |
| `color-ai-solid-hover` | The same, under the pointer | `Purple/Hover/60` | `Purple/Hover/60` |  |
| `color-ai-solid-active` | The same, while pressed | `Purple/Default/80` | `Purple/Default/80` |  |
| `color-loading-bar` | The filled part of a progress bar or spinner | `Teal/Default/60` | `Teal/Default/40` | Yes |
| `color-loading-1` | First colour in Loop | `Teal/Default/20` | `Teal/Default/80` | Yes |
| `color-loading-2` | Second colour in Loop | `Teal/Default/30` | `Teal/Default/70` | Yes |
| `color-loading-3` | Third colour in Loop | `Teal/Default/40` | `Teal/Default/60` | Yes |

## Accessible text and icons (38)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-text-primary` | Headings, body text and values | `Gray/Default/100` | `Gray/Default/10` |  |
| `color-text-secondary` | Supporting text, labels and old values | `Gray/Default/70` | `Gray/Default/30` |  |
| `color-text-tertiary` | Short captions and the placeholder of a field. Only on the page, a field and surfaces 1 and 2 | `Gray/Default/60` | `Gray/Default/40` |  |
| `color-text-disabled` | Text and icons that are off | `Gray/Default/40` | `Gray/Default/60` |  |
| `color-text-brand` | Tertiary and ghost buttons | `Teal/Default/70` | `Teal/Default/30` | Yes |
| `color-text-selected` | The active tab | `Teal/Default/70` | `Teal/Default/30` | Yes |
| `color-text-info` | Info text | `Blue/Default/70` | `Blue/Default/30` |  |
| `color-text-info-strong` | Info text that needs more contrast | `Blue/Default/90` | `Blue/Default/10` |  |
| `color-text-success` | Success text | `Green/Default/70` | `Green/Default/30` |  |
| `color-text-success-strong` | Success text that needs more contrast | `Green/Default/90` | `Green/Default/10` |  |
| `color-text-warning` | Warning text | `Orange/Default/70` | `Yellow/Default/30` |  |
| `color-text-warning-strong` | Warning text that needs more contrast | `Yellow/Default/90` | `Yellow/Default/10` |  |
| `color-text-danger` | Error text | `Red/Default/70` | `Red/Default/30` |  |
| `color-text-danger-strong` | Error text that needs more contrast | `Red/Default/90` | `Red/Default/10` |  |
| `color-text-ai` | Text that marks AI content | `Purple/Default/70` | `Purple/Default/30` |  |
| `color-text-on-color` | Text and icons on solid info, success, danger and AI colours | `Base/White` | `Base/White` |  |
| `color-text-on-brand` | Text and icons on the primary button and brand areas | `Base/White` | `Base/White` | Yes |
| `color-text-on-warning` | Text and icons on solid warning | `Gray/Default/100` | `Gray/Default/100` |  |
| `color-link` | Links | `Teal/Default/70` | `Teal/Default/30` | Yes |
| `color-link-hover` | Links under the pointer | `Teal/Default/80` | `Teal/Default/20` | Yes |
| `color-link-visited` | Links already opened | `Purple/Default/70` | `Purple/Default/30` | Yes |
| `color-inverse-text` | Text and icons on an inverse surface | `Base/White` | `Gray/Default/100` |  |
| `color-inverse-link` | Links on an inverse surface | `Teal/Default/30` | `Teal/Default/70` | Yes |
| `color-inverse-link-hover` | The same, under the pointer | `Teal/Default/20` | `Teal/Default/80` | Yes |
| `color-control-mark` | The tick or dot in a checked control | `Base/White` | `Gray/Default/100` | Yes |
| `color-icon-primary` | Main icons | `Gray/Default/100` | `Gray/Default/10` |  |
| `color-icon-secondary` | Supporting icons | `Gray/Default/60` | `Gray/Default/40` |  |
| `color-icon-info` | Info icons | `Blue/Default/60` | `Blue/Default/40` |  |
| `color-icon-success` | Success icons | `Green/Default/60` | `Green/Default/40` |  |
| `color-icon-warning` | Warning icons | `Orange/Default/50` | `Yellow/Default/30` |  |
| `color-icon-danger` | Error icons | `Red/Default/60` | `Red/Default/40` |  |
| `color-icon-ai` | AI icons | `Purple/Default/60` | `Purple/Default/40` |  |
| `color-code-comment` | Comments in code | `Gray/Default/70` | `Gray/Default/40` |  |
| `color-code-keyword` | Keywords in code | `Purple/Default/70` | `Purple/Default/30` |  |
| `color-code-string` | Text values in code | `Green/Default/70` | `Green/Default/30` |  |
| `color-code-number` | Numbers in code | `Blue/Default/70` | `Blue/Default/30` |  |
| `color-code-function` | Function names in code | `Magenta/Default/70` | `Magenta/Default/30` |  |
| `color-code-type` | Types in code | `Teal/Default/70` | `Teal/Default/30` |  |

## Charts (20)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-chart-1` | First series. Always use the eight in order. | `Teal/Default/50` | `Teal/Default/50` |  |
| `color-chart-2` | Second series | `Orange/Default/50` | `Orange/Default/50` |  |
| `color-chart-3` | Third series | `Blue/Default/50` | `Blue/Default/50` |  |
| `color-chart-4` | Fourth series | `Green/Default/50` | `Green/Default/50` |  |
| `color-chart-5` | Fifth series | `Purple/Default/50` | `Purple/Default/50` |  |
| `color-chart-6` | Sixth series | `Yellow/Default/50` | `Yellow/Default/50` |  |
| `color-chart-7` | Seventh series | `Cyan/Default/50` | `Cyan/Default/50` |  |
| `color-chart-8` | Eighth series | `Red/Default/50` | `Red/Default/50` |  |
| `color-chart-scale-1` | Lowest amount | `Teal/Default/40` | `Teal/Default/60` |  |
| `color-chart-scale-2` | Low amount | `Teal/Default/50` | `Teal/Default/50` |  |
| `color-chart-scale-3` | Middle amount | `Teal/Default/60` | `Teal/Default/40` |  |
| `color-chart-scale-4` | High amount | `Teal/Default/70` | `Teal/Default/30` |  |
| `color-chart-scale-5` | Highest amount | `Teal/Default/80` | `Teal/Default/20` |  |
| `color-chart-diverge-1` | Far below the middle | `Orange/Default/70` | `Orange/Default/30` |  |
| `color-chart-diverge-2` | Below the middle | `Orange/Default/40` | `Orange/Default/60` |  |
| `color-chart-diverge-3` | The middle | `Gray/Default/20` | `Gray/Default/70` |  |
| `color-chart-diverge-4` | Above the middle | `Blue/Default/40` | `Blue/Default/60` |  |
| `color-chart-diverge-5` | Far above the middle | `Blue/Default/70` | `Blue/Default/30` |  |
| `color-chart-grid` | Grid lines | `Gray/Default/20` | `Gray/Default/70` |  |
| `color-chart-axis` | Axis lines | `Gray/Default/50` | `Gray/Default/40` |  |

## Tags (16)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-tag-1` | Tag colour 1. It has no meaning. | `Blue/Default/20` | `Blue/Default/70` |  |
| `color-tag-1-text` | Text on tag colour 1 | `Blue/Default/80` | `Blue/Default/20` |  |
| `color-tag-2` | Tag colour 2. It has no meaning. | `Purple/Default/20` | `Purple/Default/70` |  |
| `color-tag-2-text` | Text on tag colour 2 | `Purple/Default/80` | `Purple/Default/20` |  |
| `color-tag-3` | Tag colour 3. It has no meaning. | `Magenta/Default/20` | `Magenta/Default/70` |  |
| `color-tag-3-text` | Text on tag colour 3 | `Magenta/Default/80` | `Magenta/Default/20` |  |
| `color-tag-4` | Tag colour 4. It has no meaning. | `Orange/Default/20` | `Orange/Default/70` |  |
| `color-tag-4-text` | Text on tag colour 4 | `Orange/Default/80` | `Orange/Default/20` |  |
| `color-tag-5` | Tag colour 5. It has no meaning. | `Cyan/Default/20` | `Cyan/Default/70` |  |
| `color-tag-5-text` | Text on tag colour 5 | `Cyan/Default/80` | `Cyan/Default/20` |  |
| `color-tag-6` | Tag colour 6. It has no meaning. | `Teal/Default/20` | `Teal/Default/70` |  |
| `color-tag-6-text` | Text on tag colour 6 | `Teal/Default/80` | `Teal/Default/20` |  |
| `color-tag-7` | Tag colour 7. It has no meaning. | `Green/Default/20` | `Green/Default/70` |  |
| `color-tag-7-text` | Text on tag colour 7 | `Green/Default/80` | `Green/Default/20` |  |
| `color-tag-8` | Tag colour 8. It has no meaning. | `Gray/Default/20` | `Gray/Default/70` |  |
| `color-tag-8-text` | Text on tag colour 8 | `Gray/Default/80` | `Gray/Default/20` |  |

## Gradients (8)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-gradient-brand-soft-start` | A large, quiet brand area, such as a welcome area | `Teal/Default/20` | `Teal/Default/80` | Yes |
| `color-gradient-brand-soft-end` | The other end of the same gradient | `Teal/Default/10` | `Teal/Default/90` | Yes |
| `color-gradient-brand-solid-start` | A strong brand area, such as a hero | `Teal/Default/60` | `Teal/Default/60` | Yes |
| `color-gradient-brand-solid-end` | The other end of the same gradient | `Teal/Default/80` | `Teal/Default/80` | Yes |
| `color-gradient-ai-soft-start` | A large AI area, such as an intro panel | `Purple/Default/20` | `Purple/Default/80` |  |
| `color-gradient-ai-soft-end` | The other end of the same gradient | `Blue/Default/10` | `Blue/Default/90` |  |
| `color-gradient-ai-solid-start` | A small AI accent, or an AI hero | `Purple/Default/60` | `Purple/Default/60` |  |
| `color-gradient-ai-solid-end` | The other end of the same gradient | `Blue/Default/60` | `Blue/Default/60` |  |

## Washes (11)

| Token | Used for | Light | Dark | Brand can change |
| --- | --- | --- | --- | --- |
| `color-wash-1` | A soft wash of colour over the brand-soft gradient | `Teal/Default/10` | `Teal/Default/90` |  |
| `color-wash-2` | The second colour of the same wash | `Cyan/Default/20` | `Cyan/Default/90` |  |
| `color-glow-1` | The glow while a payment is on its way. It fades into the page. | `Teal/Default/30` | `Teal/Default/60` |  |
| `color-glow-2` | The second colour of the same glow | `Cyan/Default/30` | `Cyan/Default/70` |  |
| `color-glow-3` | The third colour of the same glow | `Blue/Default/30` | `Teal/Default/70` |  |
| `color-shimmer-1` | The first colour of the rainbow that crosses a shimmer Button | `Magenta/Default/30` | `Magenta/Default/60` |  |
| `color-shimmer-2` | The second colour of the same rainbow | `Orange/Default/30` | `Orange/Default/60` |  |
| `color-shimmer-3` | The third colour of the same rainbow | `Yellow/Default/30` | `Yellow/Default/60` |  |
| `color-shimmer-4` | The fourth colour of the same rainbow | `Green/Default/30` | `Green/Default/60` |  |
| `color-shimmer-5` | The fifth colour of the same rainbow | `Cyan/Default/30` | `Cyan/Default/60` |  |
| `color-shimmer-6` | The last colour of the same rainbow | `Purple/Default/30` | `Purple/Default/60` |  |
