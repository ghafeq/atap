# Tabs

Status: approved on 2026-12-25, with its scroll bar. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

Parts of one subject, of which one shows at a time. "shadcn" is [shadcn/studio](https://shadcnstudio.com/docs/components/tabs?base=base), "Dock" is [Bencho](https://bencho.dev/blocks/dock), "Slide" is [Transitions.dev](https://transitions.dev/detail.html?t=tabs-sliding), and "W3C" is the [Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/). "Ours" is our own choice.

```tsx
<Tabs
  label="Claim"
  tabs={[
    { value: "details", label: "Details", content: <Details /> },
    { value: "messages", label: "Messages", count: 3, countLabel: "3 new", content: <Messages /> },
  ]}
/>
```

The page needs `styles.css` from `packages/typography`, `/icons.svg`, and `tokens.css` from `color`, `spacing`, `sizing`, `icon`, `shape`, `border` and `motion`.

## The five designs

| shadcn | How to get it |
| --- | --- |
| Tabs 1, a row | The default |
| Tabs 14, many tabs | By itself: a row that does not fit scrolls. It fades where there is more, and has a slim scroll bar. |
| Tabs 15, a column | `orientation="vertical"` |
| Tabs 21, a column with only icons | `orientation="vertical" iconOnly` |
| Tabs 23, a column with numbers | `orientation="vertical"`, and a `count` for each tab |

## Props

| Prop | Values (default first) |
| --- | --- |
| `label` | Words, required. Only read aloud. |
| `tabs` | `value`, `label`, `content`, and if needed `icon`, `logo` (a [Logo](../icon/logo.tsx)), `count`, `countLabel`, `disabled` |
| `value` with `onValueChange`, or `defaultValue` | The first tab that is not off |
| `orientation` | horizontal, vertical |
| `iconOnly` | false, true. Every tab then needs an `icon` that people understand without words, and shows its name in a tooltip. |

## Choosing

| For | Use |
| --- | --- |
| Parts of one subject that people do not compare | Tabs |
| Parts that people compare, or read one after the other | Show them under each other |
| Other pages, with their own address | Links |
| Filtering a list | [SelectableTag](../selectable-tag/selectable-tag.md) |
| An answer in a form | [RadioGroup](../choice/radio.md) |
| Steps in a fixed order | [ProgressSteps](../progress-steps/progress-steps.md) |

## Rules (ours)

1. **One or two words for each tab.** A tab in a row never wraps.
2. **Never hide an error in a tab.** Say outside the tabs that something in them needs attention.
3. **All content stays on the page.** What people typed in one tab is still there when they come back.
4. **The scroll bar shows only if the tabs do not fit (the owner, 2026-12-25).** It is always there then, because a mouse cannot swipe. It is our own, because the one of the browser cannot answer to a press. Screen readers and the Tab key pass it: the arrow keys move the row already.
5. **On a phone, prefer a row.** A column puts its content under itself there.

## Keys

From the W3C. The row is one stop for the Tab key.

| Key | What it does |
| --- | --- |
| Left, Right. In a column: Up, Down | Chooses the next tab, passes the ones that are off, and goes around at the ends |
| Home, End | The first and the last |
| Tab | Goes to the content |

## Motion

| What | Values | Source |
| --- | --- | --- |
| The pill slides to the chosen tab, and takes its width | `move`, `ease-enter` | Slide has 250ms with nearly the same curve |
| Only what is under the pointer grows | Icons `scale-near-icon` 1.32, words `scale-near` 1.08, `move`, `ease-enter` | Dock |
| A press | [Press](../../../docs/design-language/motion/specs/press.md) | |
| The scroll bar: 4px, under the pointer 6px, held 8px in the colour of the chosen tab | `feedback` when it is pressed, `bounce` when it is let go | Ours, as in Press |
| While it is dragged, or pressed beside its thumb | None. The row follows the pointer. | [Motion](../../../docs/design-language/motion/rules.md) |
| The new content appears | `feedback`, only a fade | |
| With the keys | The pill is just there | [Motion](../../../docs/design-language/motion/rules.md#when-to-use-no-motion) |
| With reduced motion | Nothing slides or grows | |

**Not taken from Dock:** the growth of the neighbours (the owner, 2026-12-25). The lift of 8px, because icons would leave their pill. The small bounce, because only a flick and a press may go too far. The sounds. On touch there is no pointer, so nothing grows.

## Where shadcn differs

| Topic | shadcn | Ours |
| --- | --- | --- |
| The chosen tab | A white pill | A pill and words in the brand colour. No line under it (the owner, 2026-12-27). Windows high contrast removes the fills, so there the pill has an edge. |
| Numbers | Black circles | A small [StatusTag](../status-tag/status-tag.md) |
| Words in a column | Centred | At the start, so they are easier to scan |

## Checked

- 10 tests. In one desktop browser: light and dark with our brand, Berry and Lime (words 6.7 or higher), the pointer, pressing and dragging the scroll bar, the keys, right to left, reduced motion, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:tabs`, and look at it in light and dark, at 320px and 1024px or wider.
