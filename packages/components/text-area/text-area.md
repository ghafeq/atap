# TextArea

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

Several lines of text, with its label, hint and result. For one line, use [TextInput](../text-input/text-input.md).

```tsx
<TextArea label="What happened?" hint="Say when, where and what is broken." limit={200} />
```

The box, the label, the hint, the result and all states are those of TextInput, from the same code. The page needs the same styles.

## Props

| Prop | Values (default first) | What it does |
| --- | --- | --- |
| `label` | Words, required | Always visible |
| `labelPosition` | above, overlap, inset | `overlap`: small, on the top edge. `inset`: small, inside, above the text. |
| `hint` | Words | Under the field. It stays when there is a result. |
| `size` | medium, small, large | The space around the text |
| `rows` | 3 or more | How many lines it starts with |
| `resize` | auto, drag, none | `auto`: it grows with the text. `drag`: people pull its corner. `none`: it keeps its height, and the text scrolls. |
| `maxRows` | 10 | With `auto`: how far it grows before the text scrolls |
| `limit` | A number | Counts the characters that are left |
| `limitLabel` | A function | The words of the count, for another language. It gets a number below 0 when there are too many. |
| `leadingIcon` | One of our icon names | At the first line |
| `status` with `statusLabel` | none, success, warning, danger | As in TextInput |
| `loading` with `loadingLabel` | true or false | As in TextInput |
| `required`, `disabled`, `readOnly` | false, true | `required` adds an asterisk |

Everything else that a `textarea` accepts goes to it, such as `value`, `onChange`, `name` and `ref`. There is no `style`, and no `maxLength`: see below.

## Rules

1. **Start with at least three lines (ours).** See [Sizing](../../../.claude/skills/sizing-design/references/rules.md). It shows that a longer answer is welcome.
2. **Prefer `auto` (ours).** People see all of their text. Use `none` only where the page must not move.
3. **An overlapping label or one inside is only for a short label (ours).** It stays on one line and is cut off if it does not fit. Use one position in a form.
4. **Pass `status` from the start, also when it is `undefined` (ours).** The field then keeps a place for the sign, and the text does not break in another way when it comes.
5. **A button to send stands below, on the left (ours).** It is a normal [Button](../button/button.md).

## The count

1. **Too many characters are kept (ours).** `maxLength` would cut off pasted text without a word. Here the field gets the red edge and says "9 characters too many", so people decide what to leave out. The browser does not send the form then.
2. **It counts as people do (ours):** an emoji of one sign is one character, and so is a new line. Your server must count in the same way.
3. **A screen reader hears it after a pause of one second,** and only in the last fifth or when there are too many.
4. **Its digits do not move,** because they change with every key.

## Motion

- With `auto`, the field opens for a new line in `motion-duration-move`. The text itself is never cut or moved. At another width of the page, it changes at once.
- With reduced motion, it grows at once.
- The sign and the words of the result move as in TextInput.

## Where shadcn studio differs

| Example there | Ours |
| --- | --- |
| Default, label, helper text, required, invalid, read-only, disabled | Yes |
| Sizes, start icon, overlapping label, inset label | Yes |
| Auto growing, no resize, characters left, with a button | Yes |
| Filled, coloured border and ring | No. Every control has a strong edge, and only an error colours it. |
| Floating label | No. While the field is empty, it looks like an answer. |
| End icon | No. That is the place of the sign of the result. |
| Hint at the right, "Optional field" beside the label | No. The hint always stands below, on the left. |

Source: shadcn studio [Textarea](https://shadcnstudio.com/docs/components/textarea?base=base).

## Checked

- 9 tests, and the sample page in one desktop browser: light, dark, right to left, 320px, text at 200%, reduced motion, growing and shrinking, the form.
- **Not checked:** pulling the corner by hand, the test brand Lime, a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:text-area` and look at the page in light and dark, at 320px and 1024px or wider.
