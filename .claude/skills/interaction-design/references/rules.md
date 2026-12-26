# Interaction rules

Status: approved.

**Labels:** **source** means a page states the rule. **ours** means we wrote it. Test it.

**Sources**
- **Dialog**: [Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), W3C
- **Radio**: [Radio Group Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), W3C
- **Status**: [Status Messages, WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), W3C
- **Dragging**: [Dragging Movements, WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), W3C
- **Pointer**: [Pointer Cancellation, WCAG 2.5.2](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html), W3C
- **Target**: [Target Size, WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), W3C
- **Pause**: [Pause, Stop, Hide, WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), W3C
- **Guidelines**: [Web Interface Guidelines](https://interfaces.rauno.me), Rauno Freiberg
- **Motion**: our own [motion principles](../../motion-design/references/principles.md) and [motion rules](../../motion-design/references/rules.md), which are approved

A helper agent read these web pages and reported on them. We did not test any rule with a screen reader.

---

## Triggers

1. **Act when the press ends, not when it starts (source: Pointer).** People can slide off a button to change their mind. A normal `click` does this.
2. **Set the state at once (source: Motion).** Never delay it so that an effect can play. Motion must not make people wait.
3. **Say how it was started (ours).** Pass `none` for shortcuts, arrow keys, command menus and anything people do all day. Enter or Space on a focused button is the same as a tap, so it keeps its motion. Motion on repeated actions feels slow. Only interaction knows what started the change.
4. **Give a direct reply to a press (source: Motion).** Some motion starts slowly. Without press feedback, a tap looks ignored.
5. **Put the button inside the card, not around the component (ours).** Clicks in an open detail also reach the parents of Move.
6. **Pass what only you know (ours).** This is the direction of a value, the place of a tap, or which item was chosen. Motion cannot guess it.

## States

1. **Interaction owns every state (source: Motion).** Motion reads it. If both could set it, they could disagree.
2. **State says what is true, not what is on screen (ours).** `open` becomes false the moment the user closes, even while the surface still shrinks. The page can then be used at once.
3. **Never ask if motion has finished (ours).** There is no callback, and a timer is a guess. A wrong guess causes jumps. The component handles its own interruptions.
4. **Accept input at any moment (source: Motion).** Motion that must finish first blocks the next action.
5. **The latest choice wins (ours).** Do not queue values. A queue shows people old news.
6. **Keep the component mounted and change its prop (ours).** If you remove it, it cannot leave or turn back.
7. **Set "done" only when the work is really done, and as soon as it is (ours).** Earlier is false. Later makes people wait.
8. **Do not play an arrival for old news (ours).** A page that loads already finished passes `none`. Nothing just changed.
9. **Change values that belong together in one update (ours).** Two updates show a wrong pair for a moment.
10. **The state must be clear without motion (source: Motion).** Use color, an outline or words too. With reduced motion, size or movement may be missing.

## Cancel and Escape

1. **Cancel sets the state back (ours).** There is no separate "cancelled" signal for motion. To motion, it is a normal change.
2. **Cancel works at any moment (source: Motion).** The user must not wait to undo a mistake.
3. **Escape closes a dialog (source: Dialog).** People expect it everywhere.
4. **Always pass `none` with Escape (ours).** Pop, Move and Reveal turn back smoothly if they are still moving, and are instant if they are at rest. Do not work this out yourself.
5. **One Escape does one thing (ours).** If a menu or a text input inside used the key, stop there. Otherwise one press closes two things.
6. **Always offer a visible way out too (source: Dialog).** Touch users have no Escape key.
7. **Cancel the work, not only the picture (ours).** If a request is running, stop it or ignore its answer. A late answer must not open something the user closed.
8. **Going back also flips the direction (ours).** A value that returns should leave the way it came.

## Errors

1. **Show an error at once (ours).** Never wait for motion to stop. People need it now.
2. **Never use a celebration for an error (ours).** Sequence is only for success.
3. **Put it next to what caused it (source: Guidelines).** Mark the field that is wrong. People then know what to fix.
4. **Say what happened and what to do next (ours).** "Failed" alone leaves people stuck.
5. **If the screen changed before the server agreed, change it back and say so (source: Guidelines).** A silent return looks like a fault.
6. **An error ends the work (ours).** Clear the loading state in the same update. Otherwise the screen says "working" and "failed" together.
7. **Keep what people typed (ours).** Typing again is a punishment.

## Loading

1. **Say in words that work is going on (ours).** Slow motion is easy to miss, and with reduced motion it is not there.
2. **If you know the progress, show the progress (ours).** It says more than "still going".
3. **Never keep people on an effect to hide a wait (source: Motion).** Show the new screen when it is ready.
4. **One sign for one task (ours).** Several loops fight for the eye.
5. **Stop a second press from sending the same thing twice (source: Guidelines).** Guidelines disables the button after sending. Move the focus first if the button had it, or keep it focusable and ignore the press (ours). A disabled button is skipped by Tab.
6. **A short wait needs no special motion (ours).** It would only flash.

## Focus

1. **When a dialog opens, move the focus into it (source: Dialog).** Otherwise keyboard and screen reader users are still on the page behind. It goes to the dialog itself, in a question to the safe button, and in a form to the first field (ours).
2. **When it closes, move the focus back to what opened it (source: Dialog).** People go on where they were. If that is gone, choose the nearest logical place.
3. **Make the page behind `inert`, and stop its scroll (source: Dialog for blocking, ours for how).** `aria-modal="true"` is a promise that nothing behind can be reached. It does not block anything itself.
4. **Never make a parent of the dialog `inert` (ours).** The dialog is inside it, so it would stop working too. Mark only what is beside it.
5. **If a part with the focus leaves, move the focus first (ours).** Otherwise it falls back to the top of the page.
6. **When a new scene covers the old one, move the focus into the new scene (ours).** The covered scene cannot be used.
7. **Do not move the focus only to announce something (source: Status).** That interrupts people. Use a live region.
8. **Move the focus without scrolling (ours).** Use `preventScroll`. A scroll would fight with the motion.
9. **Do not focus a text input on touch devices by yourself (source: Guidelines).** The on-screen keyboard would cover the screen.

## Keyboard

1. **Everything a pointer can do, a keyboard can do (ours).** Use real buttons. A `div` with `onClick` cannot be reached.
2. **A set of choices is one Tab stop (source: Radio).** Arrow keys move inside it and select. Otherwise people press Tab many times to pass it.
3. **Keep the focus on the chosen item (source: Radio).** People must see where they are.
4. **Items work before they finish arriving (source: Motion).** Do not hold back Tab or Enter.
5. **Give icon-only buttons a name (source: Guidelines).** Use `aria-label`. An icon has no words.

6. **In right-to-left rows, ArrowLeft is "next" (ours).** The arrow must point to where the row goes. ArrowUp, ArrowDown, Home and End keep their meaning.

## Touch and gestures

1. **A tap must do what a drag does (source: Dragging).** Some people cannot drag. Keyboard support does not count as this. A row that the browser itself scrolls is exempt, but we still make its items tappable (ours).
2. **Follow the target sizes in [Accessibility](../../accessibility-design/references/rules.md#touching-and-clicking) (source: Target).** Small targets get missed.
3. **The hand leads (source: Motion).** While a finger holds something, do not move it from state.
4. **Choose only when the row is at rest (ours).** Choosing while it still slides makes the content flicker. Listen to `scrollend`, and skip `null` from `restingIndex`.
5. **Always answer a swipe (ours).** Set the item it stopped on. To reject it, set the new item and then the old one. With no answer, the row stays where the finger left it.
6. **A swipe that is too short changes nothing (ours).** No choice was made.
7. **A drag closes a Drawer if its speed would carry it past half its size (ours).** We count 0.2 seconds of that speed. Otherwise it slides back. The close button always shows.
8. **The page chooses between a Drawer and a Dialog on a wide screen (ours).** The component does not guess. From the bottom is for phones.
9. **Do not show hover styles after a tap (source: Guidelines).** They stay on and look like a selection.

## Announcements

1. **Announce a result that does not take the focus (source: Status).** Screen reader users cannot see it appear.

   | What | Role | Reason |
   | --- | --- | --- |
   | Success, a new value, "working" | `role="status"` | Waits for a pause, so it does not interrupt |
   | An error that does not take the focus | `role="alert"` | It is urgent |
   | A dialog that opens | None. Its label is read when it gets the focus. | A second message would say it twice |

2. **Keep the live region on the page, and change its text (ours).** A region that arrives together with its text may be missed.
3. **Do not use `alert` for small news (source: Status).** It interrupts people.
4. **Announce the end value, not each step (ours).** Typing five digits must not give five messages.
5. **Give a dialog a name (source: Dialog).** Use `aria-label` or `aria-labelledby`.
6. **Do not announce the motion itself (ours).** "Card is opening" is not news.
7. **A toast waits while a dialog is open (ours).** The page behind is switched off, so its Undo could not be used. Show it when the dialog closes, and start its time then. If several wait, keep only the latest. News that people need inside the dialog appears in the dialog instead.

## Pausing long motion

1. **Offer a pause when all three are true (source: Pause):** the motion starts by itself, it lasts more than five seconds, and it is next to other content. Some people cannot read while something moves.
2. **A loader alone on the screen needs no pause (source: Pause).** There is nothing next to it to read. We still offer one if it is easy (ours).
3. **Pausing stops the motion, not the work (ours).** Say in words that work goes on.
4. **The pause is a real button that shows its state (ours).** Use `aria-pressed`. Keep the choice until the user changes it.
5. **Respect reduced motion without a pause (source: Motion).** The system setting works by itself. For a setting inside the product, put `data-reduced-motion="true"` on a parent.

---

## Where the sources pull apart

1. **Act on press, or on release?** Guidelines opens dropdown menus when the press starts, because it feels faster. Pointer asks for the release, so that people can cancel. **Our rule:** use the release. **Reason:** the W3C page is a standard, and none of our seven patterns is a dropdown menu.
2. **Focus the first button, or the title?** Dialog allows both, depending on the content. This is decision 2 in [SKILL.md](../SKILL.md).
