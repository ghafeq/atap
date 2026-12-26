# Loop

Status: approved. Built and approved.
Device-tested: not yet. Left to test: a phone, Safari, Firefox and the system reduced-motion setting.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that something is alive and still working. Color drifts slowly inside a shape, for as long as the work goes on.

Principle 1 says motion must tell the user about a change. Here the news is "it is still going". So Loop runs only while that is true. When nothing is happening, it is still.

**Use for:** an assistant that is listening or thinking, or a long task that runs in the background.

**Do not use for:**
- Decoration, or making a button look special. A loop with no news has no purpose.
- Short waits. A slow drift says nothing in one second.
- A task with known progress. Show the progress.
- More than one place on a screen. Two loops fight for the eye.

## Start

`active` is false. The shape shows its colors, at rest.

## End

A loop has no end of its own. When `active` becomes false, the drift slows down and stops where it is. The colors stay as they are, so nothing jumps.

## Order of steps

1. Interaction sets `active` to true.
2. The drift speeds up from still to full speed in 280ms.
3. The colors flow at a steady pace. There is no beat, no flash and no change of size.
4. `active` becomes false. The drift slows to still in 280ms. Drawing stops.

The shape, its edge and anything on top of it never move. Only the color does, so an icon on top stays easy to read.

## Tokens used

| Part | Token |
| --- | --- |
| Speeding up and slowing down | `webglSpeed.panel` |
| One full round of the colors | `--motion-duration-loop`, or `duration.loop` in WebGL |
| Canvas fades in over the still picture | `--motion-duration-panel`, `--motion-ease-enter` |

**Why 12000ms (ours):**
- **Reason:** slow enough not to pull the eye from reading, but fast enough to see that it lives.
- **Hint from the reference:** the color goes from pale to full and back to pale in about 11 seconds.
- **The 300ms rule does not apply.** That rule is about people waiting for motion to end. Nobody waits for a loop to end.

## When interrupted

- **`active` changes while it speeds up or slows down:** it heads for the new speed from its current speed.
- **The shape leaves the screen, or the tab is hidden:** drawing stops (source: [Guidelines](https://interfaces.rauno.me)). It continues later from the same colors. The time away does not count, so there is no jump.
- **The user pauses it:** interaction sets `paused`. It slows to still, even though `active` is true.

**A pause is needed.** The web accessibility standard asks for a way to pause, stop or hide motion that starts by itself, lasts more than five seconds and sits next to other content (source: [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)). Interaction owns that control. Loop only reads the result.

## When cancelled

Cancel belongs to interaction. It sets `active` to false, and Loop slows to still. If the work fails, the error appears at once and does not wait for the drift to stop.

## Reduced version

One still picture of the colors. No canvas is created.

It turns on with the system setting, or with `data-reduced-motion="true"` on a parent.

In every version, words must also say that work is going on. A slow drift is easy to miss, and some people cannot see it.

## Technique

**WebGL2.** Colors that flow into each other and bend near the edge of glass must be worked out for each pixel. CSS cannot do that.
- Keep one number for the place in the loop. Each frame, add the time passed × the current speed. This gives the same drift at 60 and 120 frames a second.
- Make the end of the round match its start, so there is no visible seam.
- Draw only while the drift is above 1% of full speed. At rest there is no cost.
- Do not go through React state for each frame (source: [Guidelines](https://interfaces.rauno.me)).
- The canvas ignores the pointer, so taps reach the button behind it (source: [Guidelines](https://interfaces.rauno.me)). Screen readers skip it.

**CSS fallback:** two soft radial gradients turn slowly inside the shape. Use radial gradients and not blurred boxes, which show bands (source: [Guidelines](https://interfaces.rauno.me)). It pauses at once and does not slow down. Use it when WebGL2 is missing, fails to start or is lost midway.

**Next.js:** the server sends the still picture. The canvas starts in the browser, on top of it.

**WebGL or CSS, side by side (still frames, at 32, 64, 220 and 320px):**
- **At 32 and 64px** the two look much alike.
- **At 220px and more** they are easy to tell apart. WebGL keeps three clean colors that bend into each other. In CSS the blends turn gray, and each color has a bright point.
- **Decided:** keep WebGL, with CSS as the fallback. The difference is clear at large sizes.

**Colors:** they come from the design system as a prop. Any CSS color works, also `var(--token)`. An icon on top must have enough contrast against every one of them.
1. CSS holds them as real colors (`@property`), so the browser resolves variables, `light-dark()` and every format.
2. The browser paints each one on a single pixel, and we read the numbers back. WebGL gets those numbers. The CSS picture gets the same ones, so both always match.
3. When the theme changes, the colors change at once and the drift goes on. The browser tells us with `transitionrun`. The transition itself shows nothing, because `step-start` jumps to the end. Fading the theme would break the "no motion when switching theme" rule.

| Color | What happens | Reason |
| --- | --- | --- |
| Cannot be read, such as `#ggg` or a missing variable | Gray. The other two stay right. | It is easy to notice, and nothing breaks |
| See-through | The transparency is dropped. `transparent` becomes black. | The canvas has no page behind it to show |
| Brighter than a normal screen can show | The nearest normal color | WebGL draws in the normal range (sRGB) |

Code: `packages/motion/components/loop.tsx`, `loop-engine.ts`, `loop.css` and `loop.types.ts`, and `packages/motion/webgl/drift.ts`, `drift.shaders.ts` and `css-colors.ts`. It shares `webgl/program.ts` with the dust in Reveal.

**To use it:** see [usage/loop.md](../usage/loop.md). Example: `packages/motion/examples/loop/`. Load `tokens.css` once for the whole app. Loop loads its own CSS. Set its size and corner radius with `className`.

## Changed while building

| Change | Reason |
| --- | --- |
| The canvas starts at the first `active`, not when the page loads | A shape that never works should cost nothing |
| The canvas fades in over the still picture | The two pictures are close but not the same, so a cut would show |
| After it stops, the canvas stays with its last picture | The colors must not jump when the drift ends |
| In CSS, both gradients turn the same way | Turning against each other, one color covered the other completely |
| After a lost context, CSS takes over until the next time work starts | Then it tries WebGL again. Trying at once could fail again and again. |
| Switching on reduced motion midway removes the canvas. Switching it off brings the drift back if work still goes on | A loop can run for minutes, so it must listen |
| Reduced motion also works from `data-reduced-motion="true"` on a parent | The system setting was the only way in, so an in-app switch could not turn it on |
| `--motion-time-scale` on a parent slows the drift, and 0 stops it. It is read when work starts or stops | The speed comes from `tokens.ts`, so changing the CSS tokens could not slow it for checking |
| `colors` takes any CSS color, and follows the theme | It took only six-digit hex, so color tokens did not work, and `#fff` drew a wrong color |
| The color transition is `!important` | Many pages switch off all transitions while the theme changes. The canvas would then keep the old colors. |
| New `className` prop | The page needs a way to set the size and shape |

**Known limits**
- When a context is lost midway, the colors change place once.
- With reduced motion, the still picture is the CSS one, so no WebGL is used at all.
- After a theme change the new colors come one frame later than the rest of the page.
- In a browser without `@property`, a new theme shows only when work starts again.
- If a product sets `--motion-duration-feedback` to 0, the same happens.

## Links studied

We read the description and tags. We also looked at still frames of the video, half a second apart. We did not judge it at full speed, so all times are estimates.

**[3D Glass Gradient](https://60fps.design/shots/wabi-new-button-glass-gradient-3d-animation)**
- Tags: 3D, Button, Card, Color, Idle Animation, Liquid Glass, Morph, Skeuomorphic.
- Color drifts inside a glass ball. The plus sign on top and the ball itself stay still. This matches the notes.
- The color floods in from the rim, fills the ball, then drains to pale. One round takes about 11–14 seconds.
- The rounds are not the same. We saw no exact repeat in 27 seconds.
- It runs all the time, with no link to any state.
- The page says the color also pulses. We saw it flood and drain, but no quick beat.

## What we changed

| Reference | Ours | Reason |
| --- | --- | --- |
| Runs all the time on a button | Runs only while work goes on | Motion needs a purpose |
| Color floods the whole ball, then drains away | An even drift with a steady amount of color | Big changes pull the eye from reading |
| No way to pause, as far as we can see | Interaction can pause it | People must be able to stop long motion |
| Glass ball with red, coral, gold and lavender | Any shape, with our own colors | That is their design, not motion |
