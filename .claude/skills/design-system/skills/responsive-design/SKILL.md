---
name: responsive-design
description: Responsive rules for this design system. Use when writing or reviewing any media query or container query, when deciding how a page or component changes between phone, tablet and desktop, when choosing or changing a breakpoint, or when something breaks on a small screen or at high zoom. Not for the number of columns or page widths, which belong to layout, or for text sizes, which belong to typography.
---

# Responsive design

There are three ranges. They are named by size, not by device.

| Name | Starts at | At the normal text size |
| --- | --- | --- |
| Base | 0, and must work at 320px | |
| Medium | `48rem` | 768px |
| Large | `64rem` | 1024px |

`packages/responsive/screens.json` holds the two widths. Everything else builds from it.

## Before you write a query

1. **Check if you need one.** Text styles, control sizes, page margins, column gaps, section space and the number of columns already change by themselves.
2. **Is it a component?** Use a container query, so it follows its own space.
3. **Is it the page?** Use one of these two, exactly as written. CSS variables do not work in media queries.

```css
@media (min-width: 48rem) { /* medium */ }
@media (min-width: 64rem) { /* large */ }
```

The rules are in [rules.md](../../../../../docs/design-language/responsive/rules.md).

## To change a width

1. Ask the user. It moves every page.
2. Edit `packages/responsive/screens.json`.
3. Run `npm run build` and `npm test` in `packages/typography`, `packages/spacing`, `packages/sizing` and `packages/layout`.
4. Run `npm test` in `packages/responsive`. It finds any CSS in `packages/` that still uses another width.
5. Update the table above, and the queries in components and projects by hand.

## Status

- The rules and the two widths are approved.
- The check for other widths covers `packages/` only, not the CSS of a project.
- Checked only on a sample page, in one desktop browser. Not on real phones or tablets.
