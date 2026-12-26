# SelectableTag

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked). "Selectable" in [shadcn/studio](https://shadcnstudio.com/docs/components/badge?base=base).

A tag that people turn on and off, such as a filter above a list. More than one can be on. It is a real checkbox, so forms, the keyboard and screen readers know it.

```tsx
<Row role="group" aria-label="Show claims about">
  <SelectableTag checked={travel} onChange={(event) => setTravel(event.target.checked)}>Travel</SelectableTag>
  <SelectableTag name="topic" value="home" defaultChecked>Home</SelectableTag>
</Row>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color`, `spacing`, `sizing`, `shape`, `border` and `motion`.

## Props

| Prop | Values (default first) |
| --- | --- |
| `children` | The words, text only |
| `size` | medium, small, large. As high as a [StatusTag](../status-tag/status-tag.md#size) of that size. |
| `checked` with `onChange`, or `defaultChecked` | false, true |
| `disabled` | false, true |

Everything else that a checkbox accepts works too, such as `name`, `value` and `ref`. There is no `style`.

## Choosing

| For | Use |
| --- | --- |
| Filters and topics, where the result shows at once | SelectableTag |
| Answers in a form, or words that need a hint | [CheckboxGroup](../choice/checkbox.md) |
| One of a few | [RadioGroup](../choice/radio.md) |
| To say how something is going | [StatusTag](../status-tag/status-tag.md) |

## Rules

1. **Give the group a name (ours),** with `role="group"` and `aria-label`, or a visible label.
2. **Keep the words the same when it is on (ours).** The tick says that it is on, so colour is never the only sign.
3. **Say what changed (ours),** such as "2 of 6 claims" in a part with `role="status"`.
4. **With none on, show everything (ours).** An empty list looks like an error.
5. **What people press is larger than what they see (ours).** It is 32px high with a mouse and 44px on touch, in every size. So rows of tags stand further apart on touch.

## Motion

- **The tick opens its own room and draws itself** in 240ms, and the width flows. The tags after it move along. Pressed again halfway, it goes on from where it is.
- **It bounces on press,** as a Button: see [Press](../../../.claude/skills/motion-design/references/specs/press.md).
- **With reduced motion** the room is there at once, and only fades stay.

## Looks

| | Fill | Edge | Words |
| --- | --- | --- | --- |
| Off | `color-input` | `color-border-strong` | `color-text-primary` |
| On | `color-selection` | `color-border-selected` | `color-text-selected` |

It always has an edge and a StatusTag never has one, so people can see which one reacts.

## Checked

- 5 tests. In one desktop browser: light and dark with our brand, Berry and Lime (words 6.9 or higher, edge 4.9 or higher), the Space key and focus ring, right to left, reduced motion, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:status-tag` and look at sections F and G in light and dark, at 320px and 1024px or wider.
