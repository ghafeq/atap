# Listbox

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

A list that is always open, for one answer or more, with or without groups. "W3C" and "shadcn/studio" are sources. "Ours" is our own choice.

```tsx
<Listbox
  label="Languages you speak"
  multiple
  options={[
    { label: "European languages", options: [{ value: "en", label: "English" }, { value: "fr", label: "French" }] },
    { label: "Asian languages", options: [{ value: "hi", label: "Hindi" }] },
  ]}
  value={languages}
  onValueChange={setLanguages}
/>
```

The page needs what [Select](../select/select.md) needs.

## When to use it

| Need | Use |
| --- | --- |
| Up to about seven options | [RadioGroup](../choice/radio.md) or [CheckboxGroup](../choice/checkbox.md) |
| More, and people should see and compare them | Listbox |
| More, and little room | [Select](../select/select.md) or [MultiSelect](../multi-select/multi-select.md) |

## Props

| Prop | Values (default first) | What it does |
| --- | --- | --- |
| `label` | Words, required | Always visible |
| `options` | As in [Select](../select/select.md#props) | The options, also in groups |
| `multiple` | false, true | More than one answer |
| `value`, `defaultValue`, `onValueChange` | One value, or a list with `multiple` | What is chosen |
| `name` | | The name in the form |

Also `hint`, `status`, `loading`, `required` and `disabled`, as in [TextInput](../text-input/text-input.md#props).

## Rules

1. **The arrow keys only move (ours).** Enter or Space chooses. So nobody changes an answer while looking around.
2. **It scrolls at `size-list-max`.** Part of an option at the end shows that there is more.
3. **A result shows below it, in words.** There is no icon next to the list, because it would make the list narrower. An error also has the thicker red edge.

## Keys

| Key | What it does |
| --- | --- |
| Tab | Goes to the list, and then past it |
| Up, Down | Moves. It stops at the ends, and passes options that are off. |
| Home, End | The first or last |
| Page Up, Page Down | 10 further |
| A letter | Goes to the option that starts with it |
| Enter, Space | Chooses. With `multiple`, adds or removes. |

## Look

The options are those of Select and MultiSelect: a grey fill with a tick for one answer, and a checkbox for more. The edge and the label are those of a text field. Nothing moves except the tick.

Source: shadcn/studio [Select](https://shadcnstudio.com/docs/components/select?base=base), "Listbox with option groups". It shows chosen options with a grey fill only. We add the tick or the box, so it does not depend on colour alone.

## Checked

- 5 tests. In one desktop browser: pointer, keys, light, dark, right to left and 320px.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast, the Lime brand.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:select-types`.
