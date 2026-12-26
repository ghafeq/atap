# Grid and layout tokens

Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.

| Token | Used for | Base | Medium | Large | Brand can change |
| --- | --- | --- | --- | --- | --- |
| `layout-columns` | Number of columns in the page grid | 4 | 8 | 12 |  |
| `layout-page-max` | Widest a page gets, with its margins. 1280px at the normal text size. | 80rem | 80rem | 80rem | Yes |
| `layout-reading-max` | Long text, forms and questions. About 75 characters at 16px in Inter. | 36rem | 36rem | 36rem | Yes |
| `layout-card-min` | Narrowest a card gets in a row of cards. 280px at the normal text size. | 17.5rem | 17.5rem | 17.5rem |  |
| `layout-field-min` | Narrowest a short field gets next to another one. 144px at the normal text size. | 9rem | 9rem | 9rem |  |
| `layout-side` | The column of steps beside the container of a journey, on large screens. 256px at the normal text size. | 16rem | 16rem | 16rem |  |
| `layout-edge-top` | The page margin, and past the notch or the corners of a phone, on the top side of the screen | calc(var(--space-page-margin) + env(safe-area-inset-top, 0px)) | calc(var(--space-page-margin) + env(safe-area-inset-top, 0px)) | calc(var(--space-page-margin) + env(safe-area-inset-top, 0px)) |  |
| `layout-edge-right` | The page margin, and past the notch or the corners of a phone, on the right side of the screen | calc(var(--space-page-margin) + env(safe-area-inset-right, 0px)) | calc(var(--space-page-margin) + env(safe-area-inset-right, 0px)) | calc(var(--space-page-margin) + env(safe-area-inset-right, 0px)) |  |
| `layout-edge-bottom` | The page margin, and past the home bar of a phone, on the bottom side of the screen | calc(var(--space-page-margin) + env(safe-area-inset-bottom, 0px)) | calc(var(--space-page-margin) + env(safe-area-inset-bottom, 0px)) | calc(var(--space-page-margin) + env(safe-area-inset-bottom, 0px)) |  |
| `layout-edge-left` | The page margin, and past the notch or the corners of a phone, on the left side of the screen | calc(var(--space-page-margin) + env(safe-area-inset-left, 0px)) | calc(var(--space-page-margin) + env(safe-area-inset-left, 0px)) | calc(var(--space-page-margin) + env(safe-area-inset-left, 0px)) |  |

Medium starts at 48rem and large at 64rem.

Page margins and column gaps are [spacing tokens](../spacing/tokens.md).
