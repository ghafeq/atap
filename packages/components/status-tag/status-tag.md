# StatusTag

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked). The transition is the approved one of the [Button](../button/button.md#how-it-ended). "Badge" in [shadcn/studio](https://shadcnstudio.com/docs/components/badge?base=base).

How something is going, in one or two words: "Unpaid", "Checking payment", then "Paid" or "Payment failed". It is not a button, and nothing happens on a press. For a tag that people turn on and off, use [SelectableTag](../selectable-tag/selectable-tag.md). For one that people change to another tag, use [TagSelect](../tag-select/tag-select.md).

```tsx
<StatusTag status="info">Changed</StatusTag>
<StatusTag loading={checking} status={result}>{words}</StatusTag>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color`, `spacing`, `sizing`, `shape`, `border` and `motion`.

## Props

| Prop | Values (default first) |
| --- | --- |
| `children` | The words. Text only, so that they can change smoothly. |
| `status` | neutral, info, success, warning, danger |
| `size` | medium, small, large |
| `loading` | true or false. The tag is neutral then, and its circle turns. |

## Choosing

| `status` | For | Sign |
| --- | --- | --- |
| `neutral` | Nothing to do: "Draft", "Closed" | None |
| `info` | New or changed: "New", "Changed" | None |
| `loading` | Work is going on: "In review" | Turning circle |
| `success` | It is done: "Paid", "Approved" | Filled circle with a tick |
| `warning` | Someone must look: "Expires soon", "Needs a photo" | Filled triangle |
| `danger` | It failed or was refused: "Declined" | Filled octagon with an exclamation mark |

1. **The words say the status (ours).** Never "Status 3", and never only a colour.
2. **One or two words.** Explain a problem next to the tag, not in it.
3. **For a result of a press, let the Button show it.** Use a tag for the state of a thing, such as a claim or a payment.
4. **Not for topics,** such as "Travel" or "Home". Their colours have no meaning, so a green one must not look like "Paid". That part is not built.

## Size

| `size` | Height with a mouse | On touch | Text | For |
| --- | --- | --- | --- | --- |
| `small` | 20 | 20 | 12 | A dense table |
| `medium` | 24 | 24 | 12 | Almost everywhere |
| `large` | 28 | 32 | 14, on touch 16 | Next to a page title or a large value |

1. **Use one size in a table or a list (ours).**
2. **A large tag is as tall as a small button, so they can share a row (ours).** It does not react to a press, so do not let it look like the main thing there.
3. **People only read a tag,** so it needs no target of 44px on touch.

## How it changes

1. **The circle becomes the sign.** For success the ring closes and fills. For warning and danger it gives way to the filled shape.
2. **The old words leave in 100ms, then the new ones arrive.** The width flows in 240ms, and the colour in 180ms.
3. **From one result to another,** such as "Paid" to "Refund failed", the old sign and words fade out and the new ones fade in.
4. **What stands after the tag moves with it.** In a table, give it a column of its own.
5. **With reduced motion** only fades stay.

## Screen readers

A tag that has `loading`, also `loading={false}`, reads out its changes at the next pause. Without it, the tag is only text. In a long list, many tags would speak at once. Use `loading={checking || undefined}` there, which does not reliably announce the result, and announce one summary yourself, such as "3 claims reviewed".

## Different from shadcn/studio

| | shadcn/studio | Ours | Why |
| --- | --- | --- | --- |
| Corners | Pill, or rounded | 4px | [Shape](../../../.claude/skills/shape-design/references/rules.md): a tag must not look like a pill button |
| Status | A dot or a line icon | A filled sign | The same signs as in the Button |
| Change of status | None | Flows | The request |
| Selectable | Yes | [SelectableTag](../selectable-tag/selectable-tag.md) | It is a control, so it has other looks, states and a larger target |
| Link, close button, counter, avatar, gradient | Yes | No | Other jobs. Something people press needs a target of 44px on touch. |

## Checked

- 6 tests. In one desktop browser: light and dark with our brand, Berry and Lime (contrast of the words 7.0 or higher), the change to each result, right to left, reduced motion, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:status-tag` and look at the page in light and dark, at 320px and 1024px or wider.
