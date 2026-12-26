# Using Reveal

Status: approved.
How it moves, and why: [specs/reveal.md](../specs/reveal.md). Try it: run `npm run example:reveal` in `packages/motion`, then open `http://localhost:4405`.

## When to use

- **`wipe`:** one full scene gives way to another on a rare step, such as an introduction. The circle opens from the place the user touched.
- **`dust`:** a picture, such as a logo, gives way to the scene behind it. Use it once, when an app or a big moment opens.

If you are not sure, use `wipe`. It is CSS only and works with any content.

## When to avoid

| Case | Do this instead | Reason |
| --- | --- | --- |
| Normal page changes | No motion | People see them too often |
| Hiding a wait | Show the real state, or [Loop](../specs/loop.md) | An effect must never keep people waiting |
| A card that opens | [Move](move.md) | It is the same object, so it must stay one object |
| Dust on text or buttons | `wipe` | WebGL can only draw a picture file |
| Keyboard shortcuts | `transition="none"` | Pressed often, so motion feels slow |

## Props

Both variants:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"wipe"`, `"dust"` | required | Which of the two. |
| `children` | React nodes | required | The new scene. |
| `revealed` | boolean | required | Interaction sets it. Reveal only reads it. |
| `transition` | `"reveal"`, `"none"` | `"reveal"` | `none` starts no motion. If Reveal is already moving, it still turns back smoothly. |
| `className` | string | none | For layout only, such as the size of the frame. |

Only `wipe`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `from` | React nodes | required | The scene that is there first. |
| `origin` | `{ x, y }` | the center | Where the circle starts. 0 is the left or top edge, 1 the right or bottom. A new one counts from the next time the circle is at rest. |

Only `dust`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | string | required | Address of the picture. |
| `alt` | string | required | Text for screen readers. Use `""` if the picture is only decoration. |

There is no "finished" callback, because motion never sets state.

## What interaction must do

- Set `revealed` as soon as the new scene is ready. Never delay it for the effect.
- Move the focus into the new scene. The covered scene cannot be used, so focus inside it is lost.
- Work out `origin` from the tap. Leave it out for a key press, so the circle opens from the center.
- On Escape, pass `transition="none"`. Reveal turns back smoothly if it is still moving, and swaps at once if it is not. Never use a timer to find out.
- Give the new scene a solid background, or the old one shows through it.
- For an in-app reduced-motion setting, put `data-reduced-motion="true"` on a parent. The system setting works by itself.

**For `dust`:** a picture from another site needs permission from that site (CORS). Without it, or without WebGL, the picture fades instead.

To check the motion slowly, multiply the time tokens on a parent, and set `--motion-time-scale: 10` for the dust. Do not ship it.

## Correct

```tsx
"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Reveal, type RevealOrigin } from "@design-system/motion/reveal";

export function Intro() {
  const [revealed, setRevealed] = useState(false);
  const [origin, setOrigin] = useState<RevealOrigin>();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (revealed) heading.current?.focus({ preventScroll: true });
  }, [revealed]);

  const start = (event: MouseEvent<HTMLElement>) => {
    // A key press has no place, so the circle opens from the center.
    if (event.detail > 0) {
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
      setOrigin({ x: (event.clientX - left) / width, y: (event.clientY - top) / height });
    }
    setRevealed(true);
  };

  return (
    <Reveal
      variant="wipe"
      revealed={revealed}
      origin={origin}
      className="intro"
      from={
        <button type="button" className="fill" onClick={start}>
          Start
        </button>
      }
    >
      <section className="fill solid">
        <h1 ref={heading} tabIndex={-1}>
          Your plan
        </h1>
      </section>
    </Reveal>
  );
}
```

The button fills the frame, so its own box gives the origin. The new scene works, and has the focus, from the first moment.

## Incorrect

```tsx
useEffect(() => {
  const timer = setTimeout(() => setRevealed(true), 2000);
  return () => clearTimeout(timer);
}, []);

<Reveal variant="dust" src="https://other-site.example/logo.png" alt="" revealed={revealed}>
  <Home />
</Reveal>
```

- **A timer keeps people on the logo:** the app may be ready long before. Set `revealed` when it is.
- **`alt=""` on a logo:** screen readers then say nothing. Give the name.
- **A picture from another site:** without its permission there is no dust, only the fade. Serve the file yourself.
