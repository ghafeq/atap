# Checkbox and CheckboxGroup

Status: approved on 2026-12-25. Built. "Approved" does not mean tested on devices: see [Checked](#checked).

`Checkbox` is one yes or no. `CheckboxGroup` is one question with any number of answers. For exactly one answer, use [RadioGroup](radio.md).

```tsx
<Checkbox label={<>I accept the <a href="/terms">terms</a></>} required />

<CheckboxGroup
  label="Where do you travel?"
  allLabel="All countries"
  options={[{ value: "th", label: "Thailand" }, { value: "vn", label: "Vietnam" }]}
  value={countries}
  onChange={setCountries}
/>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color`, `spacing`, `sizing`, `shape`, `border` and `motion`.

## Props

| Prop | Checkbox | CheckboxGroup | What it does |
| --- | --- | --- | --- |
| `label` | Words, or words with a link | Words | Required. In a group, it is the question. |
| `labelHidden` | true or false | | Only where the place already says it, such as a table row |
| `hint` | Words | Words | Extra words under the label |
| `options` | | `value`, `label`, `hint`, `disabled` | The answers |
| `checked`, `defaultChecked` | true or false | | |
| `value`, `defaultValue` | | A list of values | What is chosen |
| `onChange` | The event of the `input` | All chosen values, in the order of the options | |
| `indeterminate` | true or false | By itself | Some of it is chosen |
| `allLabel` | | Words such as "All countries" | Adds a box above the others for all of them |
| `direction` | | column, row | `row` is for two or three short answers |
| `status` with `statusLabel` | none, success, warning, danger | The same | The result. The words are required with it. |
| `required`, `disabled` | true or false | The same | `required` adds an asterisk |

Everything else that an `input` accepts goes to the `input` of a Checkbox. There is no `style`.

## Rules

1. **In a group, the group has the message, never one box (source: Primer).** A Checkbox alone may have its own, such as for terms.
2. **Say yes in the label (ours).** "Send me news", not "Do not send me news". Nobody should have to think about what no tick means.
3. **Say "Choose at least one" in the hint when a group is required (ours).** Browsers and screen readers have no way to say this for a group.
4. **Never choose something for people that costs money or shares their data (ours).**
5. **The box for all has no value of its own (source: Atlassian).** It shows what the others say, and it is not sent with the form. If some are chosen, a press chooses the rest. Atlassian empties them then, and people would lose work.
6. **An answer that is off keeps its value (ours).** The box for all does not change it or count it.
7. **A checkbox waits for a Save or Send button (ours).** For something that works at once, use a switch. We have none yet.

## How it looks and moves

- **It bounces on press, and so does a radio.** Only the box or circle shrinks and springs back. The words stand still: see [Press](../../../docs/design-language/motion/specs/press.md).
- **The whole row reacts, also the hint.** It is as high as a medium button: 44px on touch, 32px with a mouse. The box is `size-mark`: 20px and 16px.
- **The tick draws itself in 240ms, and bends into the dash** when only some are chosen. It is one line the whole time, as in [Family Values](https://benji.org/family-values). Safari may switch without bending.
- **It has the thickness of our icons.**
- **The message opens its own space,** so what is below slides. It is the message of [TextInput](../text-input/text-input.md).
- **With reduced motion,** only fades stay.
- **With a status,** open boxes get its edge: 2px for an error, 1px for the others, as in [Borders](../../../docs/design-language/border/rules.md#which-part-has-which-edge). A chosen box keeps its colour.
- **In Windows high contrast,** the browser draws its own box.

## Where the examples differ, or we do

| Topic | Primer | Atlassian | shadcn/studio | Ours |
| --- | --- | --- | --- | --- |
| Message on one box | No | Yes | Colours only | Yes, but not inside a group |
| Status | error, success | invalid | Many colours | success, warning, danger, always with words |
| Sizes | One | One | Three | One. It is larger on touch. |
| Box for all | You build it | You build it | You build it | `allLabel` |
| Next to each other | Not shown | Not shown | Yes | `direction="row"` |
| Chosen words crossed out | No | No | Yes | No. That is for a task list. |
| In a card or as a chip | No | No | Yes | In a card: `variant="card"` on a CheckboxGroup. See [Choice Card](radio.md#choice-card). |

Sources: Primer [Checkbox](https://primer.style/product/components/checkbox/), Atlassian [Checkbox](https://atlassian.design/components/checkbox/examples), shadcn/studio [Checkbox](https://shadcnstudio.com/docs/components/checkbox?base=base).

## Checked

- Automatic tests, and the sample page in one desktop browser: light, dark, the test brand Lime, right to left, Tab, Space and arrow keys, reduced motion, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:choice` and look at the page in light and dark, at 320px and 1024px or wider.
