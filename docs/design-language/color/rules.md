# Colour rules

Status: approved.

**Labels:** **source** means a page states the rule. **ours** means we wrote it. Test it.

**Sources**
- **Text**: [Contrast (Minimum), WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), W3C
- **Parts**: [Non-text Contrast, WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), W3C
- **Alone**: [Use of Color, WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), W3C
- **Radix**: [Understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)
- **Atlassian**: [Color](https://atlassian.design/foundations/color)
- **Material**: [Color roles](https://m3.material.io/styles/color/roles)

---

## Layers

1. **Components use `--color-` tokens only (ours).** Never `--palette-` and never a raw value. A brand could not change them.
2. **A semantic token holds no value of its own (ours).** It points to a palette colour, also for see-through colours. One edit then changes every use.
3. **Add an Alpha colour only when a token needs it (ours).** Every family at every opacity would add many colours that nobody uses.

## Names

Pattern: `color-{category}-{role}-{state}`, such as `color-action-primary-hover`.

1. **Say the job, not the look (ours).** `color-text-danger`, not `color-text-red`. This is also why tags and charts have numbers.
2. **`primary`, `secondary`, `tertiary` and `ghost` are ranks (ours).** `color-text-primary` is the main text, not teal text. The brand colour is called `brand`.
3. **`soft` and `solid` are fills (ours).** `soft` is a quiet background with coloured or main text. `solid` is a strong fill with `on-` text.
4. **No tokens for one component (ours).** There is no `color-button-…`. Add one only when no shared token fits, as for Loop.
5. **One job, one token (the owner, 2026-12-26).** Two tokens may share a colour only when their jobs differ and a brand could change one without the other, as with a danger button and a danger status. So there is no own hover for tertiary and ghost buttons: they use `color-surface-hover`. `npm test` lists every pair that is the same on purpose.

## Contrast

[Accessibility](../accessibility/rules.md#seeing) owns these minimums. They are repeated here only to help you choose.

| What | At least | Label |
| --- | --- | --- |
| Text | 4.5 | source: Text |
| Icons, edges of controls, and the focus ring | 3 | source: Parts |
| Disabled parts, dividers and `-subtle` edges | None | source: Text and Parts for disabled and decoration |

1. **Never show a state by colour alone (source: Alone).** Add an icon, words or a shape.
2. **Use text and fill in their pairs (source: Material).** Text on a solid fill uses its `on-` token.
3. **Text is never see-through (ours).** Its contrast would depend on what is behind it.
4. **`color-text-tertiary` is for short captions on the page and surfaces 1 and 2 (ours), and for placeholders in fields (the owner, 2026-12-26).** Under the pointer a field is grey, so there the placeholder is `color-text-secondary`. It is too weak on hovered rows and on dark surface 3.
5. **Leave a gap around the focus ring (ours).** Blue 60 and Teal 60 are equally bright, so a ring that touches a primary button is hard to see. [Borders](../border/rules.md#focus-ring) sets the gap.

## Surfaces

1. **Go up one level for each nested part (ours):** page or shell, 1, 2, 3. `color-surface-shell` is a very light grey, only for the page behind the container of a [Journey](../layout/page-layouts.md#journey). If you need a fourth, make the layout simpler.
2. **Hover and pressed fills are see-through (ours).** They then show on every level.
3. **Tooltips are inverse. Toasts are not (ours).** Status icons are too weak on the inverse surface in light mode, so toasts use `color-overlay-surface`.
4. **Never use `color-shadow` alone (ours).** It is inside `shadow-overlay`. [Elevation](../elevation/rules.md) says which parts have a shadow.

5. **`color-glass-surface` is the only see-through surface (ours).** Use it only with `blur-glass`. [Elevation](../elevation/rules.md#glass) says where, and what may stand on it.

## Buttons

| Button | Fill | Edge | Text |
| --- | --- | --- | --- |
| Primary | `color-action-primary` | None | `color-text-on-brand` |
| Secondary | `color-action-secondary` | None | `color-text-primary` |
| Tertiary | None, then `color-surface-hover` | `color-border-brand` | `color-text-brand` |
| Ghost | None, then `color-surface-hover` | None | `color-text-brand` |
| Subtle | None, then `color-surface-hover` | None | `color-text-primary`. An icon alone: `color-icon-secondary`, then `color-icon-primary` |
| Outline | None, then `color-surface-hover` | `color-border-strong` | `color-text-primary` |
| Inherit | None, then 10% of its own text colour | Its own text colour. An icon alone: none | The text around it |
| Danger | `color-action-danger` | None | `color-text-on-color` |
| Any, when off | `color-surface-disabled`, or none for tertiary, ghost, subtle, outline and inherit | `color-border-disabled` for tertiary and outline | `color-text-disabled`. For inherit: half of its own colour |

A loading button keeps its colours. Its spinner uses the text colour.

## States

| State | Tokens |
| --- | --- |
| Hover, pressed | The `-hover` and `-active` token of the same part. For what has no fill of its own, such as rows and quiet buttons, `color-surface-hover` and `-active`. |
| Focus | `color-focus`, or `color-focus-inverse` on an inverse surface |
| Chosen | The same grey everywhere (the owner, 2026-12-26): `color-selection` with the usual text colour. Cards, tags and buttons that stay on also get an edge in `color-border-selected`, and a list option gets a tick, because the pale fill alone is too weak. Hover and pressed are the same as for what is not chosen. The current page in a Pagination has only a grey edge, because it says where people are, not what they chose. |
| Done | `color-brand-soft` with `color-text-brand`, as a completed step. Done is not a choice, so it keeps the brand colour. |
| Checked | `color-control-checked` with `color-control-mark` |
| Off | `color-surface-disabled`, `color-border-disabled`, `color-text-disabled`, `color-control-checked-disabled` |
| Read-only | No fill, `color-border-subtle`, `color-text-primary`. It must stay easy to read, so it must not look off. |
| Invalid | `color-border-danger`. A valid field keeps its usual edge: see [Borders](../border/rules.md#which-part-has-which-edge). |
| An icon on a warning fill under the pointer | `color-text-warning`, because `color-icon-warning` is too weak there |
| Loading | `color-loading-…` |

Do not use `brand` or `focus` tokens to show that something is chosen (source: Atlassian).

## Status meanings

Each state has one meaning everywhere (ours).

| State | Role |
| --- | --- |
| Pending, not urgent | `neutral` |
| Changed | `info` |
| Out of date | `warning` |
| Completed, saved, valid | `success` |
| Failed, declined, invalid | `danger` |

Filled in by AI and not confirmed yet: `ai`. After the user confirms it, use normal colours.

## Charts and tags

1. **Use the eight chart colours in order, and never repeat them (ours).** Neighbours were checked for the common forms of colour blindness. The `diverge` colours were not.
2. **In scatter plots and maps, use fewer colours, or add labels (ours).** There, any two can be neighbours.
3. **In dark mode, keep charts off surface 3 (ours).** Contrast drops to about 2.8.
4. **A series that means good or bad uses status colours (ours).**
5. **Tags have no meaning (ours).** If the colour means something, use a status.

## Gradients

Each gradient is a pair: `color-gradient-{brand or ai}-{soft or solid}-start` and `-end`.

| Gradient | Use it for | Text on it |
| --- | --- | --- |
| `brand-soft` | A large, quiet brand area, such as a welcome area | `color-text-primary`, `-secondary`, `-brand` |
| `brand-solid` | A strong brand area, such as a hero | `color-text-on-brand` |
| `ai-soft` | A large AI area, such as an intro panel | `color-text-primary`, `-secondary`, `-ai` |
| `ai-solid` | A small AI accent, or an AI hero | `color-text-on-color` |

1. **Use the start and end of one gradient together (ours).** Never mix two gradients.
2. **Never put a gradient on buttons, fields or status messages (ours).** Their single colours keep their states clear.
3. **Use at most one gradient area on a screen (ours).**
4. **AI answers that nobody has confirmed keep the flat `color-ai-soft` (ours).** A gradient only marks an area. It never carries meaning alone.
5. **The component or pattern sets the direction (ours).** The tokens hold colours only.
6. **Text needs its full contrast at every point (ours).** `npm test` checks 101 points along each gradient. The middle can be weaker than both ends.
7. **Put no buttons or links on a solid gradient (ours).** The focus ring would be too hard to see there.
8. **`color-wash-1` and `-2` may lie over `brand-soft` (the owner, 2026-12-26).** They are light teal and cyan, close to the gradient. Green and lilac looked like stains. They are the only colours that may mix with a gradient. Only the price card of Atap uses them. `npm test` checks the text on every mix.
9. **`color-glow-1` to `-3` are only for the glow during a payment (the owner, 2026-12-26).** They are stronger than the washes, and they fade into the page: teal, cyan and blue in the light theme, and only teal and cyan in the dark one, where blue drowned the teal. See [Payment](../motion/rules.md#payment).
10. **`color-shimmer-1` to `-6` are only for the [shimmer Button](../../../packages/components/button/button.md#shimmer) (the owner, 2026-12-27).** They are a rainbow: magenta, orange, yellow, green, cyan and purple. They say nothing, so never use them for a status. `npm test` checks the words on each of them.

## Themes and brands

[Theming](../theming/rules.md) owns how themes switch, what a brand can change, and how a brand is checked. Colour adds these:

1. **A brand with a pale primary colour also changes `color-text-on-brand` and `color-brand-solid` (ours).** Both use the same text colour, and white would be too weak on a pale fill.
2. **Print uses the light theme (ours).**
