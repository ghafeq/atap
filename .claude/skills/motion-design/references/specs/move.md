# Move

Status: approved. Built and approved.
Device-tested: not yet. Left to test: a slow phone, for dropped frames while the page is busy. Also a phone, Safari, Firefox and the system reduced-motion setting.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that a card and the full screen it opens are the same object. On close, show which card it was.

**Use for:** a card, thumbnail or row that opens into its own detail view.

**Do not use for:**
- A detail view that did not come from something on screen. Use a fade. A false link teaches the wrong map.
- Views people switch between all day. Pass `transition="none"`.

## Start

`open` is false. The card sits in its place at its own size and corner radius.

## End

`open` is true. The same surface fills the screen. The card's slot on the page stays empty and keeps its size. The card is never on screen twice, and the page does not jump.

Closing ends with the surface at rest in its slot, exactly over the card.

## Order of steps

**Opening**
1. Measure the card and the full screen.
2. The surface starts to grow from the card at once. Position, size, crop and corner radius share one spring.
3. Parts that exist only in the card fade out.
4. Parts that exist only in the detail fade in, starting when step 3 ends. The two sets of text are never on top of each other.
5. Shared parts, such as the picture or title, travel with the surface. They never fade.

**Closing**
The same in reverse. Measure the card again first, because the page may have scrolled or changed. If the card is gone or out of view, fade the detail out in place.

The surface is 90% there in **0.27s** and 99% there in **0.46s** (calculated). The last pixel lands at about 0.75s. There is no overshoot, which matters here: a bounce would show the page around a full screen.

The detail can be used as soon as `open` is true. The page can be used as soon as `open` is false, even while the surface is still shrinking.

The page behind stays still. One thing moves, so the eye knows what to follow.

## Tokens used

| Part | Token |
| --- | --- |
| Surface and shared parts | `spring.settle` |
| Old content out | `--motion-duration-feedback-exit`, `--motion-ease-exit` |
| New content in | `--motion-duration-feedback`, `--motion-ease-enter` |
| Reduced version, or card is gone | `--motion-duration-panel`, `--motion-duration-panel-exit` |

**Why a spring and not the `move` curve:** people often change their mind here and go straight back. A spring keeps its speed when the target changes, so the turn is smooth. The `move` curve also starts too slowly after a tap.

## When interrupted

- **Closed while opening, or opened while closing:** the spring gets a new target. It keeps its position and speed. Nothing restarts.
- **Content midway through its fade:** it fades back from its current opacity.
- **The window changes size:** measure again and aim at the new target.
- **Another card opens while this one closes:** both run. This one still returns to its own slot.

## When cancelled

Cancel belongs to interaction. Move only sees `open`.

- **Before it starts:** nothing plays.
- **After it starts:** the same as "closed while opening".
- **With Escape:** interaction passes `transition="none"`. If Move is at rest, it closes at once. If it is still moving, it turns back smoothly. Move decides this itself, because only Move knows if it is moving.

Closing by drag is not part of Move. It belongs to Track.

## Reduced version

Nothing travels or grows. The detail fades in at full size, in place, and fades out on close. Springs do not run.

It turns on with the system setting, or with `data-reduced-motion="true"` on a parent.

## Technique

**TypeScript.** CSS does the content fades. It cannot do the rest:
- The start and end places are only known after measuring.
- A CSS transition can turn back, but it does not keep its speed.
- CSS View Transitions can link two views. But they move snapshots, and a new change midway makes the first one skip to its end.

How the surface moves:
1. Lay the detail out at full size. Do not animate its width or height.
2. Scale it evenly until it covers the card, and move it over the card.
3. Crop the extra width or height with `clip-path`, including the corner radius. Text and pictures are never stretched.
4. Run the spring to full size. Write styles straight to the element, not through React state (source: [Guidelines](https://interfaces.rauno.me)).
5. Remove all these styles at rest.

**Risk to test:** the spring runs on the main thread, and `clip-path` needs repainting. Heavy loading work midway can drop frames. Test on a slow phone.

Code: `packages/motion/components/move.tsx`, `move-engine.ts`, `move-geometry.ts`, `page-settings.ts`, `move.css` and `move.types.ts`

**To use it:** see [usage/move.md](../usage/move.md). Example: `packages/motion/examples/move/`. In short:
- Give `card` and `detail` one outer element each. The outer element of `detail` needs a solid background, because it is the surface that grows.
- Put the button inside `card`, not around Move. Clicks in the detail also reach the parents of Move.
- Interaction moves the focus, makes the page behind `inert`, stops its scroll and handles Escape. Move does none of these. The hook `packages/motion/interaction/use-modal.ts` does.

## Changed while building

| Change | Reason |
| --- | --- |
| The surface scales to cover the card, and crops the sides or the bottom | Scaling to the card's width leaves a gap when the card is taller in shape than the screen, which is common on desktop |
| The card is measured on every frame | People can scroll the page while the card returns. It must still land in its slot. |
| The surface is a browser popover | It shows above the page even when a parent clips or transforms the card |
| Old card content is a copy with no ids or names, hidden from screen readers | The real card must stay in its slot to be measured, focused and clicked |
| The outer element of the detail never fades | If all of it faded, the page would show through between the two contents |
| The spring runs until it is half a pixel from its place, about 0.75s | At 0.46s it is 99% there. On a wide screen the last 1% is over 10px, so stopping then would be a visible jump. |
| Shared parts are sized by height | A title's box is often wider than its text, so width gives the wrong size |
| Reduced motion also works from `data-reduced-motion="true"` on a parent | The system setting was the only way in, so an in-app switch could not turn it on |
| `--motion-time-scale` on a parent slows the spring, and 0 skips it | The spring comes from `tokens.ts`, so changing the CSS tokens could not slow it for checking |
| A hook, `useModal`, outside the motion components | The sample said `aria-modal="true"`, but Tab still reached the page behind. The full code is too long to copy by hand. |
| With a fade, the real card stays visible | Nothing travels, so an empty slot would look like a missing card |

**Known limits**
- A shared title should have the same number of lines in both places.
- Shared parts can cross each other, or cross text, if their order differs between card and detail. Keep the same order.
- A parent of a shared part inside the detail must not have its own transform, opacity or z-index. The part could then sit under the fading copy.
- A card hidden by a scrolling box still counts as in view. Only the window is checked.
- The card's shadow is not on the moving surface. It appears when the card is back.

## Links studied

We read the description and tags. We also stepped through still frames of the video, 33ms apart in the key parts. We did not judge it at full speed, so all times are estimates.

**[Peak Card Scale Morph](https://60fps.design/shots/peaks-card-scale-morph-interaction)**
- Tags include Card, Graph, Modal, Morph, Shared Element, Shrink, Spring Physics, Tap.
- The card grows to a full screen in about 250–300ms, and returns to the same card in about the same time. This fits the notes. The content keeps settling for a little longer after it opens.
- The page describes only the closing part. The video shows both.
- On close, both sets of content are visible at once for about 70ms. We can see two titles and two graphs.
- In one frame at the start of closing, the page seems to appear alone before the surface returns. It may be a fault in the recording.
- The page behind turns darker while the card moves.

## What we changed

| Reference | Ours | Reason |
| --- | --- | --- |
| Old and new content overlap | Old fades out, then new fades in | Two titles look like two objects |
| The graph appears twice for a moment | Shared parts travel and never fade | One object stays one object |
| The page behind darkens | The page stays still | One moving thing is easier to follow |
| Blue and dark surface, radar graph | No set look | That is their design, not motion |
