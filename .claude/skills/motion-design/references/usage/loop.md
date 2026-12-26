# Using Loop

Status: approved.
How it moves, and why: [specs/loop.md](../specs/loop.md). Try it: run `npm run example:loop` in `packages/motion`, then open `http://localhost:4406`.

## When to use

- Work goes on for more than a few seconds, and nobody knows how long it will take. An example is an assistant that is thinking.
- One place on the screen shows it.

## When to avoid

| Case | Do this instead | Reason |
| --- | --- | --- |
| Decoration, or a button that should look special | A still picture | Nothing is going on, so there is nothing to show |
| Short waits | Words, or nothing | A slow drift says nothing in one second |
| The progress is known | Show the progress | It says more than "still going" |
| Two at once | One Loop for the whole task | They fight for the eye |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `active` | boolean | required | True only while work goes on. Interaction sets it. Loop only reads it. |
| `paused` | boolean | `false` | The user paused the motion. The work itself goes on. |
| `colors` | three CSS colors | required | Any CSS color, such as `"var(--brand)"`, `"#fff"` or `"oklch(0.7 0.1 40)"`. They follow the theme. Transparency is dropped. A color the browser cannot read becomes gray. |
| `children` | React nodes | none | Something on top that stays still, such as an icon. |
| `className` | string | none | For the size and shape. Without a size there is nothing to see. |

There is no "finished" callback, because motion never sets state.

## What interaction must do

- Set `active` when the work starts, and clear it when the work ends, fails or is cancelled.
- Offer a way to pause when the loop starts by itself, lasts over five seconds and sits next to other content (source: [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)).
- Say in words that work is going on, in an element with `role="status"`. The drift is easy to miss, and with reduced motion it is not there.
- Show an error at once. Do not wait for the drift to stop.
- Check that anything on top has enough contrast against all three colors, in every theme.
- For an in-app reduced-motion setting, put `data-reduced-motion="true"` on a parent. The system setting works by itself. Both also count while work goes on.

To check the motion slowly, set `--motion-time-scale: 10` on a parent before the work starts. For the CSS fallback, multiply `--motion-duration-loop` too. Do not ship it.

## Correct

```tsx
"use client";

import { useState } from "react";
import { Loop, type LoopProps } from "@design-system/motion/loop";

const COLORS: LoopProps["colors"] = ["var(--orb-1)", "var(--orb-2)", "var(--orb-3)"];

export function Assistant({ thinking, error }: { thinking: boolean; error?: string }) {
  const [paused, setPaused] = useState(false);

  return (
    <div>
      <Loop active={thinking} paused={paused} colors={COLORS} className="orb" />
      <p role="status">{error ?? (thinking ? "Thinking…" : "Ready.")}</p>
      {thinking && (
        <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          Pause motion
        </button>
      )}
    </div>
  );
}
```

The drift follows the real work, words say the same thing, and the user can pause it. The colors come from tokens, so a new theme changes them too.

## Incorrect

```tsx
<Loop active colors={["--brand", "#ffff0", "transparent"]} className="orb">
  <button onClick={openMenu}>New</button>
</Loop>
```

- **`active` is always true:** nothing is going on, so the motion says something false. It also uses battery all day.
- **No pause and no words:** some people cannot ignore the motion, and others cannot see it.
- **Colors that do not work:** `"--brand"` needs `var()` around it, and `"#ffff0"` has five digits, so both become gray. `"transparent"` becomes black. TypeScript cannot catch this.
