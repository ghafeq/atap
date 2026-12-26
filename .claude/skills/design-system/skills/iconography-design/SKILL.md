---
name: iconography-design
description: Icon rules for this design system. Use when choosing, adding, changing or reviewing any icon in the UI, when picking an icon size or line thickness, when lining an icon up with text, when deciding whether an icon needs words or may be filled, when an arrow must flip in right-to-left languages, when sizing a Loader or a Progress Steps marker, or when a brand changes its icon lines. Not for icon colours, which belong to colour, for the size of an icon button, which belongs to sizing, for touch targets and contrast, which belong to accessibility, or for how an icon moves, which belongs to motion.
---

# Iconography design

All icons are line icons from [Lucide](https://lucide.dev). Components use our names, such as `close`, never Lucide's. We can then change a drawing without touching a component.

| Size | Token | Touch | Mouse | Used for |
| --- | --- | --- | --- | --- |
| Small | `size-icon-small` | 16 | 16 | Status Tag, small controls |
| **Medium**, the default | `size-icon-medium` | 20 | 16 | Buttons, fields, tabs, menus, Alert, Toast |
| Large | `size-icon-large` | 24 | 24 | Loader on its own |

Every line is 1.5px thick. Each size has its own line token, such as `icon-stroke-medium`. The classes set both.

## Using an icon

```html
<button class="font-body fw-medium">
  <svg class="icon" aria-hidden="true"><use href="/icons.svg#icon-upload"/></svg>
  Upload
</button>
```

| Class | Use |
| --- | --- |
| `icon` | Always. Gives the medium size. |
| `icon-small`, `icon-large` | Together with `icon`, for another size |
| `icon-mirror` | Together with `icon`, for `back`, `next`, `previous-month` and `next-month` |
| `icon-filled` | Together with `icon`, only for `favourite`, `rating` and `bookmark`, and only while they are on |

Load `packages/sizing/tokens.css`, then `packages/icon/styles.css`. The project serves `packages/icon/icons.svg` from its own site.

## Before you add an icon

1. Find the name in `packages/icon/tokens.md`.
2. Read [rules.md](../../../../../docs/design-language/iconography/rules.md). It says when an icon needs words.
3. If no icon fits, say what is missing, and ask the user. Do not take one from another library, and do not draw one yourself.

## To change something

1. For a size or a line, edit `packages/icon/tokens.json`. For an icon, edit `packages/icon/icons.json`, then run `npm run fetch` in `packages/icon`. It gets the drawing from Lucide and needs the internet.
2. In `packages/icon`, run `npm run build`, then `npm test`. Never edit the CSS, `icons.svg`, `lucide.json` or `tokens.md`. They are written for you.
3. Run `npm test` in `packages/color` too. Its brand build uses these tokens.
4. Look at `packages/icon/examples/index.html` in a browser, in light and dark, at phone and desktop widths.
5. Update the table above.

To use a newer Lucide, change `VERSION` in `packages/icon/fetch.mjs`. Lucide sometimes renames icons, so look at every icon again.

## Status

- The library, sizes, lines, names and rules are approved.
- **The Loader is not built yet.** Its speed is `motion-duration-spin`, in [Motion](../../../../../docs/design-language/motion/rules.md#loading).
- `error` has an exclamation mark, not a cross (the owner, 2026-12-25), because a cross closes or empties something. `warning` has one too, but in a triangle. At 16px, the octagon of `error` looks almost like a circle.
- A line of 1.5px may look slightly soft on a standard screen. Not checked on one yet.
- Checked on a sample page in one desktop browser, in light and dark, at phone and desktop widths, and right to left. Not checked on a phone, in other browsers, in Windows high contrast or with a screen reader.
