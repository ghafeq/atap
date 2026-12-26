# Dialog and Sheet

Status: `dialog` is approved on 2026-12-25 and built in `packages/components/dialog/`: see its [guide](../../../../../packages/components/dialog/dialog.md). `sheet` is approved on the same day and built as the Drawer in `packages/components/drawer/`: see its [guide](../../../../../packages/components/drawer/drawer.md). Not tested on a phone.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that a new layer lies on top of the page, and that the page is still there underneath.

Two variants:
- **`dialog`**: a box in the middle of the screen. It asks one thing.
- **`sheet`**: a panel that comes from the bottom edge. It can be dragged closed. The Drawer also comes from the sides, and then moves sideways in the same way.

**Use for:** a question the user must answer, or a short task that belongs to this page.

**Do not use for:**
- A card that opens into its own screen. Use [Move](move.md), because it is the same object.
- A list of actions next to a button. Use [Menu](menu.md).
- News that needs no answer. It should not block the page.

## Start

`open` is false. Nothing shows, and nothing can be reached with Tab.

| Part | `dialog` | `sheet` |
| --- | --- | --- |
| Place | In its final place | Just below the screen, by its own height |
| Size | `--motion-scale-enter`, from its center | Full size |
| Opacity | 0 | 1 |
| Backdrop | Opacity 0 | Opacity 0 |

**Why the dialog grows from its center:** it belongs to the whole page, not to one button. The rule "scale from the trigger" is for things that stay next to their trigger. Tips does not mention dialogs, so this exception is ours.

## End

`open` is true. The panel is at rest, at full size and full opacity. The backdrop dims the page.

## Order of steps

**Opening**
1. Interaction sets `open`. The page behind is `inert` at once.
2. The backdrop fades in, and the panel arrives at the same time. They are one layer, so they do not take turns.
3. The panel can be used from the first moment.

Both variants take **280ms**.

**Closing**
1. `open` becomes false. The page can be used at once.
2. The dialog fades out and shrinks to `--motion-scale-enter`. The sheet goes down below the screen. The backdrop fades.

Closing takes **220ms**.

**Dragging the sheet**
1. The sheet follows the finger exactly. There is no easing. It cannot go higher than its open place.
2. The backdrop fades with the distance: half way down, it is half as dark.
3. The finger lifts. Interaction decides: open or closed.
4. The sheet goes there with `spring.flick`, starting at the finger's speed. Slow or fast, it continues what the hand did.

## Tokens used

| Part | Token |
| --- | --- |
| Opening, panel and backdrop | `--motion-duration-panel`, `--motion-ease-enter` |
| Closing, panel and backdrop | `--motion-duration-panel-exit`, `--motion-ease-exit` |
| Size of the dialog | `--motion-scale-enter` |
| Sheet after a drag | `spring.flick`, at the finger's speed |
| Sheet turned back by state while the spring runs | `spring.settle`, at the current speed |

- **No blur on the page behind.** It is large, and large blurs can be slow (source: [Guidelines](https://interfaces.rauno.me)).
- **`flick` goes a little too far, about 3–4%, before it settles.** When the sheet springs back open, its background must reach below the screen, or a gap shows at the bottom.
- **Guidelines limits interactions to 200ms.** We allow `panel`, as [rules.md](../rules.md) says, because it covers more space.

## When interrupted

- **Closed while opening, or opened while closing:** it turns back from where it is. This also counts with `transition="none"`. The component notices by itself, as Pop, Move and Reveal do.
- **A finger lands on a moving sheet:** the sheet stops under the finger and follows it.
- **State changes while a finger holds the sheet:** the finger leads. The change shows after release.
- **State changes while the spring runs:** the spring gets a new target and keeps its speed.
- **The window changes size:** the panel stays in its place, with no motion.

## When cancelled

Cancel belongs to interaction. Motion only sees `open`.

- **Escape:** interaction passes `transition="none"`. At rest it closes at once. Midway it turns back smoothly.
- **A tap on the backdrop:** closes with the normal exit. Not when an answer is required, or when typed text would be lost.
- **The drag is too short, or the finger turns back up:** the sheet returns to open.
- **The system takes the touch away:** the same.

The action happens only when the finger lifts, so people can change their mind midway (source: [Rauno](https://rauno.me/craft/interaction-design), on gestures that commit to something).

## Reduced version

- Both variants fade in and out in place. There is no travel and no change of size.
- The sheet still follows a finger, because the user makes that movement. After release it fades out, or jumps back to open.
- The backdrop fades as normal.

It turns on with the system setting, or with `data-reduced-motion="true"` on a parent. The slide uses the sheet's own height, so the tokens cannot switch it off. The component must do it.

## Keyboard

- **Tab and Shift+Tab** stay inside the panel, and go around (source: [Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)).
- **Escape** closes it (source: Dialog).
- **Opened with a shortcut:** `transition="none"`. Enter or Space on a focused button moves the same as a tap.
- **Dragging needs another way.** A visible Close button does the same (source: [Dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)). The keyboard alone does not count as that way.

## Focus

- **Opening:** the focus moves inside at once, without scrolling. For a step that is hard to undo, start on the safest button (source: Dialog).
- **Closing:** the focus returns to what opened it. If that is gone, it goes to the nearest logical place (source: Dialog).
- **During a drag:** the focus does not move.

`useModal` in `packages/motion/interaction/` already does this, with `inert`, scroll and Escape. The component must not repeat it.

## Technique

**`dialog`: CSS only,** with the same small check as Pop for "still moving". A popover puts it above the page, as in Move.

**`sheet`: CSS for opening and closing. TypeScript for the drag,** because CSS cannot follow a finger and keep its speed. It can reuse `stepSpring` from `move-geometry.ts`.
- Move the sheet with `translate`. Write it straight to the element, not through React state.
- Start the drag from a handle or the top bar. Content that scrolls keeps its own scroll.
- Measure the finger's speed over its last few moves, not from start to end. People often slow down before they let go.

**Boundary:** the sheet reports a finished drag with its distance and speed. Interaction decides. The sheet never sets `open`.

## Links studied

No 60fps shot was given for Dialog or Sheet. We read the text of the pages above. Rauno's essay does not mention sheets in the part we could read. The page was too long for us to read all of it.

## Decided

Approved on 2026-12-25, with the Drawer.

1. **When a drag closes it:** if its speed would carry it past half its size. We count 0.2 seconds of that speed. The rule is in the [interaction skill](../../../interaction-design/references/rules.md#touch-and-gestures).
2. **The sheet reports a finished drag through `onClose`.** The product decides. If it stays open, it slides back.
3. **Wide screens:** the page chooses between a Drawer from the side and a Dialog. The component does not guess.

**Still open:** closing a full screen of [Move](move.md) by dragging. The code in `packages/components/drawer/drag.ts` may help there.
