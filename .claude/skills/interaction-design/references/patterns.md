# The seven patterns

Status: approved. Everything here is **ours** unless a line names a source. The reasons are in [rules.md](rules.md).

Motion shows each pattern. The links go to its usage notes, with props and a correct example.

---

## Pop

A small group of items arrives. Motion: [usage/pop.md](../../motion-design/references/usage/pop.md).

| | Decision |
| --- | --- |
| **Trigger** | A rare first view, or a button that shows the group. A shortcut passes `transition="none"`. |
| **States** | `shown`: false or true. Items work as soon as it is true. |
| **Cancel** | Set `shown` to false at any moment. Escape passes `none`. No timers. |
| **Keyboard** | Each item is its own Tab stop. Hidden items are skipped by themselves. |
| **Focus** | Stays on the button that showed the group. If a focused item gets hidden, move the focus to that button first. |
| **Announcement** | None if the user asked for the group. If it arrives by itself, one message for the whole group, such as "3 people joined". |

## Roll

One value is replaced in its place. Motion: [usage/roll.md](../../motion-design/references/usage/roll.md).

| | Decision |
| --- | --- |
| **Trigger** | A key on an on-screen keypad, a new total, or a new selection. Real typing, arrow keys and values that tick all the time pass `transition="none"`. |
| **States** | The value and its `direction`, set in one update. Format the text, and keep the same number of decimals. |
| **Cancel** | Set the old value and flip the direction. Escape passes `none`. No timers. |
| **Keyboard** | Roll takes no keys. The control that changes the value does. |
| **Focus** | Never moves. It stays on that control. |
| **Announcement** | The final value, with `role="status"`, only if people must know. Not each digit. An error appears at once, outside Roll, with `role="alert"`. |

## Move

A card opens into its own full screen. Motion: [usage/move.md](../../motion-design/references/usage/move.md).

| | Decision |
| --- | --- |
| **Trigger** | A click on the button inside the card. Shortcuts, and views people switch between all day, pass `transition="none"`. |
| **States** | `open`: false or true. For a list, keep which card is open, so only one can be. |
| **Cancel** | A visible Close button, or Escape with `none`. Both work midway. |
| **Keyboard** | Enter or Space opens. Tab stays inside the detail (source: Dialog). Escape closes. |
| **Focus** | Into the detail when it opens, back to the card when it closes. The page behind is `inert` and does not scroll. Use `useModal`. |
| **Announcement** | None. The label of the dialog is read when it gets the focus. |

## Sequence

Something finished. Motion: [usage/sequence.md](../../motion-design/references/usage/sequence.md).

| | Decision |
| --- | --- |
| **Trigger** | The system: the work is really finished. Not a press. A page that loads already finished passes `transition="none"`. |
| **States** | Working, done, failed. `done` is true only in the second. A failure never uses Sequence. |
| **Cancel** | Before the end: stop the work, and `done` stays false. After it: undo is a new action that sets `done` to false. Escape passes `none`. No timers. |
| **Keyboard** | Buttons in the result work at once, before they can be fully seen. |
| **Focus** | Stays where it is. If the part that leaves has it, move it to the next action. |
| **Announcement** | The result, with `role="status"`, in a region outside Sequence. Its own message is hidden until `done`, so it may be missed. |

Two layout duties: give `reveal` a fixed height or put nothing after it, and center it in its space.

## Track

A row stops on one item. Motion: [usage/track.md](../../motion-design/references/usage/track.md).

| | Decision |
| --- | --- |
| **Trigger** | A swipe or scroll that comes to rest, a tap on an item, a Back or Next button, or an arrow key. |
| **States** | `selectedIndex`: always one item. Text, prices and charts change with it at once. For a first arrival, start two or three items away, then select. |
| **Cancel** | A swipe that is too short changes nothing. To reject a choice, set the new index and then the old one. Escape may go back to the item before, with `none`. No timers. |
| **Keyboard** | One Tab stop. Arrow keys select the next item (source: Radio), with `none`. In right-to-left rows, ArrowLeft is "next". Home and End go to the ends. |
| **Focus** | Goes to the chosen item when arrow keys are used. Stays where it is after a swipe or a button. |
| **Announcement** | With `role="radio"`, arrow keys announce the item by themselves. After a swipe or a button, say the item with `role="status"`. |

Listen to `scrollend`, and skip `null` from `restingIndex`. Show the selected item with more than size. Give the row a width.

## Reveal

One full scene gives way to another. Motion: [usage/reveal.md](../../motion-design/references/usage/reveal.md).

| | Decision |
| --- | --- |
| **Trigger** | `wipe`: a tap, whose place becomes the `origin`. A key press has no place, so leave `origin` out. `dust`: the app is ready. Never a timer. |
| **States** | `revealed`: false or true. Set it as soon as the new scene is ready. |
| **Cancel** | Set it to false at any moment. Escape passes `transition="none"`. No timers, and no care about the origin. |
| **Keyboard** | The new scene works at once. The covered scene cannot be reached, which Reveal does itself. |
| **Focus** | Into the new scene, on its title or first control. Back into the old scene if it returns. |
| **Announcement** | None. The focus on the title says it. For `dust`, give the picture a real `alt`. |

The new scene needs a solid background. A picture for `dust` must come from your own site, or from one that allows it.

## Loop

Work is still going on. Motion: [usage/loop.md](../../motion-design/references/usage/loop.md).

| | Decision |
| --- | --- |
| **Trigger** | The system: work starts. Not for short waits, and not for work with known progress. |
| **States** | Ready, working, done, failed, cancelled. `active` is true only while working. `paused` is separate, because the work goes on. |
| **Cancel** | A Cancel button or Escape stops the work. Set `active` to false in the same update. |
| **Keyboard** | The pause and cancel buttons are normal buttons. |
| **Focus** | Never moves when work starts or ends. If a button disappears with the focus on it, move the focus first. |
| **Announcement** | "Working", then the result, with `role="status"`. An error with `role="alert"`, at once. |

Offer a pause when the three conditions in [rules.md](rules.md#pausing-long-motion) are true (source: Pause). Check that anything on top can be read against all three colors.
