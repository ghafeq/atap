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
| `variant` | plain, card | `card`: each answer stands in its own card. See [Choice Card](#choice-card). |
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

## Choice Card

`variant="card"` puts every answer in a card with its circle. The owner chose it on 2026-12-26. CheckboxGroup takes it too.

- Use it for two to about six answers that decide a lot, not for every question.
- The whole card reacts. The circle stays, so people see that they can choose one.
- With 26rem of room the cards stand in two columns, otherwise in one. All are equally high. `direction` does nothing here.
- **One part draws every card:** `choice-card.tsx`, for both groups. A page gives only words and the address of a picture, and never its own layout.
- **Always the same order:** `picture`, `label`, `hint`, `detail`. In two columns the picture stands above the words, in one column before them.
- **In one column, a card without a `detail` is a low row,** so four answers do not fill a phone. A card with a `detail` is high, so its picture and its mark stand at the top, next to the label (the owner, 2026-12-27).
- **The `hint` uses `font-body`, not `font-body-small`** (the owner, 2026-12-27). People decide by it, and it can be a whole sentence.
- **Split long answers.** The `label` is short, such as "One leased shop". What explains it is the `hint`, such as "With equipment kept on site". In one group, all options have a hint or none.
- `picture` is decorative. The words must say the same.
- `detail` on an option is the one fact that people compare, such as "Up to £1,000,000". It is as strong as the label and stands at the bottom, so the details of a row line up.
- Chosen: grey, `color-selection`, and a 2px edge in `color-border-selected`. With an error, the other cards get a red edge, also 2px. Pressed: `color-surface-active`.

## Where the examples differ, or we do

| Topic | Primer | Atlassian | shadcn/studio | Ours |
| --- | --- | --- | --- | --- |
| Radio alone | Not allowed | In a table | No | Not there |
| Answers | One part for each | A list | One part for each | A list, so nothing can be forgotten |
| Status | error, success | invalid | Many colours | success, warning, danger, always with words |
| In a card, a list or a pill | No | No | Yes | `variant="card"` |

Sources: Primer [Radio](https://primer.style/product/components/radio/), Atlassian [Radio](https://atlassian.design/components/radio/examples), shadcn/studio [Radio Group](https://shadcnstudio.com/docs/components/radio-group?base=base).

The checks are in the guide of [Checkbox](checkbox.md#checked).
