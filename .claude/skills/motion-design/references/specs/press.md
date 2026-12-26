# Press

Status: approved on 2026-12-25, with a bounce. Built in `packages/components/shared/press.css`, and used by Button, IconButton, LinkButton, Checkbox, Radio, ToggleSwitch, SelectableTag, TagSelect, Tabs, the arrow of Accordion, and the minus and plus of NumberInput.
Device-tested: no.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that a press was felt, before its result arrives. The control shrinks, then bounces back.

**Use for:** buttons and other controls people press. Also as the first reply when the result starts slowly, such as an object that moves with the `move` curve.

**Do not use for:**
- Text links. A line of text that shrinks is hard to read.
- Shortcuts and arrow keys. They are frequent, so motion feels slow.
- Things that are switched off. They do not react, so they must not look as if they do.
- A surface that is being dragged. It already follows the finger.

## Start

The control is at rest, at full size.

## End

While pressed: at its press size. After release: at rest, at full size.

## Order of steps

1. The pointer goes down. The content shrinks at once. There is no delay, because a late reply feels broken.
2. It stays small for as long as the pointer is down.
3. The pointer goes up. The control grows back, goes 40% too far, and settles. Interaction acts at the same moment. Neither waits for the other.

Going down takes **120ms**. Coming back takes **460ms**, but it is at full size after about 80ms. The rest is the bounce, and nobody waits for it.

## Tokens used

| Part | Token |
| --- | --- |
| Going down | `--motion-duration-feedback`, `--motion-ease-enter` |
| Coming back | `--motion-duration-bounce`, `--motion-ease-bounce` |
| Size of a button with words | `--motion-scale-press`, 0.94 |
| Size of a square icon button, a box, a circle, a switch, or a sign | `--motion-scale-press-small`, 0.86 |
| Size of a button as wide as a phone | `--motion-scale-press-wide`, 0.98 |

- **Three sizes, one feeling:** each side moves 2 to 4px, whatever the width. One number would hardly show on an icon, and be far too much on a wide button.
- **0.94 is deeper than the sources:** [Tips](https://emilkowal.ski/ui/7-practical-animation-tips) says 0.97 and [Guidelines](https://interfaces.rauno.me) about 0.96. At 0.97 the bounce is under 1px, so nobody sees it.
- **The curve is a spring:** 650 / 14.3 / 1, written as `linear()`. A browser without `linear()` changes the size at once.
- **Coming back does not use `feedback-exit`.** Nothing leaves. The button returns to rest.

## When interrupted

- **A very quick tap:** it grows back from the size it has reached. It never plays the rest of the press first. More than half of the change happens in the first frames, so even a short tap shows.
- **Pressed again while growing back:** it shrinks from its current size.
- **The control goes away because of the press:** its own exit takes over from the current size.

## When cancelled

Cancel belongs to interaction.

- **The pointer slides off:** the content grows back. If it slides on again before release, it shrinks again. This shows whether letting go will act.
- **The finger starts to scroll:** the browser takes the touch away. The content grows back and nothing happens.
- **Escape:** nothing special. There is no state to undo yet.

## Reduced version

No change of size. The tokens become 1. The pressed color stays, and is then the only reply. This also turns on with `data-reduced-motion="true"` on a parent.

The color is design, not motion. The design system must give each control a pressed color.

## Keyboard

- **Space** on a focused button moves the same as a tap. It stays small while the key is held.
- **Enter does not bounce.** It acts the moment it goes down, so there is no "held" time to show. The result still moves the same as after a tap.

## Focus

A press never moves the focus. The focus ring shrinks and bounces with the control.

## Technique

**CSS only.** A transition on `scale`, with `:active`. No TypeScript, so it works before React starts. The class is `press`.
- **The scroll bar of Tabs is the exception (the owner, 2026-12-25).** It gets thicker while it is held, because it is too thin to shrink. Let go, it comes back with the same `bounce`. See [Tabs](../../../../../packages/components/tabs/tabs.md#motion).
- **If people press more than what should bounce,** such as a checkbox with its words, the row gets `press-row` and the box gets `press-part`. The words stand still, so they stay easy to read.
- **The whole control shrinks, with its fill.** An invisible layer keeps the old press area while it is small. Without it, a tap near the edge would end outside, and the browser would drop the click.
- **A control with its own transition adds `var(--press-motion)` to it.** Otherwise it snaps back.

**To test when we build**
- `:active` on iPhone. Some versions need a touch listener on the page.
- `:active` with Space. Browsers may differ.
- `:active` when the mouse slides off while held. Browsers may keep it on.

## Links studied

No 60fps shot was given for Press. The sources are the two articles above, read as text.

## Decisions

1. **Bounce or soft?** The user compared 40%, 15% and no overshoot, and chose 40%.
2. **A class, not a component.** It has no state and no props.
3. **Large cards (ours):** only the pressed color. 6% of a wide card moves its edges by many pixels.
