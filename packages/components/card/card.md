# Card

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see "Checked". Based on the [Card of shadcn/studio](https://shadcnstudio.com/docs/components/card?base=base).

A box for things that belong together, such as one policy or one trip.

```tsx
<Card title="Meeting notes" description="From the call with the client." footer={<Button>Open</Button>}>Any content.</Card>
<Card variant="picture-top" picture={<img src="/lake.jpg" alt="" />} href="/trips/lake" title="Lake trip" description="Two weeks at the water." />
<CardGroup aria-label="Trips"><Card title="Lake trip" /><Card title="Desert trip" /></CardGroup>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color`, `spacing`, `sizing`, `shape`, `border` and `elevation`.

## Variants

`variant` chooses how the card looks. Seven are from the source; the names are ours. `brand` is our own.

| `variant` | Looks | Use it for |
| --- | --- | --- |
| `default` | White, a quiet edge and a soft shadow | Almost everything |
| `filled` | Grey, no shadow | Something quiet, such as a tip |
| `brand` | The soft gradient of the brand, no shadow | The one card of a page that matters most, such as a price. Never two on a page. |
| `outline` | No fill, a line in the colour of the brand | One card that should stand out |
| `picture-top` | The picture above the words, 16 by 9 | Trips, products, articles |
| `picture-bottom` | The picture below the words | When the words matter more |
| `picture-side` | The picture beside the words, and above them if the card is narrower than 20rem | A short list |
| `picture-cover` | The picture behind the words, under a dark layer | One card that opens a page |

## Parts

| Prop | What it is |
| --- | --- |
| `title`, `headingLevel` | The heading, level 3 or another one that fits the page |
| `description` | One or two quiet lines under the title |
| `lead` | Something small before the title, such as the photo of a person |
| `action` | Small controls in the top corner |
| `children` | The content: words, a list, fields, tabs |
| `footer` | Buttons or small facts. Always at the bottom. |
| `compact` | 12px around the content and no shadow, as a [Choice Card](../choice/radio.md#choice-card). For several cards in one column, such as a summary. The owner wanted both to look the same on 2026-12-26. |
| `picture` | An `img`, for the four picture variants |
| `href` | The whole card is a link (ours) |
| `onClick` | The whole card is a button (ours). It can also be `disabled`. |
| `as` | `section` for a card that stands alone, not for a list of them |

Everything else goes to the link or the button, such as `target` or `aria-expanded`, and otherwise to the box. There is no `style`.

## Rules

1. **Never put a link or a button around a card.** Use `href` or `onClick`. Only the title is then the name, and other controls keep working.
2. **The names of small controls say which card:** "More for Lake trip".
3. **For many cards, use a list:** `<Grid as="ul" type="cards">`, with each card in an `li`. All cards of a row are then equally high.
4. **Use one `variant` in a group of the same things.** `outline` may mark one of them.
5. **`CardGroup` is for a few cards in one column that belong to one thing.** Cards that people can press on their own look better with space between them.
6. **A card in a card is grey and has no shadow. Do not go deeper.**
7. **To choose one of several cards, this is the wrong part.** That is the [Choice Card](../choice/radio.md#choice-card).
8. **In a card that can be pressed, people cannot select the text with a mouse.** If they need to copy it, put a link inside instead.

## Different from shadcn/studio

| | shadcn/studio | Ours | Why |
| --- | --- | --- | --- |
| Corners | 14px | 8px, or the brand's | [Shape](../../../docs/design-language/shape/rules.md) |
| Space between the parts | 24px | 16px, and 24px around them | [Spacing](../../../docs/design-language/spacing/rules.md): parts of a card |
| Shadow | 1px down, 3px blur | `shadow-card`: 2px down, 4px blur | The smallest one in our Foundations |
| Outline | Black | The colour of the brand | [Borders](../../../docs/design-language/border/rules.md): `color-border-brand` |
| Words on a picture | A tint of the main colour | The dark theme and our backdrop | Readable on any picture, also a white one |
| The whole card as a link or button | Not there | `href` or `onClick`, with a strong edge | People need it often, and it is easy to build wrongly |
| Two animated cards: one glows, one tilts under the pointer | There | Left out | [Motion](../../../docs/design-language/motion/rules.md) needs a purpose, and touch screens have no pointer |

- **No bounce on a press.** A large card only changes its colour: see [Press](../../../docs/design-language/motion/specs/press.md). On a picture it gets darker.
- **The login, team, post, product, review and message cards** of the source are not types. They are the same Card with other content: see section D of the sample page.

## Checked

- 8 tests. In one desktop browser: light and dark, the contrast of words with our brand, Berry and Lime, which part reacts at which place, the focus ring, right to left, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:card` and look at the page in light and dark, at 320px and 1024px or wider.
