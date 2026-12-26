# Pop

Status: approved. Built and approved.
Device-tested: not yet. Left to test: a phone, Safari, Firefox and the system reduced-motion setting.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that a small group of items has arrived, and that they belong together.

- **Use for:** a few thumbnails or avatars on a rare first view, such as onboarding or an empty state filling up.
- **Do not use for:** lists people see often, refreshed data, or anything a keyboard shortcut opens. The motion would become a repeated wait.

## Start

| | Value | Reason |
| --- | --- | --- |
| Opacity | 0 | Nothing was there before |
| Scale | `--motion-scale-pop` | Small items need a clear growth to be noticed. Never from 0. |
| Position, `spread` | At the center of the group | Shows that the items are one set |
| Position, `in-place` | At its final place | Nothing to explain by moving |

## End

Opacity 1, scale 1, each item in its own place. No overshoot, because only a flick may overshoot.

## Order of steps

1. Interaction sets `shown` to true.
2. The first item starts at once.
3. Each next item starts one `step` later. From the fifth item on, they start together.
4. Within an item, opacity, scale and position run together. One object makes one move.

Three items finish in 40 + 40 + 180 = **260ms**. Five or more finish in 160 + 180 = **340ms**.

Items can be used as soon as `shown` is true, even the ones that are still waiting. Motion must not block input.

**Leaving:** all items fade together, where they are. They do not shrink or travel back. Leaving should be quieter than arriving.

## Tokens used

| Part | Token |
| --- | --- |
| Enter time | `--motion-duration-popup` |
| Enter easing | `--motion-ease-enter` |
| Start scale | `--motion-scale-pop` |
| Gap between items | `--motion-stagger-step` |
| Longest delay | `--motion-stagger-max` |
| Exit time | `--motion-duration-popup-exit` |
| Exit easing | `--motion-ease-exit` |

Delay = `min(index × step, max)`.

## When interrupted

The state changes while items are still arriving.

- **Hidden midway:** each item stops where it is and fades from its current opacity. Waiting items never appear.
- **Shown again midway:** all items continue together from where they are. There is no stagger, because a delay would freeze half-faded items.
- **With `transition="none"`:** the same. `none` is instant only at rest.

Pop notices this by itself, because only Pop knows if it is still moving. Interaction passes no hint and keeps no timer.

## When cancelled

Cancel belongs to interaction. Motion only sees `shown`.

- **Before it starts:** `shown` stays false. Nothing plays.
- **After it starts:** `shown` becomes false. This is the same as "hidden midway".
- **With Escape:** interaction passes `transition="none"`. At rest the items go at once. Midway they fade from where they are.

## Reduced version

All items fade in together, in place, in `--motion-duration-popup`. The scale and stagger tokens already switch off. The component must also remove the `spread` travel, because no token controls it.

It turns on with the system setting, or with `data-reduced-motion="true"` on a parent.

## Technique

**CSS does all the motion.** The start, end and delays are known in advance, and nothing follows a finger. TypeScript does one thing: just before the page changes, it looks if a transition is still running, and marks the group with `data-interrupted`. CSS cannot ask that.

- Use transitions, not keyframes, so the motion can turn back.
- Animate only `opacity`, `scale` and `translate`.
- Use `@starting-style` for a group that is already shown when it mounts. A browser without it shows the items at once, which is fine.
- On exit, transition only `opacity`. Hold `scale` and `translate` until the fade ends, then reset them unseen.
- Use `visibility` to take hidden items out of tab order. Switch it on with no delay.
- Keep the group mounted. If it is unmounted, it cannot fade out.

Code: `packages/motion/components/pop.tsx`, `pop.css` and `pop.types.ts`. It shares `around-update.tsx` and `is-moving.ts` with Reveal.

**To use it:** see [usage/pop.md](../usage/pop.md). Example: `packages/motion/examples/pop/`.

## Changed while building

| Change | Reason |
| --- | --- |
| New `className` prop | Pop wraps each child, so the parent page needs a way to set the gap or wrapping. Use it for layout only. |
| Leaving items ignore taps at once | People could tap something that is already going away |
| Right-to-left rows travel the other way | The row is mirrored. Without this, items would start outside the group. |
| Reduced motion also works from `data-reduced-motion="true"` on a parent | The system setting was the only way in, so an in-app switch could not turn it on |
| Pop notices an interruption by itself | Interaction had to guess with a timer. A wrong guess froze items half-faded, or made them jump. |
| Midway, `none` turns back and does not cut | A jump in the middle of a move breaks continuity. Move already worked this way. |
| The prop `entrance` is now `transition` | It also controls how items leave, and the other components use this name |
| Right-to-left needs `dir="rtl"` on Pop or a parent | Next.js rewrites the CSS `:dir()` into a list of languages, so it misses a plain `dir` attribute |

**Known limits**
- A left-to-right Pop inside a right-to-left parent still counts as right-to-left. Use `layout="in-place"` there.
- When Pop is shown again midway, the browser shortens the rest of the move to match the distance left. Scale and position may then finish before the fade.

## Links studied

We read both descriptions and tags. We also stepped through still frames of both videos, 33–67ms apart. We did not judge them at full speed, so all times are estimates.

**[Card Thumbnail Stagger](https://60fps.design/shots/airbnb-new-card-thumbnails-scale-pop-animation)**
- Tags include Card, Fade, Grow, Onboarding, Reveal, Spring Physics.
- Three thumbnails grow, fade in and fan out from the middle, in about 470ms. This matches the notes.
- The page says they grow from zero. The first frame we can see shows them at about half size.

**[Bubble Pop Interaction](https://60fps.design/shots/circle-splash-bubbles-pop-interaction)**
- Tags include Avatar, Bounce, Grow, Idle Animation, Shrink, Splash, Stagger.
- Avatars grow in place from almost nothing, about 30–40ms apart. This matches the notes.
- The set takes about 600ms. Avatars then keep swapping in a loop.

## What we changed

| Reference | Ours | Reason |
| --- | --- | --- |
| About 470ms and 600ms | 260ms for three, 340ms at most | People should not wait |
| Starts at half size or smaller | Starts at 0.6 | Things should not come from nowhere |
| Bouncy spring | Ease-out, no bounce | Our personality is Fluid |
| Avatars swap in a loop | Plays once | A loop that shows no change has no purpose |
| Avatars shrink away | Items fade away in place | Leaving needs less attention |
| Tilted, overlapping photos | No set look | That is their design, not motion |
