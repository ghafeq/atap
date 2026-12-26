---
name: typography-design
description: Typography rules for this design system. Use when choosing, adding, changing or reviewing any text style, font, size, weight, line height, letter spacing or paragraph spacing in the UI, when deciding which style a component or pattern uses, when showing prices, numbers, codes or old values, when adding a language, or when a brand changes its fonts. Not for text colour, which belongs to colour, or for contrast and zoom minimums, which belong to accessibility.
---

# Typography design

Typography has two layers:

1. **Raw values:** `fs-` size, `lh-` line height, `ls-` letter spacing, `ff-` font family.
2. **Text styles:** 11 names that start with `font-`. Each one combines raw values.

Components use text styles, plus `fw-` weights on body styles. They do not use the raw values. The one exception is code inside a sentence, which has its own class.

## Before you style text

1. Find the component or pattern in [components.md](../../../../../docs/design-language/typography/components.md). It lists the style of every text part.
2. If it is not there, read [rules.md](../../../../../docs/design-language/typography/rules.md) and choose a style from `packages/typography/tokens.md`.
3. Use the class, such as `font-body fw-medium`, from `packages/typography/styles.css`. The token alone leaves out letter spacing and equal-width digits.
4. If nothing fits, do not use a raw size. Say what is missing, and ask the user.

For text colours, use the [color-design](../color-design/SKILL.md) skill. For zoom and text spacing, use the [accessibility-design](../accessibility-design/SKILL.md) skill. For brand files, use the [theming-design](../theming-design/SKILL.md) skill.

## To change a value

1. Edit `packages/typography/tokens.json`. Never edit the CSS or `tokens.md`. They are written for you.
2. In `packages/typography`, run `npm run build`, then `npm test`.
3. Run `npm test` in `packages/color` too. Its brand build uses these tokens.
4. Look at `packages/typography/examples/index.html` in a browser, at phone and desktop widths.

## Status

- The rules, the scale and the 11 styles are approved.
- The Inter and JetBrains Mono files are in `packages/typography/fonts/`, with their licences. `styles.css` loads them. They cover Latin letters only.
- **In Inter, `l` and `I` look the same.** Our files do not have its clearer letter shapes. The official Inter release does, but it is a larger download, so the user chose to keep these files. Leave these letters out of reference numbers, and show other IDs in `font-code`.
- The screen widths come from [responsive-design](../responsive-design/SKILL.md). The larger page title and value now start at 768px, not 600px.
- The size of code inside a sentence is a starting value to test.
- Checked only in one desktop browser, not on real phones, Windows, Safari or Firefox.
- No language other than English and Welsh has been tried, and Welsh only on the sample page.
