# Calendar

Status: **approved on 2026-12-25.** So is the calmer range, with solid ends and a pale middle. Built. "Approved" does not mean tested on every device: see [Checked](#checked). The first part of the Date Picker.

One month, to choose a day, or a first and a last day. "Video" is the [holiday calendar on Threads](https://www.threads.com/share/Dtg7GQDnz). "Transitions" is [Date picker on transitions.dev](https://transitions.dev/detail.html?t=date-picker). "Ours" is our own choice.

```tsx
<Calendar label="Start of your cover" value={start} onValueChange={setStart} min="2026-12-25" />

<Calendar label="Your leave" range value={leave} onValueChange={setLeave} freeDays={freeDays} />
```

The page needs `tokens.css` from color, spacing, sizing, shape, border, elevation and motion, `styles.css` from typography, and `/icons.svg`.

## Props

| Prop | Values (default first) | What it does |
| --- | --- | --- |
| `label` | Words, required | What the date is for. Read aloud. |
| `range` | false, true | A first and a last day |
| `value`, `defaultValue` | A day, or `{ from, to }` with `range`, or `null` | What is chosen |
| `onValueChange` | | Gives the new value. With `range` also after the first day, with `to: null`. |
| `min`, `max` | A day | The first and the last day that people can choose |
| `unavailable` | `(day) => boolean` | Days that are off |
| `freeDays` | `(day) => boolean` | Weekends and holidays. See below. |
| `legend` | `[{ kind: "public", label: "Public holiday" }]` | The kinds of days that get a dot |
| `marks` | `(day) => [{ kind: "public", name: "Christmas" }]` | What is special about a day |
| `locale`, `weekStart` | Of the browser, and usual for the language | The language, and the first day of the week (0 is Sunday) |
| `defaultMonth`, `today` | | The month that shows first, and today |
| `words` | English | Our words. `pickFirst` and `pickLast` are seen below a range, the others are only read aloud. |

**A day is text, such as `"2026-12-25"` (ours).** A `Date` has a time and a time zone, and those can shift it to the day before.

## Free days

From the video. With `range` and `freeDays`, a grey shape grows from the choice to the free days that touch it. In light it has the same grey as the chosen days. The solid ends show where the choice stops, and the line below says it in words. `stretch(range, freeDays)` gives the numbers for your own sentence:

```ts
stretch({ from: "2026-12-28", to: "2026-12-31" }, freeDays);
// { from: "2026-12-25", to: "2027-01-03", days: 10, spent: 4 }
```

Say it in words too, such as "10 days off". The colour alone does not explain it.

## Dots, tooltips and the legend

The owner chose these on 2026-12-25, instead of a list of names.

1. **One dot for each kind,** below the number, in the order of the legend. A day can have several.
2. **The tooltip only gives the name,** such as "Christmas". The owner chose this on 2026-12-25. The legend gives the kind, and a screen reader reads both with the day.
3. **The legend always shows every kind (ours),** also if this month has none, so the calendar keeps its height.
4. **The place in the legend decides the colour (ours):** `color-chart-2` to `color-chart-8`, so at most seven kinds. `color-chart-1` is teal, as a chosen day. Try to stay below five.
5. **On a solid day the dots are white** (dark in dark mode), because no other colour can be seen well there.
6. **On a phone nobody sees a tooltip.** The legend still gives the kind. If the name matters, show it next to the calendar after people choose the day.
7. **A dot does not make a day free.** That is `freeDays`.

## How a range is chosen

1. **Two presses, in any order.** A third press starts again. After the first, a pale shape shows the range up to the pointer.
2. **With a mouse, drag from one day to another.**
3. **Drag a chosen range to move it (video).** It keeps its length, follows day by day, and is saved on release. Escape puts it back.
4. **A drag is never needed.** Two presses do the same.
5. **A range can go across days that are off, but not start or end there.** Check it if that is not allowed.
6. **A line below the days says the range and its length,** such as "14 – 17 Dec · 4 days", or what to do next. It follows the pointer. A screen reader only hears what was chosen.

## Keys

From the [date grid](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) of the W3C.

| Key | Goes to |
| --- | --- |
| Arrows | The day or week before or after |
| Home, End | The first or last day of the week |
| Page Up, Page Down | The month before or after. With Shift: the year. |
| Enter, Space | Chooses |

## Look

| Part | Token |
| --- | --- |
| One day, and the first and last day of a range | `color-control-checked`, with `color-control-mark` |
| The days between, and the range up to the pointer | `color-selection`, with the usual numbers, so another month stays quieter |
| Free days that touch it | `color-surface-1`. It cannot be seen if the calendar stands on a card of that colour. Use the page, `color-surface-2` or a popup. |
| Today | An edge in `color-border-brand`. No edge while it is chosen. |
| Corners | `radius-round`: a day and the ends of a range are pills, also where the shape goes inwards. The owner chose this on 2026-12-25. |
| The arrows | [`IconButton`](../button/button.md), `ghost` with `shape="pill"` |
| A day | `size-control-medium` high, 40px wide with a mouse, 41px on a 320px phone |

- **Only the ends are solid.** The owner chose this on 2026-12-25, after a review: a long range was the heaviest thing on the page, and its ends were hard to find. The video has one solid shape.
- **The chosen days are one shape over all weeks (video).** It is two shapes where the weeks do not touch.
- **Always six weeks (ours),** so nothing below the days jumps when the month changes.
- **With very large text on a small phone,** the numbers get smaller and a weekday is one letter.

## Motion

| What happens | Motion | Source |
| --- | --- | --- |
| Any day is pressed | It shrinks to `scale-press-small` and bounces back: [Press](../../../docs/design-language/motion/specs/press.md). Also after a very quick click. | Owner |
| Another day, or a range that moves | The solid pills slide there, and the pale shape goes with them: `move`, `ease-enter` | Video |
| The last day is chosen | Its pill grows from `scale-pop`. The first pill stays, also if it becomes the last day. | Ours |
| The first choice | It grows from `scale-pop`: `move`, `ease-enter` | Transitions |
| The range up to the pointer | `feedback` | Ours |
| Another month | It slides `distance-enter` with a small blur: `popup`, and `popup-exit` for the old one | Transitions |
| Anything with the keyboard | None | [Motion](../../../docs/design-language/motion/rules.md) |

- **Each number changes colour exactly where a solid pill passes over it.** A pill is a layer with the same numbers in the other colour, and `region.ts` cuts it out.
- **Only the pressed day bounces, never the shape.** A liquid shape with drops and a wobble was tried on 2026-12-25, and the owner took it out.
- **Every movement can be interrupted.** The next one starts from what people see.
- **Transitions slides 24px in 250ms.** We have no tokens for that, so ours is 8px in 180ms.
- **With reduced motion,** the shape is just there, and months only fade.

## Not there yet

- Two months next to each other
- A quick way to a year far away, such as a date of birth. Use [DateInput](../date-picker/date-picker.md) for that.
- A swipe to the next month

## Checked

- **Known limit:** at 320px with text at 200%, the numbers touch each other if the calendar also stands in a card with padding. Without the card they fit.
- **Contrast of the dots:** 3.03 or higher on the page, on a menu surface, on the pale shape and on the grey one, light and dark.
- 11 tests. In one desktop browser: mouse, drag, keys, light, dark, right to left, 320px, text at 200%, reduced motion.
- **Not checked:** a screen reader, a real phone and dragging with a finger, Safari, Firefox, Windows high contrast, the Lime brand.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:calendar`.
