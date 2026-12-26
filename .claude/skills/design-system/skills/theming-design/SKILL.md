---
name: theming-design
description: Theming rules for this design system. Use when adding or changing a brand, when working on light, dark, system or high contrast themes or on a theme switch, when deciding which tokens a brand may change, or when a brand file fails its check. Not for choosing or adding our own colours, which belongs to colour.
---

# Theming design

Theming changes what tokens point to. It never changes components.

There are two kinds of theme, and they combine:

- **Mode:** light or dark, later high contrast. It suits the person.
- **Brand:** the look of one company.

Read [rules.md](../../../../../docs/design-language/theming/rules.md) first.

## To add a brand

1. Write a small `.json` file with only what differs from ours. Copy the shape of `packages/color/examples/brands/lime.json`, which has its own colours, or `berry.json`, which uses only ours. The project keeps this file.
2. In `packages/color`, run `npm run build:brand -- path/to/brand.json`.
3. If it stops, fix the brand file. Never edit the CSS, and never loosen the check. A locked token needs the user's decision.
4. If it warns, show the warning to the user. They decide.
5. Load the `.css` file after `tokens.css`.
6. Look at it in light and dark. The check covers contrast, not taste. If the brand has its own fonts, the project loads the font files, and a person checks them.

`packages/color/examples/index.html` shows the test brands on the same page. Open it in a browser.

## Status

- The rules are approved.
- Brands can change colour, typography, section space, control heights, corners, the shadow, icon lines, page width and, with a new body font, reading width.
- The test brands do not change their fonts yet.
- High contrast has no values yet.
- Berry and Lime are test brands. Do not use them in a product.
- The main test, two brands on the same components, has only been tried on a sample page. There are no finished components yet.
