# Typography tokens

Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.

## Text styles (11)

Size / line height in pixels. In code they are `rem`, so they follow the person's browser settings.

| Style | Used for | Base | Medium | Large | Weight | Letter spacing | Family | Paragraph spacing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `font-heading-xlarge` | Page title, question, success message | 28 / 36 | 32 / 40 | 32 / 40 | `fw-bold` | `ls-heading` | `ff-heading` |  |
| `font-heading-large` | Main section | 24 / 32 | 24 / 32 | 24 / 32 | `fw-bold` | `ls-heading` | `ff-heading` |  |
| `font-heading-medium` | Title of a dialog, sheet, sidebar or error summary | 20 / 28 | 20 / 28 | 20 / 28 | `fw-bold` | `ls-heading` | `ff-heading` |  |
| `font-heading-small` | Title of a card, alert, table or accordion part, calendar month | 18 / 26 | 18 / 26 | 16 / 24 | `fw-bold` | `ls-heading` | `ff-heading` |  |
| `font-body-large` | Long explanations, consent text, choice titles | 18 / 26 | 18 / 26 | 16 / 24 | `fw-regular` | `ls-normal` | `ff-body` | 16 |
| `font-body` | The default: fields, options, buttons, labels, hints, errors, tables | 16 / 24 | 16 / 24 | 14 / 20 | `fw-regular` | `ls-normal` | `ff-body` | 16, large 12 |
| `font-body-small` | Tags, counters, weekdays, file sizes. Short text only. | 12 / 16 | 12 / 16 | 12 / 16 | `fw-regular` | `ls-normal` | `ff-body` | 8 |
| `font-value-large` | Main price, checkout total | 28 / 36 | 32 / 40 | 32 / 40 | `fw-bold` | `ls-normal` | `ff-body` |  |
| `font-value` | Smaller price, phone summary total, reference number | 20 / 28 | 20 / 28 | 20 / 28 | `fw-bold` | `ls-normal` | `ff-body` |  |
| `font-code` | Code editor, code blocks, IDs in tables | 14 / 20 | 14 / 20 | 14 / 20 | `fw-regular` | `ls-normal` | `ff-code` |  |
| `font-code-small` | Line numbers, IDs in dense tables | 12 / 16 | 12 / 16 | 12 / 16 | `fw-regular` | `ls-normal` | `ff-code` |  |

Medium starts at 48rem and large at 64rem. The widths come from `packages/responsive`. A device used mainly by touch keeps the medium values at any width.

Paragraph spacing has its own token: the style name plus `-paragraph`, such as `--font-body-paragraph`.

## Size and line height

Always used as a pair.

| Size | Value | Line height | Value |
| --- | --- | --- | --- |
| `fs-12` | 0.75rem | `lh-16` | 1rem |
| `fs-14` | 0.875rem | `lh-20` | 1.25rem |
| `fs-16` | 1rem | `lh-24` | 1.5rem |
| `fs-18` | 1.125rem | `lh-26` | 1.625rem |
| `fs-20` | 1.25rem | `lh-28` | 1.75rem |
| `fs-24` | 1.5rem | `lh-32` | 2rem |
| `fs-28` | 1.75rem | `lh-36` | 2.25rem |
| `fs-32` | 2rem | `lh-40` | 2.5rem |

## Font families

| Token | Value | Used for | Brand can change |
| --- | --- | --- | --- |
| `ff-body` | `"Inter", system-ui, sans-serif` | Body text and values | Yes |
| `ff-heading` | `var(--ff-body)` | Headings. Follows ff-body until a brand changes it. | Yes |
| `ff-code` | `"JetBrains Mono", ui-monospace, monospace` | Code, IDs and snippets | Yes |

## Weights

| Token | Value | Used for | Brand can change |
| --- | --- | --- | --- |
| `fw-regular` | `400` | Reading text and code |  |
| `fw-medium` | `500` | Buttons, labels, tabs and tags |  |
| `fw-bold` | `600` | Headings, values and a few important words | Yes |

## Letter spacing

| Token | Value | Used for | Brand can change |
| --- | --- | --- | --- |
| `ls-normal` | `0` | Everything except headings |  |
| `ls-heading` | `0` | Headings | Yes |
