# TextInput

Status: approved on 2026-12-25, with NumberInput, MaskedInput and PasswordInput. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

One line of text, with its label, hint and result.

| Component | Use it for |
| --- | --- |
| `TextInput` | Text, email, search, phone, web address. With `copyLabel`: a value to copy. |
| `NumberInput` | A number that people change by a few steps, or type |
| `MaskedInput` | Text with a fixed form, such as a policy number. For a date, use [DateInput](../date-picker/date-picker.md) |
| `PasswordInput` | A password. With `rules`: a new one, with its strength. |

```tsx
<TextInput
  label="User name"
  hint="At least 4 letters."
  loading={checking}
  loadingLabel="Checking the name"
  status={result?.status}
  statusLabel={result?.words}
/>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color`, `spacing`, `sizing`, `shape`, `border`, `elevation` and `motion`. `NumberInput` uses `Roll` from `packages/motion`, so the project needs one React for both: with Vite, `resolve.dedupe`. The project serves `packages/icon/icons.svg` as `/icons.svg`.

## Props

| Prop | Values (default first) | What it does |
| --- | --- | --- |
| `label` | Words, required | Always visible |
| `hint` | Words | Under the field. It stays when there is a result. |
| `labelPosition` | above, overlap | `overlap`: small, on the top edge |
| `type` | text, email, search, tel, url | |
| `size` | medium, small, large | As high as a button of the same size |
| `status` with `statusLabel` | none, success, warning, danger | The result. The words are required with it. |
| `loading` with `loadingLabel` | true or false | The value is being checked. The words are required with it. |
| `leadingIcon` | One of our icon names | What the field is for |
| `prefix`, `suffix` | Short text | Fixed text before, after, or both, such as "$" and "USD" |
| `selectBefore`, `selectAfter` | A [Select](../select/select.md#inside-a-text-field) | Inside the field, such as a country code or a currency. Not for `NumberInput` and `PasswordInput`. |
| `clearLabel` | Words such as "Clear the search" | Adds a filled cross that empties the field |
| `monospaced` | false, true | Every character has the same width |
| `characters` | A number up to 20 | The field starts that wide and grows with the text |
| `copyLabel` | Words such as "Copy the link" | Adds a copy button, only with `readOnly` |
| `required`, `disabled`, `readOnly` | false, true | `required` adds an asterisk |

Everything else that an `input` accepts goes to the `input`, such as `value`, `onChange`, `name`, `autoComplete` and `ref`. There is no `style`.

## Choosing

1. **Say the format in the hint, not in the placeholder (source: Primer).** A placeholder goes away when people type.
   - Atap also shows an example in every empty field except amounts and NumberInput, always with "e.g." before it, so nobody takes it for an answer (the owner, 2026-12-26). What people must know stays in the hint.
2. **Set `autoComplete` where you can (ours).** People then do not type what the browser knows.
3. **Explain the asterisk once at the top of the form (source: Atlassian):** "Required fields are marked with an asterisk *".
4. **Read-only is for a value that people may copy. Disabled is for one that does not count now.** Say near it why.

5. **Use `monospaced` only where each character matters,** such as a policy number. Not for amounts, see [Typography](../../../docs/design-language/typography/rules.md).

## The other fields

They take the same props, except where the table says so.

### NumberInput

`value` is a number or `null`. Also: `onValueChange`, `min`, `max`, `step`, `decimals`, `locale`, `buttons`, `decreaseLabel`, `increaseLabel`, `decreaseTip`, `increaseTip`. No prefix, suffix or clear button.

| `buttons` | Looks like | Use it for |
| --- | --- | --- |
| `around` (default) | Minus, the number in the middle, plus | A short field |
| `end` | The number at the start, then minus and plus next to each other | A field that fills its column. The two buttons stay close, and the number starts on the same line as the fields above and below. Atap uses it for the number of employees (the owner, 2026-12-27). |

**The tooltip only names the action,** such as "Remove" and "Add" (the owner, 2026-12-27). The field already says what it counts. Screen readers still get the whole label, "Remove one employee".

1. **The buttons and the arrow keys stop at `min` and `max`. A typed number does not change (ours).** Show an error instead, so nobody sends a number they did not type.
2. **Tab skips the two buttons.** The arrow keys do the same. Page Up and Page Down take 10 steps.
3. **Numbers follow the language,** such as "1.250,5" in German. A form gets the plain number.
4. **Not for a policy number, a postcode or a phone number.** Nobody adds 1 to them.

### MaskedInput

`logo` is a small [Logo](../icon/logo.tsx) before the text, such as the brand of a card. Give `null` while it is not known yet: its place is closed, and opens from the start when the logo comes (the owner, 2026-12-27). It moves as the sign of an error does at the end. It is decorative, so also say it in words.

`mask`: `0` is a digit, `A` a letter, `*` either. The rest is put in for people. `value` and `onValueChange` have only what they typed. A form gets the text as shown.

1. **Give a `placeholder` as long as the mask,** such as "DD/MM/YYYY". What is still open stays visible. An example must start with "e.g.", or it looks like a real value. It goes away when people type.
2. **No fixed letters or digits in the mask.** "+1" belongs in `prefix`.
3. **When the first signs decide the form, give a function.** It gets the text and gives the mask. A card number needs it: a mask that changes only on the next render would cut off a longer number that people paste.
4. **Only when every answer has this form (ours).** Phone numbers differ between countries.
5. **It always reads from left to right.**

### PasswordInput

Also: `autoComplete` (required), `rules`, `strengthLabels`, `showLabel`, `hideLabel`. No prefix, suffix or clear button.

1. **The eye shows and hides it.** It is hidden again before the form is sent.
2. **People can paste, and password managers work** ([Sign-in](../../../docs/design-language/layout/page-layouts.md#sign-in)).
3. **`rules` is only for a new password.** The bar has one part for each rule. All met is strong, more than half is medium.
4. **The bar counts your rules. It does not know if a password is easy to guess.** Length helps more than special characters, so check on the server for known, leaked passwords too.
5. **Rules that are not met yet are empty circles, not crosses (ours).** Nothing is wrong while people are still typing.

### Copy

The button opens to say "Copied" for 2 seconds. If the browser does not allow it, the text is selected and the words say what to press.

### Overlapping label

1. **Only for a short label.** It stays on one line and is cut off if it does not fit.
2. **With a mouse, prefer `large` (ours).** In a field of 32px the label stands close to the text.
3. **Use one position in a form.**

## The result

| `status` | Means | Edge | Announced |
| --- | --- | --- | --- |
| `danger` | It is wrong | 2px, and nothing moves | At once (`role="alert"`) |
| `warning` | It is allowed, but look again | As usual | At the next pause (`role="status"`) |
| `success` | It was checked, and it is right | As usual | At the next pause |

1. **Check when people leave the field, or after a pause in the typing (source: Atlassian for leaving; the pause is ours).** Not at each letter.
2. **Take the result away when the text changes (ours).** It is no longer true.
3. **Say what is wrong and what to do.** "Enter an email with an @", not "Invalid".
4. **Use success only where people wonder (ours),** such as a free user name. A form full of green says nothing.
5. **People can go on typing while it is being checked (ours).**

## Under the pointer

Only shared tokens, none made for this field. The change fades in `motion-duration-feedback` with `motion-ease-enter`.

| Part | Token |
| --- | --- |
| Fill of the field | `color-input` to `color-input-hover` |
| Edge of the field | `color-border-strong` to `color-border-strong-hover` |
| Clear, eye, copy and calendar: icon | `color-icon-secondary` to `color-icon-primary` |
| The same: fill | No fill to `color-surface-hover`, then `color-surface-active` while pressed |
| Minus and plus | No fill to `color-surface-hover`, then `color-surface-active` while pressed |

No hover with an error, read-only or disabled, and none on touch.

### The buttons in the field

Clear, the eye and the calendar of [DateInput](../date-picker/date-picker.md) are a real [IconButton](../button/button.md): `ghost`, `small`, and `medium` in a large field. So hover, press, focus and tooltip come from there. Only two things differ: the icon is grey, not teal, because it is not the main thing here, and the focus ring lies inside.

Copy has the same look, but a button of its own, because it opens to say "Copied". Minus and plus are a part of the edge of the field.

### Tooltips

Clear, copy, the eye, minus and plus show their name in a [Tooltip](../tooltip/tooltip.md), as an IconButton does. Nothing to set: it shows the same words that a screen reader reads, such as `clearLabel`.

1. **Write what the button does here.** "Clear the search", not "Clear".
2. **On touch nobody sees it.** The icon must be clear by itself.
3. **None in a disabled field,** because its buttons do nothing.
4. **Minus and plus show it only to the pointer.** Tab skips them.

## Motion

The source for all of it is [Family Values](https://benji.org/family-values): what continues stays on the screen.

1. **The line under the field opens in 240ms,** so what is below slides and does not jump.
2. **The circle in the field becomes the sign of the result.** It is the mark of the [Loader](../loader/loader.md). It stands before the suffix and the clear button, so they do not move.
3. **The old words leave first, then the new ones arrive.** Screen readers get the new ones at once.
4. **With reduced motion** the space opens at once, and only fades stay.
5. **Minus and plus bounce on press.** Only the sign, because the button is a fixed part of the field: see [Press](../../../docs/design-language/motion/specs/press.md).
6. **Only the digits that change move,** up when the number goes up, down when it goes down (source: [Number subtle change](https://transitions.dev/detail.html?t=number-subtle-change)). It is our [Roll](../../../docs/design-language/motion/usage/roll.md), slower and with less travel:

   | | transitions.dev | Roll | Here |
   | --- | --- | --- | --- |
   | Time | 455ms | 120ms, out 100ms | 240ms, `motion-duration-move` |
   | Travel | 0.14em, about 2px | 8px in, 4px out | 4px, `motion-distance-exit` |
   | Blur | 0.042em, under 1px | 2px | 2px, `motion-blur-swap` |
   | A longer number | All digits fade in | The others glide | As Roll |

   The owner chose 240ms on 2026-12-25. Only minus and plus do this. Typing and the arrow keys change it at once, as the rules of Roll say. With reduced motion it always changes at once.

## Width

1. **There is no fixed width.** The field fills its place, and the parent decides how wide that is.
2. **Use `characters` when the length is known,** such as a postcode. The width then hints at the answer, and longer text still fits, up to the width of its place.
3. **In a browser without `field-sizing`, the field does not grow.** It keeps the width of `characters`.

## Where Primer and Atlassian differ, or we do

| Topic | Primer | Atlassian | Ours |
| --- | --- | --- | --- |
| Label | A separate part | A separate part | Built in and required |
| Status | error, success | invalid | success, warning, danger |
| Hint with an error | Stays | Replaced by the error | Stays, because the format helps to repair it |
| Size | small, medium, large | default, compact | As Primer |
| Width | By its content, or `block` | A maximum in pixels | Fills its place, or `characters` |
| Loading | Spinner in the field, words optional | None | Spinner in the field, and words under it |
| Monospaced | Yes | Yes | Yes |
| Read-only | Not found | Yes | Yes |
| Number, mask, password | Not in this component | Not in this component | Components of their own |
| Looks | One | standard, subtle, none | One, because every control needs a strong edge |

Sources: Primer [TextInput](https://primer.style/product/components/text-input/). Atlassian [Text field](https://atlassian.design/components/textfield/examples). For the number, password, strength and overlapping label: shadcn studio [Input](https://shadcnstudio.com/docs/components/input?base=base) and [Input Mask](https://shadcnstudio.com/docs/components/input-mask?base=base).

## Decided with this component

By the owner on 2026-12-25:

- **No coloured edge for success and warning.** Only an error has one. See [Borders](../../../docs/design-language/border/rules.md#which-part-has-which-edge).
- **A lighter edge and an orange warning, in light mode only.** These tokens are shared, so every component has them.

  | Token | Before | Now | Contrast on white |
  | --- | --- | --- | --- |
  | `color-border-strong` | Gray 60 | Gray 50 | 3.3, needs 3 |
  | `color-border-strong-hover` | Gray 70 | Gray 60 | 5.0, needs 3 |
  | `color-icon-warning` | Yellow 60 | Orange 50 | 3.3, needs 3 |
  | `color-text-warning` | Yellow 70 | Orange 70 | At least 4.5 on all our backgrounds |

  The preview had Orange 60 for the text. That is strong enough on white, but not on a hovered row or button (3.5 to 4.1), so it is one step darker.
- **`error` has an exclamation mark, not a cross,** in every component. The cross is for closing and emptying.

## Not there yet

- **A character count.** [TextArea](../text-area/text-area.md) has one.
- **Holding a number button** does not repeat the step.
- Not included: several values in one field (Primer's tokens).

## Checked

- Automatic tests, and the sample page in one desktop browser: light, dark, right to left, focus ring, 320px, and text at 200%.
- The tooltips: pointer, Tab and Escape, light, dark, right to left.
- The moving digits: stopped halfway, a longer number, fast clicks, right to left, reduced motion on the page.
- The test brand Lime and reduced motion were checked on the first version only, before the number, masked, password and copy parts.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:text-input` and look at the page in light and dark, at 320px and 1024px or wider.
