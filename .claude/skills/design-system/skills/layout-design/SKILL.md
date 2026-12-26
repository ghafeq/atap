---
name: layout-design
description: Grid and layout rules for this design system. Use when building or reviewing the structure of a page, when choosing columns, page width, reading width or a sidebar, when deciding between CSS Grid and Flex, when aligning blocks, or when a brand changes its page width. Not for padding and gaps, which belong to spacing, or for when a layout changes, which belongs to responsive.
---

# Layout design

| | Base | Medium | Large |
| --- | --- | --- | --- |
| Columns | 4 | 8 | 12 |

A page has a widest size, and long text has a narrower one. All values are in `packages/layout/tokens.md`.

## Before you build a page

1. Read [rules.md](../../../../../docs/design-language/layout/rules.md). It says how columns and widths work.
2. Choose one of the six layouts in [page-layouts.md](../../../../../docs/design-language/layout/page-layouts.md).
3. In React, use Container, Grid, Stack and Row from [parts.md](../../../../../docs/design-language/layout/parts.md). Do not write your own.
4. For a page of a task with steps, use `JourneyPage` from `src/patterns/`. It makes the white panel and its footer with Back and the main button. For a document beside it, give it a `Paper`. See [page-layouts.md](../../../../../docs/design-language/layout/page-layouts.md#journey).
5. Without React, use the tokens. The page, its grid and a row of cards need only this:

```css
.page {
  box-sizing: border-box;
  max-width: var(--layout-page-max);
  margin-inline: auto;
  padding-left: calc(var(--space-page-margin) + env(safe-area-inset-left, 0px));
  padding-right: calc(var(--space-page-margin) + env(safe-area-inset-right, 0px));
}
.grid {
  display: grid;
  grid-template-columns: repeat(var(--layout-columns), minmax(0, 1fr));
  column-gap: var(--space-column-gap);
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--layout-card-min)), 1fr));
  gap: var(--space-column-gap);
}
```

6. Look at it at the widths in [responsive-design](../../../../../docs/design-language/responsive/rules.md#before-you-finish).

For every gap and padding, use [spacing-design](../spacing-design/SKILL.md).

## To change a value

1. Edit `packages/layout/tokens.json`. Never edit the CSS or `tokens.md`. They are written for you.
2. In `packages/layout`, run `npm run build`, then `npm test`. Run `npm test` in `packages/color` too.
3. Look at `packages/layout/examples/index.html`.

## Status

- The rules and the five tokens are approved.
- Journey is approved and built. The other five page layouts, their widths, the centred Question page and the navigation at the top of Main are approved. The other details are a first version.
- The safe area for phones has not been checked on a real phone.
- Container, Grid, Stack and Row are approved and built, for React only.
- Checked only on two sample pages, in one desktop browser.
