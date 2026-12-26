# DatePicker and DateInput

Status: **approved on 2026-12-25.** Built. "Approved" does not mean tested on every device: see [Checked](#checked). The text field that DateInput is built on is still a draft.

A date in a form. "Owner" is what the owner of the design system asked for. "W3C" is the [date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/). "Ours" is our own choice.

```tsx
<DatePicker label="Start of your cover" value={start} onValueChange={setStart} min="2026-12-25" />

<DatePicker label="Your trip" range value={trip} onValueChange={setTrip} />

<DateInput label="Date of birth" value={born} onValueChange={(day, problem) => setBorn(day)} max="2026-12-25" />
```

The page needs what [Calendar](../calendar/calendar.md) and [Select](../select/select.md) need.

## Which one

| Need | Use |
| --- | --- |
| A day soon, where the weekday matters, such as the start of a cover | DatePicker |
| A first and a last day | DatePicker with `range` |
| A day people know by heart or copy, such as a date on a letter | DateInput |
| A day far away, such as a date of birth | DateInput. The calendar only goes month by month. |

## Built from

| Part | Comes from |
| --- | --- |
| The field that opens | The look of [Select](../select/select.md), with `calendar` as its icon |
| The field to type in | [MaskedInput](../text-input/text-input.md), with a real [IconButton](../button/button.md) |
| The calendar | [Calendar](../calendar/calendar.md) |
| The surface and its motion | `../shared/popup.css`, which Select uses too |

## Props

Both take `label`, `labelPosition`, `hint`, `size`, `status`, `loading`, `required`, `disabled` and `name`, as [TextInput](../text-input/text-input.md#props), and `min`, `max`, `unavailable`, `freeDays`, `legend`, `marks`, `locale`, `weekStart`, `defaultMonth`, `today` and `words`, as [Calendar](../calendar/calendar.md#props).

| DatePicker | What it does |
| --- | --- |
| `range` | A first and a last day |
| `value`, `defaultValue` | A day such as `"2026-12-25"`, or `{ from, to }` with `range`, or `null` |
| `onValueChange` | Gives the new value. With `range` only once, when both days are chosen. |
| `placeholder` | Default: "Pick a date", or "Pick the first and last day" |

| DateInput | What it does |
| --- | --- |
| `value`, `defaultValue` | A day, or `null` |
| `onValueChange(day, problem)` | The day, or `null` with the reason: `incomplete`, `impossible`, `early`, `late` or `unavailable` |
| `problemLabels` | Your own words for these. The defaults are English. |
| `calendarLabel` | The name of the button. Default: "Open the calendar". |
| `clearLabel`, `characters`, `readOnly` | As in TextInput |

**The form gets** `2026-12-25`, or `2026-12-14/2026-12-17` for a range (ISO 8601). If a typed date is wrong, it gets nothing, so the form must check `problem`.

## Where the calendar opens

1. **It grows out of the exact point that people press (owner).** With a wide field, it also stands under that point, but never past the ends of the field.
2. **Above the field** if there is more room there. On a small phone it is as wide as the window allows.
3. **With the keyboard,** it stands at the start of the field, without motion.

| Moment | Tokens |
| --- | --- |
| Opens | `popup`, `ease-enter`, from `scale-enter` |
| Closes | `popup-exit`, `ease-exit` |
| Reduced motion | Only fades |

It starts at 95% of its size, as [Motion](../../../.claude/skills/motion-design/references/rules.md) asks for a surface this large.

## Choosing

1. **A day closes the calendar,** and the focus goes back to where people were.
2. **A range closes it after the last day (ours).** In between, the field shows "14 Dec 2026 –". If people leave then, the old range stays.
3. **It opens in the month of the value.** Without one: this month, or the nearest one with days that can be chosen.

## Typing

1. **The order follows the language:** `DD/MM/YYYY`, `MM/DD/YYYY`, or `TT.MM.JJJJ` in German. What is still open stays visible.
2. **"5/3/2027" works (ours).** The zeros come by themselves. A pasted `2026-12-25` works too, but not a year with two digits.
3. **A problem shows when people leave the field, not while they type (ours).** It goes away as soon as it is solved. A `status` of your own comes first.

## Keys

| Key | What it does |
| --- | --- |
| Enter, Space or Arrow down on DatePicker, Enter or Space on the button of DateInput | Opens the calendar, with the focus on the chosen day |
| Alt and Arrow down in DateInput | The same |
| Escape | Closes only the calendar |
| Tab past the end | Closes it and goes on |

In the calendar, the [keys of Calendar](../calendar/calendar.md#keys) work.

## Not there yet

- Ready-made ranges, such as "Last 30 days"
- A quick way to another year
- Two months next to each other
- A button that empties DatePicker
- A time

## Checked

- 10 tests. In one desktop browser: mouse, keys, typing, light, dark, right to left, 320px, text at 200%.
- **Known limit:** at 320px with text at 200%, the placeholder of DateInput is cut off, and the calendar scrolls.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast, the Lime brand, reduced motion.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:date-picker`.
