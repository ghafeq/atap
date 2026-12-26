# RadioGroup

Status: approved on 2026-12-25. Built. "Approved" does not mean tested on devices: see [Checked](checkbox.md#checked).

One question with exactly one answer. For more answers, or for one yes or no, use [Checkbox](checkbox.md).

```tsx
<RadioGroup
  label="When suits you best?"
  direction="row"
  options={[{ value: "am", label: "Morning" }, { value: "pm", label: "Afternoon" }]}
  value={time}
  onChange={setTime}
/>
```

The page needs the same files as [Checkbox](checkbox.md).

## Props

| Prop | Values (default first) | What it does |
| --- | --- | --- |
| `label` | Words, required | The question |
| `hint` | Words | Under the question |
| `options` | `value`, `label`, `hint`, `disabled` | The answers |
| `value`, `defaultValue` | One value, or `null` for nothing yet | What is chosen |
| `onChange` | | Gives the new value |
| `direction` | column, row | `row` is for two or three short answers. It wraps when there is no room. |
| `status` with `statusLabel` | none, success, warning, danger | The result of the group |
| `required`, `disabled` | false, true | `required` adds an asterisk |
| `name` | Made for you | The name in the form |

## Rules

1. **There is no Radio alone (source: Primer).** People cannot take a choice back, so it needs others next to it.
2. **Only one circle has the focus with Tab. The arrow keys choose (source: [Radio pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)).** The browser does this.
3. **Choose nothing at first if a wrong answer matters (ours).** People do not see what is chosen for them. If one answer is right for most people and harmless, choose that one.
4. **If "none" is an answer, give it its own option (ours).** A radio cannot be emptied.
5. **Two to about seven answers (ours).** For more, use a Select.

## How it looks and moves

As the [Checkbox](checkbox.md#how-it-looks-and-moves), with a circle. The dot grows and fades in within 180ms, and the old one goes in 100ms.

## Where the examples differ, or we do

| Topic | Primer | Atlassian | shadcn/studio | Ours |
| --- | --- | --- | --- | --- |
| Radio alone | Not allowed | In a table | No | Not there |
| Answers | One part for each | A list | One part for each | A list, so nothing can be forgotten |
| Status | error, success | invalid | Many colours | success, warning, danger, always with words |
| In a card, a list or a pill | No | No | Yes | Not here. That is the Choice Card. |

Sources: Primer [Radio](https://primer.style/product/components/radio/), Atlassian [Radio](https://atlassian.design/components/radio/examples), shadcn/studio [Radio Group](https://shadcnstudio.com/docs/components/radio-group?base=base).

The checks are in the guide of [Checkbox](checkbox.md#checked).
