---
name: color-design
description: Colour rules for this design system. Use when choosing, adding, changing or reviewing any colour in the UI, such as text, surfaces, borders, buttons, status, charts, tags or AI content, when working on light, dark or brand themes, or when checking contrast. Not for when a state starts, which belongs to interaction, or how a colour change moves, which belongs to motion.
---

# Colour design

Colour has two layers:

1. **Palette:** 255 raw colours, named `{Family}/{State}/{Step}`. The IBM Carbon palette, plus our Alpha colours.
2. **Semantic tokens:** 170 names that say what a colour is for. Each points to one palette colour for light and one for dark.

Components use semantic tokens only.

## Before you use a colour

1. Read [rules.md](../../../../../docs/design-language/color/rules.md). It has the naming, contrast and theme rules, and shows which tokens go with which button, state and component.
2. Find the token in `packages/color/tokens.md`. Every token says what it is for.
3. If nothing fits, do not use a raw colour. Say what is missing, and ask the user.

To add a brand or work on themes, use the [theming-design](../theming-design/SKILL.md) skill. For hover, focus and disabled behaviour, use the [interaction-design](../interaction-design/SKILL.md) skill. For how a change moves, use the [motion-design](../motion-design/SKILL.md) skill.

## To change a colour

1. Edit `packages/color/tokens.json`, or `palette.json` for a raw colour. Never edit the CSS or the `.md` lists there. They are written for you.
2. In `packages/color`, run `npm run build`, then `npm test`. The test checks the names, the links to the palette and the contrast in both themes.
3. If you add a token that is used on a new background, add that pair to `PAIRS` in `contrast.mjs`, or to `GRADIENTS` for a gradient. Brands are checked with the same list.

## Status

- The palette, the 170 tokens, the primary colour, `Teal/Default/60`, and the rules are approved.
- Contrast is calculated. Nobody has checked the colours on real screens.
- `color-glass-surface` was added on 2026-12-26. [Elevation](../elevation-design/SKILL.md) says where glass may be used.
- High contrast has no values yet. It will use the same names.
- `color-shadow` is approved. [Elevation](../elevation-design/SKILL.md) sets the shadows that use it.
- The seven motion components do not use these tokens yet.
