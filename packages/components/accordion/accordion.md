# Accordion

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

Titles that open to show more. "shadcn" is [shadcn/studio](https://shadcnstudio.com/docs/components/accordion?base=base), and "W3C" is the [Accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/). "Ours" is our own choice.

```tsx
<Accordion
  items={[
    { value: "cover", title: "What does my insurance cover?", content: <p>Fire, water and theft.</p> },
    { value: "claims", title: "Claims", parts: [{ value: "start", title: "How do I make a claim?", content: <Steps /> }] },
  ]}
/>
```

The page needs `styles.css` from `packages/typography`, `/icons.svg`, and `tokens.css` from `color`, `spacing`, `sizing`, `icon`, `shape`, `border` and `motion`.

## The three designs

| shadcn | How to get it |
| --- | --- |
| Accordion 1, lines between the parts | The default |
| Accordion 3, the arrow first, then an icon | `arrow="start"`, and an `icon` for each part |
| Accordion 16, a box with a second level | `variant="boxed"`, and `parts` instead of `content` |

## Props

| Prop | Values (default first) |
| --- | --- |
| `items` | `value`, `title`, then `content` or `parts`, and if needed `icon`. Every `value` is different, also inside `parts`. |
| `variant` | default, boxed |
| `arrow` | end, start. Parts inside a part always have it at the start. |
| `single` | false, true. Opening one part closes the others next to it. |
| `headingLevel` | 3, 2, 4, 5. Parts inside a part are one level lower. |
| `value` with `onValueChange`, or `defaultValue` | A list of what is open. Nothing at first. |

## Choosing

| For | Use |
| --- | --- |
| Many questions, of which people need one or two | Accordion |
| Something everybody must read, such as a cost or a condition | Show it. Never close it away. |
| Parts of one subject, of which one always shows | [Tabs](../tabs/tabs.md) |
| Steps in a fixed order | [ProgressSteps](../progress-steps/progress-steps.md) |

## Rules (ours)

1. **The title says what is inside.** People decide by it if they open the part.
2. **More than one part can be open (the owner, 2026-12-25).** People compare, and nothing closes that they did not close themselves. shadcn closes the others: that is `single`.
3. **Never hide an error in a closed part.** Open it, with `value`.
4. **All parts have an icon, or none has.**
5. **Two levels at most.** For more, use pages.
6. **In a Card, use `default`.** The card has the edge already.

## Keys

From the W3C. Every title is a button in a heading.

| Key | What it does |
| --- | --- |
| Tab | Goes to the next title, or into an open part |
| Enter, Space | Opens or closes it |

## Motion

| What | Values |
| --- | --- |
| The height flows, and what stands below moves along. The arrow turns. | `move`, `ease-enter`, both ways |
| The content fades in | `popup` |
| The content fades out | `feedback-exit` |
| A press | The arrow bounces, and the title changes its colour: [Press](../../../.claude/skills/motion-design/references/specs/press.md) |
| Pressed again on its way | It turns back from where it is |
| With reduced motion | The height is there at once. Only the fade is left. |

## Good to know

- What people typed in a part is still there when they open it again.
- **The search of the browser does not find words in a closed part.**

## Checked

- 6 tests. In one desktop browser: light and dark (words 5.4 or higher), the movement step by step, the keys, right to left, reduced motion, 320px, and text at 200%. It has no brand colours, so a brand changes only its corners and font.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:accordion`, and look at it in light and dark, at 320px and 1024px or wider.
