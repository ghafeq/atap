# MultiSelect

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

Any number of answers out of a list that opens. They stand in the field as tags. "W3C" and "shadcn/studio" are sources. "Ours" is our own choice.

```tsx
<MultiSelect
  label="Countries you travel to"
  options={countries}
  searchLabel="Search countries"
  clearLabel="Clear all countries"
  value={chosen}
  onValueChange={setChosen}
/>
```

The page needs what [Select](../select/select.md) needs.

## When to use it

| Need | Use |
| --- | --- |
| Up to about seven options, with room to show them | [CheckboxGroup](../choice/checkbox.md) |
| More options, or little room | MultiSelect |
| Many options that people should see and compare | [Listbox](../listbox/listbox.md) with `multiple` |
| One answer | [Select](../select/select.md) |

## Props

| Prop | Values (default first) | What it does |
| --- | --- | --- |
| `label` | Words, required | Always visible |
| `options` | As in [Select](../select/select.md#props) | The options, also in groups |
| `value`, `defaultValue` | A list of values | What is chosen |
| `onValueChange` | | Gives all chosen values. The newest is the last. |
| `searchLabel`, `emptyLabel`, `foundLabel` | | Search, as in [Select](../select/select.md#search) |
| `clearLabel` | | Adds a button that removes all answers, and names it |
| `removeLabel` | "Remove Spain" | The name of the cross on a tag |
| `placeholder` | "Choose" | Shown while nothing is chosen |
| `name` | | The form sends one entry for each answer, all with this name |

Also `hint`, `size`, `status`, `loading`, `leadingIcon`, `labelPosition`, `required` and `disabled`, as in [TextInput](../text-input/text-input.md#props).

## Rules

1. **The list stays open while people choose (W3C).** Escape, Tab or a press outside closes it.
2. **The field keeps its height (ours).** Tags that do not fit are counted: "+3". So an open list never moves away from the pointer. With very large text in a small field, there is only the number.
3. **An option that is off keeps its state.** If it is chosen, its tag has no cross, and "clear all" leaves it.
4. **Tab does not stop at every cross (ours).** Backspace removes the last answer, and the list removes any of them. A screen reader hears all answers from the field itself.

## Keys

As in [Select](../select/select.md#keys), with these differences:

| Key | Closed | Open |
| --- | --- | --- |
| Enter | Opens | Adds or removes the option |
| Space | Opens | The same. In the search field, it types a space. |
| Backspace, Delete | Removes the last answer | In the search field, removes text |
| Tab | Goes on | Closes the list and changes nothing |

## Look and motion

- **In the list,** each option has the box of the [Checkbox](../choice/checkbox.md). There is no grey fill as in Select, because many grey rows would look like one block.
- **Tags:** `size-tag`, `radius-detail` and `color-status-neutral-soft`. The cross is an [IconButton](../button/button.md). On touch, it is as high as a small control.

| What | Token |
| --- | --- |
| A tag comes | `popup`, `ease-enter`, from `scale-enter` |
| The others glide into the place of one that goes | `move`, `ease-enter` |
| The list | As in Select |

## Where shadcn/studio differs

| Topic | shadcn/studio | Ours |
| --- | --- | --- |
| Chosen options | Leave the list | Stay in it with a tick, so people can take them back there |
| Many tags | The field grows | The field counts them |
| Search | In the field, between the tags | In the list, the same as in Select |

Source: shadcn/studio [Select](https://shadcnstudio.com/docs/components/select?base=base), "Multiselect".

## Not there yet

- "Select all", a highest number of answers, and adding an answer that is not in the list.

## Checked

- 5 tests. In one desktop browser: pointer, search, light, dark, right to left, 320px, text at 200%, and a form.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast, the Lime brand.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:select-types`.
