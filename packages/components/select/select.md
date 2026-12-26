# Select

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked). [Searching in the list](#search) is approved too. The text field around it is still a draft.

One answer out of a list that opens. It stands alone, or inside a text field. "W3C", "Primer", "Atlassian" and "shadcn/studio" are sources. "Ours" is our own choice.

```tsx
<Select label="Cover" options={[{ value: "basic", label: "Basic" }, { value: "plus", label: "Plus" }]} value={cover} onValueChange={setCover} />

<TextInput
  label="You send"
  inputMode="decimal"
  selectAfter={{ label: "Currency", options: [{ value: "usd", label: "US dollar", short: "USD" }], value: currency, onValueChange: setCurrency }}
/>
```

The page needs what [TextInput](../text-input/text-input.md) needs, and `tokens.css` from `packages/elevation`.

## When to use it

| Need | Use |
| --- | --- |
| Two to about seven answers, with room to show them | [RadioGroup](../choice/radio.md). People see all answers at once. |
| More answers, or little room | Select |
| A unit, a currency or a country code that belongs to a value | `selectBefore` or `selectAfter` of a text field |
| Yes or no | [Checkbox](../choice/checkbox.md) |
| More than one answer | [CheckboxGroup](../choice/checkbox.md), or [MultiSelect](../multi-select/multi-select.md) for a long list |
| A list that is always open | [Listbox](../listbox/listbox.md) |
| Actions, such as "Copy" and "Delete" | A menu. Not built yet. |

## Props

| Prop | Values (default first) | What it does |
| --- | --- | --- |
| `label` | Words, required | Always visible. Inside a field: only read aloud. |
| `options` | Options, or groups with a `label` and `options` | The answers |
| `value`, `defaultValue` | One value, or `null` for nothing yet | What is chosen |
| `onValueChange` | | Gives the new value |
| `placeholder` | "Choose" | Shown while nothing is chosen |
| `name` | | The name in the form |
| `disabled` | false, true | |
| `readOnly` | false, true | Only for a Select alone. Shows the answer with a quiet arrow, and the list does not open. For an answer that is fixed, such as the only country. Say why in the `hint`. |

An option has `value` and `label`, and can have `short`, `hint`, `icon` and `disabled`. **`short` is what the field shows,** such as "USD" for "US dollar".

Only for a Select alone: `hint`, `size`, `status`, `loading`, `leadingIcon`, `labelPosition`, `required`, as in [TextInput](../text-input/text-input.md#props).

## Search

For more than about ten options.

```tsx
<Select label="Country" options={countries} searchLabel="Search countries" />
```

| Prop | Default | What it does |
| --- | --- | --- |
| `searchLabel` | | Adds the search field, and names it |
| `emptyLabel` | "Nothing found" | Shown when no option fits |
| `foundLabel` | "3 found" | Read aloud after typing |

1. **It finds words anywhere,** in the label, the `short` words and the hint. Capitals and accents do not matter.
2. **The focus goes to the search field.** The arrow keys still move through the options. Home, End and Space work on the text.
3. **A letter on the closed field opens the list and starts the search.**
4. **The list keeps its width,** and stays above or under its field while people type.
5. **Not inside a text field.** There, a list is short.
6. **It is as high as its field:** small, medium or large. The options start on the same line as the words of the field.

## Inside a text field

1. **The field is the group (ours).** There is no separate InputGroup. `TextInput` and `MaskedInput` take a select before or after the text, so nothing else can end up in there.
2. **It follows its field.** Size, disabled and read-only come from the field. Read-only shows only the words.
3. **Keep the words short.** Use `short`. The select is as wide as its words, and flows to a new width.
4. **With large text on a small phone, they stand under each other.**
5. **At most one on each side.** For two values that depend on each other, use two fields.

## Rules

1. **Choose nothing at first if a wrong answer matters (ours).** If one answer is right for most people and harmless, choose that one.
2. **There is no empty option that clears it (ours).** If "none" is an answer, add it with words.
3. **Say near it why an option is off,** for example in its `hint`.
4. **A long answer stays on one line and ends in "…" (the owner, 2026-12-27),** so the field keeps its height. The open list shows every option in full, and screen readers read all of it. Put the words that matter most first.

## Keys

From the [select-only combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/) of the W3C.

| Key | Closed | Open |
| --- | --- | --- |
| Enter, Space | Opens | Chooses |
| Up, Down | Opens | Moves. It stops at the ends, and passes options that are off (ours). |
| Home, End | Opens at the first or last | Goes to the first or last |
| Page Up, Page Down | | 10 further |
| A letter | Opens at the option that starts with it | Goes there. The same letter again: the next one. |
| Tab | Goes on | Chooses what the arrow keys pointed at, and goes on |
| Escape | | Closes only the list, and changes nothing |

It opens when the pointer lets go, as [Interaction](../../../docs/design-language/interaction/rules.md) says.

## Look and motion

- **The list** lies on top with `shadow-overlay`, opens under the field, and goes above it if there is more room. It stops at `size-list-max` and scrolls.
- **Under the pointer:** `color-surface-hover`, at once. With the keys there is a focus ring too.
- **Chosen:** `color-selection`, a quiet grey, with a tick, so it does not depend on colour alone. The owner chose grey on 2026-12-25. [Everything that is chosen](../../../docs/design-language/color/rules.md#states) has this grey.

| What | Token |
| --- | --- |
| The list opens | `popup`, `ease-enter`, from `scale-enter` |
| It closes | `popup-exit`, `ease-exit` |
| With the keyboard | No motion |
| The arrow turns, the select flows to a new width | `move`, `ease-enter` |
| The words change | `feedback` |

These are the values that [Motion](../../../docs/design-language/motion/rules.md) gives for a select. The spec for a [Menu](../../../docs/design-language/motion/specs/menu.md) is still a draft. This does not approve it.

## Where shadcn/studio differs, or we do

| Topic | shadcn/studio | Ours |
| --- | --- | --- |
| Native and custom | Both | One, so that it looks and works the same everywhere |
| Looks | Ghost, coloured, with a fill | One, because every control needs a strong edge |
| A chosen option | Grey, and a tick | The same: `color-selection`, and a tick |
| Inside a field | InputGroup, made of loose parts | A prop of the field |
| In the select | Icons, flags, avatars, coloured dots | Icons, only in the list |

Sources: shadcn/studio [Select](https://shadcnstudio.com/docs/components/select?base=base) and [Input Group](https://shadcnstudio.com/docs/components/input-group?base=base).

## Not there yet

- **From Input Group:** a text button joined to a field, two inputs in one field, and a key hint such as "Tab".
- **A select in `NumberInput`.** It has buttons on both sides.
- **The browser's own "fill in this field" message.** `required` is read aloud, but your form must check it.

## Checked

- 10 tests, one of them for the search. In one desktop browser: pointer, keys, light, dark, right to left, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast, the Lime brand, reduced motion. On an iPhone, a list of our own does not look like the wheel that people know there.
- **In an older browser** without `@starting-style`, the list opens without motion.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:select`.
