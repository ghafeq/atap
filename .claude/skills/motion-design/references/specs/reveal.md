# Reveal

Status: approved. Built and approved.
Device-tested: not yet. Left to test: a full-screen wipe on a slow phone, for dropped frames. Also a phone, Safari, Firefox and the system reduced-motion setting.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that one full scene gives way to another.

Two variants:
- **`wipe`**: the new scene opens as a growing circle, from the place the user touched.
- **`dust`**: a picture, such as a logo, breaks into fine grains. The scene behind it was there all along.

**Use for:** `wipe` between two scenes in one frame, on a rare step such as an introduction. `dust` once, when an app or a big moment opens.

**Do not use for:**
- Normal page changes. People see them too often.
- Hiding a wait. Never keep people on a logo so that the effect can play.
- A card that opens. Use [Move](move.md), because it is the same object.

## Start

`revealed` is false. The first scene, or the picture, covers everything.

## End

`revealed` is true. Only the new scene shows. It is at rest. The canvas is gone.

## Order of steps

**`wipe`**
1. Interaction sets `revealed` and gives the origin.
2. A circle grows from the origin until it reaches the farthest corner. The new scene shows inside it.
3. The old scene stays still underneath, then hides.

Done in **280ms**.

**`dust`**
1. A canvas draws the picture in exactly the same place, then the real picture hides. The user sees no change.
2. The picture breaks up from the center outward. Each grain drifts away, shrinks and fades.
3. The canvas is removed.

It is 99% done in **280ms**.

In both, the new scene can be used as soon as `revealed` is true. The old scene takes no more taps.

## Tokens used

| Part | Token |
| --- | --- |
| Wipe opens | `--motion-duration-panel`, `--motion-ease-enter` |
| Wipe closes | `--motion-duration-panel-exit`, `--motion-ease-exit` |
| Dust | `webglSpeed.panel`, `dust.grain`, `dust.drift` |
| CSS fallback for dust | `--motion-duration-panel-exit`, `--motion-ease-exit`, `--motion-blur-exit`. Coming back: `--motion-duration-panel`, `--motion-ease-enter` |
| Reduced version | `--motion-duration-panel-exit`, `--motion-ease-exit` |

**Two values chosen on still frames, to test at full speed (ours):**
- **`dust.grain`, 4px:** small enough to read as dust, and large enough to see.
- **`dust.drift`, 96px at most:** most grains go much less far. A grain clearly leaves its place, but the picture does not explode.

## When interrupted

`revealed` becomes false midway.

- **`wipe`:** the circle shrinks from its current size, back to the origin it started from. A new origin waits until the circle is at rest.
- **`dust`:** the grains come back together into the picture. This works because each grain's place depends only on how far along the effect is. Nothing is stored, so it can run either way.
- **The CSS fade is running instead of the dust:** it turns back from its current opacity. No canvas starts on top of it.
- **Reduced motion is switched on midway:** at the next change, the CSS fades what is left of the dust.
- **With `transition="none"`:** the same. `none` is instant only at rest.
- **The window changes size:** the wipe uses the new size. Dust jumps to its end, because its picture no longer fits.

## When cancelled

Cancel belongs to interaction. Motion only sees `revealed`.

- **Before it starts:** nothing plays.
- **After it starts:** the same as "interrupted".
- **With Escape:** interaction passes `transition="none"`. At rest the scenes swap at once. Midway it turns back smoothly. Reveal decides this itself, because only Reveal knows if it is moving.

## Reduced version

The old scene or picture fades out in place. There is no circle, no grains and no blur. The canvas is never created.

It turns on with the system setting, or with `data-reduced-motion="true"` on a parent.

## Technique

**`wipe` is CSS only.** A transition on one number, `--reveal-open`, sets the size of `clip-path: circle()`. So it needs no WebGL. The end size is worked out in CSS from the origin. TypeScript only looks, just before the page changes, if a transition is still running. If so, it marks the frame with `data-interrupted` and holds the origin.

**`dust` is WebGL2.** CSS cannot move thousands of small pieces of one picture at a steady speed.
- Use one number from 0 to 1 for the progress. Move it with the formula in `tokens.ts`, so it looks the same at 60 and 120 frames a second.
- Work out every grain in the shader from its place and that number.
- At 99%, finish and stop drawing. Then free the WebGL context, because browsers allow only a few.
- WebGL cannot draw page elements. So `dust` takes a picture address, not React children. A picture from another site needs permission (CORS).

**CSS fallback for `dust`:** the picture fades out with a slight blur. Use it when:
- WebGL2 is missing or fails to start
- the picture has not loaded in time
- the context is lost midway. Then hide the canvas and fade what is left.

**Next.js:** the server sends the plain picture. The canvas exists only in the browser, and only while the effect runs. Screen readers never see it.

**Risks to test**
- The effect starts fast: it is 81% done after 0.1s (calculated). In still frames the grains are clear at 20ms and 50ms, and almost gone at 100ms. That is about six frames at 60 Hz. The user chose to keep this speed.
- **Decided: the current speed stays.** The user compared it with two that start slower, for both variants. Do not slow it down without a new decision. Times are calculated, in milliseconds:

  | Speed | Wipe: 50%, 90%, 99% | Dust: 50%, 90%, 99% |
  | --- | --- | --- |
  | Current, chosen | 37, 101, 178 | 42, 140, 280 |
  | A: softer start | 78, 189, 261 | 78, 189, 261 |
  | B: slow start | 98, 177, 243 | 98, 177, 243 |

  A used `cubic-bezier(0.25, 0.46, 0.45, 0.94)` and B used `cubic-bezier(0.4, 0, 0.2, 1)`, both in 280ms.
- `clip-path` needs repainting. Test a full-screen wipe on a slow phone.

Code: `packages/motion/components/reveal.tsx`, `dust-engine.ts`, `reveal.css` and `reveal.types.ts`, and `packages/motion/webgl/dust.ts` and `dust.shaders.ts`. It shares `around-update.tsx` and `is-moving.ts` with Pop.

**To use it:** see [usage/reveal.md](../usage/reveal.md). Example: `packages/motion/examples/reveal/`. Load `tokens.css` once for the whole app. Reveal loads its own CSS. Then:
- Give the new scene a solid background, or the old one shows through it.
- For `dust`, the scene sets the size of the frame, and the picture fills it. Set `--reveal-fit: contain` to show the whole picture.

## Changed while building

| Change | Reason |
| --- | --- |
| The wipe moves one number, not the whole `clip-path` | A new origin slid across the screen instead of starting at the touch |
| The picture is drawn to a plain canvas first, then given to WebGL | The first frame is then the same as the page, pixel for pixel, and SVG files stay sharp |
| Dust loads its own copy of the picture, with CORS | If the site does not allow it, the visible picture still loads and the CSS fade is used |
| Hiding again after the end plays the dust backwards | The grains build the picture, so it matches how it left |
| With the frame out of view, dust uses the CSS fade | Nobody sees the grains. A hidden tab pauses by itself, because the browser stops the frames. |
| Without `@property` in the browser, the wipe jumps | The new scene must show even in an old browser |
| Reduced motion also works from `data-reduced-motion="true"` on a parent | The system setting was the only way in, so an in-app switch could not turn it on |
| `--motion-time-scale` on a parent slows the dust, and 0 skips it | Its speed comes from `tokens.ts`, so changing the CSS tokens could not slow it for checking |
| Reveal notices an interruption by itself | Interaction had to guess with a timer. A wrong guess closed a half-open circle in one frame. |
| Midway, `none` turns back and does not cut | A jump in the middle of a move breaks continuity. Move already worked this way. |
| The circle holds its origin until it is at rest | A new origin made a moving circle jump to another place |
| Midway through the CSS fade, no dust starts | The canvas starts from a whole or an empty picture, so a half-faded one would jump |
| New `className` prop | The page needs a way to set the size of the frame |

**Known limits**
- From an origin on an edge, the circle ends larger than needed. It then covers the frame a little sooner.
- The new scene stays cropped to the frame at rest, so menus inside it cannot reach outside.
- A picture larger than the device can draw uses the CSS fade.

## Links studied

We read both descriptions and tags. We also stepped through still frames of both videos, 33ms apart for the wipe and 110ms apart for the logo. We did not judge them at full speed, so all times are estimates.

**[Dust Reveal Animation](https://60fps.design/shots/opal-splash-logo-reveal-animation)**
- Tags: Blur, Fade, Intro, Loading, Logo, Morph, Splash.
- A ring becomes a word. The word then grows, blurs heavily and fades out in about 900ms. This matches the notes.
- **We saw no particles, and the page mentions none.** Our dust effect is a new design.
- The logo is on screen for about 2.2s before it starts to leave.

**[Scroll Animation](https://60fps.design/shots/circle-intro-feature-animation)**
- Tags include 3D, Carousel, Intro, Onboarding, Sequence, Showcase.
- A circle grows from the center and covers most of the frame in about 400ms. This matches the notes. The corners take until about 550ms.
- The new scene starts playing inside the circle before the wipe ends. It plays by itself, not from scrolling.

## What we changed

| Reference | Ours | Reason |
| --- | --- | --- |
| Logo blurs and fades in about 900ms | Logo breaks into grains in 280ms | A new design, and people should not wait |
| Logo stays for about 2.2s | It leaves as soon as the app is ready | An effect must not hide or cause a wait |
| Heavy blur | At most 4px, in the fallback only | Large blurs can be slow (source: [Guidelines](https://interfaces.rauno.me)) |
| Circle always starts at the center | It starts where the user touched | It shows what caused the change |
| Wipe takes about 400–550ms | 280ms | People should not wait |
| The new scene plays during the wipe | The new scene is still | One thing moves at a time |
| Pale rings, topic icons, the word mark | No set look | That is their design, not motion |
