# Typography rules

Status: approved.

**Labels:** **source** means a page states the rule. **ours** means we chose it. Test it.

**Sources**
- **Atlassian**: [Typography](https://atlassian.design/foundations/typography) and [Applying typography](https://atlassian.design/foundations/typography/applying-typography)
- **Material**: [Type scale](https://m3.material.io/styles/typography/type-scale-tokens), Google
- **GOV.UK**: [Typeface](https://design-system.service.gov.uk/styles/typeface/)

All values are in `packages/typography/tokens.md`.

---

## Choosing a style

1. **Use a whole style, never a separate size (ours).** Size and line height only work as a pair.
2. **Choose the heading level by page structure, and the style by looks (ours).** An `h2` may use `font-heading-medium`. Do not skip levels.
3. **More than about three lines uses `font-body-large` (ours).** Long text is hard to read at 14px.
4. **`font-body-small` is for short text only (ours).** Never use it for errors, consent or legal text. Hints use it too: the owner chose this on 2026-12-26. So keep a hint to one short sentence.
5. **In a narrow panel, choose a smaller heading (ours).** Screen widths do not know how wide the panel is.
6. **A title never looks like the text below it (the owner, 2026-12-25).** Medium weight alone is too weak. Use a heading style, so the size or the weight clearly differs.
7. **A title inside something with its own title is one step quieter (ours).** The parts of an Accordion in a Card use `font-body` + medium, because the Card has `font-heading-small`.
8. **A state never changes size or weight (ours).** If a chosen tab turned bold, everything beside it would move. Use colour, an edge or an icon.

## Size and line height

1. **Nothing is smaller than 12px (ours).**
2. **Line heights are multiples of 4, and each size has one (ours).** Nobody has to choose a pair. The one exception is 18px, with 26: 24 is too tight for long text, and 28 belongs to 20px.
3. **All values are in `rem` (source: Atlassian).** Text then follows the person's browser settings.
4. **Text people type is at least 16px on touch devices (ours).** iPhones zoom in on smaller text.
5. **Lines of long text stay under about 75 characters (ours).** Atlassian says 60 to 80.

## Screens

1. **Names never change between screens, only values (ours).** Components then need no code for screen size.
2. **Only five styles change (ours):** `font-heading-xlarge`, `font-value-large`, `font-body`, `font-heading-small` and `font-body-large`. The last two are 18px where `font-body` is 16px, so they never look the same. Every change is one more layout to test.
3. **`font-body` is 14px only on a wide screen with a mouse or trackpad (ours).** A large tablet can be as wide as a laptop.
4. **Sizes change in steps, not smoothly (ours).** Fixed values are easier to test and to match in Figma.

## Weight and letter spacing

1. **Regular is for reading, medium for controls, bold for headings, values and a few important words (ours).**
2. **Change the weight only on body styles (ours).**
3. **Letter spacing is 0 (ours).** Extra tightening harms some languages, such as Arabic. A brand can change it for headings.

## Paragraphs and alignment

1. **Put a gap between paragraphs (source: Atlassian).** Use the `-paragraph` token of the style, never an empty line.
2. **Align long text to the start, and never justify it (ours).** Uneven gaps between words are hard to read.
3. **Do not write whole words in capitals (source: Atlassian).** Short forms such as VAT are fine.
4. **Avoid cutting text off (source: Atlassian).** If you must, give people a way to read all of it.

## Numbers

1. **Use equal-width digits when numbers line up or change (ours).** Both value styles have them. Elsewhere, add `font-numeric`.
2. **Prices and amounts never use the mono font (ours).** It makes them wide and look like code.
3. **Align amounts in a table to the end (ours).** The digits then line up.
4. **Leave `0`, `O`, `1`, `l` and `I` out of reference numbers (ours).** People read them aloud and type them, and in Inter `l` and `I` look the same.
5. **An old value is struck through and also named in words (ours).** Use `font-previous` with text such as "Previous price". A screen reader may not read the line.

## Code

1. **Use the mono font only when each character matters (ours):** code, IDs and hashes.
2. **Turn off joined characters (source: Atlassian).** Some fonts draw `!=` as one sign.
3. **Long lines scroll sideways (ours).** Wrapped code is hard to follow.
4. **Keyboard shortcuts use `font-body-small` with `fw-medium`, not mono (ours).** Signs such as ⌘ may be missing in a mono font.

## Fonts

1. **The defaults are Inter and JetBrains Mono (ours).** Both are free, look the same on every device and have our three weights.
2. **Keep the font files in our own package (ours).** Pages then do not depend on another service, and visitors' details are not shared with it.
3. **Show text at once, in the device's font, until ours has loaded (ours).**
4. **Load the mono font only on pages that show code (ours).** `fonts.css` does this by itself, because the browser skips fonts that a page does not use.
5. **A service on `service.gov.uk` must use GDS Transport (source: GOV.UK).** Set it as a brand font.

## Brands

| A brand can change | Always the same |
| --- | --- |
| `ff-heading`, `ff-body`, `ff-code` | All sizes and line heights |
| `fw-bold` | `fw-regular`, `fw-medium` |
| `ls-heading` | `ls-normal` |
| | The names of the text styles |

1. **Sizes are locked so that layouts stay safe (ours).** A larger display style can be added later if a brand needs it.
2. **`fw-bold` is shared (ours).** A brand that makes headings heavier also makes values and important words heavier.
3. **A person checks every brand font (ours).** It needs weights 400 and 500 and the brand's bold, equal-width digits, clearly different `0 O` and `1 l I`, and every language the product uses. The build can only remind you.

## Languages

1. **A language is supported only after its font, line height and direction are tested (ours).**
2. **Mark the language in the code (ours),** such as `lang="cy"`. The browser and the screen reader need it.
3. **Load a font only for the language that needs it (ours).**

| Language | Font to add after `ff-body` | Also needs |
| --- | --- | --- |
| English, Welsh, Polish, Romanian | None | |
| Ukrainian | None, but add the Cyrillic file of Inter to `fonts.css` | |
| Panjabi | Noto Sans Gurmukhi | Taller lines |
| Bengali, Gujarati, Tamil | Noto Sans Bengali, Gujarati or Tamil | Taller lines |
| Chinese | Noto Sans SC or TC | Taller lines. Load it in small parts, because the files are large. |
| Arabic, Persian, Pashto, Sorani | Noto Sans Arabic | Taller lines, right to left |
| Urdu | Noto Nastaliq Urdu, or Noto Sans Arabic for short text | Right to left. Nastaliq needs about double the line height. |

Material suggests about 7% more line height for most of these scripts. The font choices are ours and not tested.
