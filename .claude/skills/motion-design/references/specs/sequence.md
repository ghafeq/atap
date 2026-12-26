# Sequence

Status: approved. Built and approved.
Device-tested: not yet. Left to test: a phone, Safari, Firefox and the system reduced-motion setting.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that something finished, and guide the eye through the result in a set order.

Two variants:
- **`success`**: a badge, a tick and a message. A task is complete.
- **`reveal`**: an object already on screen moves to its new place, and its details appear. A wait is over and there is something to do next.

**Use for:** rare moments, such as finishing setup or creating an account.

**Do not use for:**
- Everyday saves. Show the result inside the button, with its `status`.
- Errors. They must appear at once.
- A page that loads already finished. Pass `transition="none"`, because nothing just changed.

## Start

`done` is false. `success` shows nothing. `reveal` shows the object at rest with its waiting text.

## End

`done` is true. Every part is at rest, in place and at full opacity.

## Order of steps

Interaction sets `done` only when the work is really finished. Motion never makes the wait longer to look good.

**`success`**

| Step | Starts | Ends | What happens |
| --- | --- | --- | --- |
| 1. Badge | 0ms | 180ms | Grows from `--motion-scale-pop` and fades in |
| 2. Tick | 120ms | 300ms | Draws from its short end to its long end |
| 3. Message | 120ms | 300ms | Rises by `--motion-distance-enter` and fades in |
| 4. Light sweep, optional | 300ms | 580ms | Crosses the badge once |

- The tick starts before the badge finishes. The badge is almost at full size by then, so the two read as one move.
- The message comes with the tick, not after it. It is the real news, so it must not wait for decoration.
- The sweep is off by default. It tells the user nothing. It is only a small treat for a rare moment.

**`reveal`**

| Step | Starts | Ends | What happens |
| --- | --- | --- | --- |
| 1. Waiting text | 0ms | 100ms | Fades out |
| 2. Object | 0ms | 240ms | Moves to its new place |
| 3. Details | 120ms | 300ms | Rise by `--motion-distance-enter` and fade in as one block |

- The object leads, because the user is already looking at it.
- The details wait until the old text is gone, so two texts never overlap.

Buttons work as soon as `done` is true, even before they are fully visible.

## Tokens used

| Part | Duration | Easing |
| --- | --- | --- |
| Badge, tick, message, details | `--motion-duration-popup` | `--motion-ease-enter` |
| Light sweep | `--motion-duration-panel` | `--motion-ease-move` |
| Object | `--motion-duration-move` | `--motion-ease-move` |
| Waiting text out | `--motion-duration-feedback-exit` | `--motion-ease-exit` |
| Leaving | `--motion-duration-popup-exit` | `--motion-ease-exit` |

- **Delay for step 2 and later:** `--motion-duration-feedback`.
- **Delay for the sweep:** `--motion-duration-feedback` + `--motion-duration-popup`.
- **Also:** `--motion-scale-pop`, `--motion-distance-enter`.

The delays are built from duration tokens. If a duration changes, the order still holds.

The object uses the `move` curve here. Its slow start is fine, because the system started the move and no tap is waiting for a reply.

## When interrupted

- **`success` ends early:** all parts stop where they are and fade out together. Nothing plays backwards, because a tick that undraws itself looks like a failure.
- **`reveal` ends early:** the object goes back from where it is. The details fade out, and then the waiting text fades in.
- **The user presses a button midway:** interaction acts at once. The sequence never blocks it.
- **`done` becomes true again midway:** both continue from where they are. Once `success` has fully faded, it plays from the start again.

## When cancelled

Cancel belongs to interaction. Motion only sees `done`.

- **Before it starts:** `done` stays false. Nothing plays.
- **After it starts:** the same as "ends early".

## Reduced version

- **`success`:** badge, full tick and message fade in together, with no delays. No sweep.
- **`reveal`:** everything fades in at its final place, together. The object does not travel.

The component must do this itself. The tokens cannot remove the delays or the tick drawing. The `move` token becomes 0ms, which would make the object jump.

It turns on with the system setting, or with `data-reduced-motion="true"` on a parent.

## Technique

**`success` is CSS only.** All times and places are known in advance.
- Use keyframes for the steps, because they run once (source: [Details](https://jakub.kr/writing/details-that-make-interfaces-feel-better)).
- Put a transition on the opacity of the wrapper. That is how it leaves midway.
- Draw the tick with `stroke-dashoffset`. It repaints, but only over a very small area.
- Move the sweep with `translate`, cropped to the badge.

**`reveal` is CSS plus a little TypeScript.** TypeScript measures the old and new places of the object. CSS transitions do all the movement, so it can turn back midway.

**Screen readers:** the message is in the page as soon as `done` is true. Interaction decides how it is announced.

Code: `packages/motion/components/sequence.tsx`, `sequence.css` and `sequence.types.ts`. It shares `around-update.tsx` with Roll, and `page-settings.ts` with Move.

**To use it:** see [usage/sequence.md](../usage/sequence.md). Example: `packages/motion/examples/sequence/`. Colors are design, not motion, so set them yourself with these CSS variables:
- `--sequence-tick`: the tick. Default: the text color.
- `--sequence-light`: the sweep. Default: half-clear white.
- `--sequence-badge-radius`: the shape that crops the sweep. Default: a circle.

## Changed while building

| Change | Reason |
| --- | --- |
| `success` continues when `done` comes back midway | Starting again would make everything vanish first. Every change midway should start from where things are. |
| `success` keeps its space while hidden | The page would jump when it appears |
| When `reveal` goes back, the waiting text waits `--motion-duration-popup-exit` | The details must be gone first, so two texts never overlap |
| `transition` is read only when `done` changes | Changing it later must not start a motion by itself |
| Reduced motion also works from `data-reduced-motion="true"` on a parent | The system setting was the only way in, so an in-app switch could not turn it on |
| Turning reduced motion on or off no longer replays the tick or the sweep | Nothing had finished again, so nothing should move |
| With `none` midway, it turns back from where it is. At rest, `none` is instant. | Escape cut the motion off in one frame. Only Sequence knows if it is still moving. |
| New `className` prop | The page needs a way to set the gap between the parts |
| Leaving parts ignore taps at once | People could press something that is already going away |

**Known limits**
- In `reveal`, only the object moves smoothly. Anything after Sequence on the page jumps when the height changes. Give it a fixed height, or place it where nothing follows.
- The object keeps its size. Only its place changes.
- In `reveal`, the object moves only if the layout moves it, such as when Sequence is centered on the page.
- `success` hides its message until `done`, so a screen reader may not announce it. Interaction should announce it separately.

## Links studied

We read both descriptions and tags. We also stepped through still frames of both videos, 33ms apart in the key parts. We did not judge them at full speed, so all times are estimates.

**[Check Animation](https://60fps.design/shots/smallcase-wealth-office-setup-check-animation)**
- Tags include Badge, Checkmark, Fade, Grow, Setup, Slide, Spring Physics, Success State.
- The order is badge, tick, sweep, message, in about 1.45s. This matches the notes.
- Each step waits for the one before. The message starts about 1.25s after the badge.
- The badge grows slightly too far, then settles.
- The page does not mention the light sweep. The frames show it.

**[Setup / Revealing Animation](https://60fps.design/shots/plasma-card-setup-animation)**
- Tags include Card, Loading, Onboarding, Reveal, Setup, Shared Element, Slide, Stagger.
- The card moves up while the old text fades out and the details fade in. Most of it happens in about 350ms, with a slow tail to about 500ms. This is a little longer than the notes.
- The page says the card also gets slightly smaller. We could not see that in the frames.

## What we changed

| Reference | Ours | Reason |
| --- | --- | --- |
| About 1.45s, one step at a time | 300ms, with steps that overlap | People should not wait for good news |
| Message comes last | Message comes with the tick | It is the real news |
| Light sweep always plays | Off by default | It has no message of its own |
| Badge overshoots | No overshoot | Our personality is Fluid |
| Slow tail on the card | Ends at 240ms | People want to act next |
| Star-shaped blue badge, dark green card | No set look | That is their design, not motion |
