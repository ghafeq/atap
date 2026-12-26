# Using Sequence

Status: approved.
How it moves, and why: [specs/sequence.md](../specs/sequence.md). Try it: run `npm run example:sequence` in `packages/motion`, then open `http://localhost:4403`.

## When to use

- **`success`:** a rare task is complete, such as finishing setup. A badge, a tick and a message arrive in order.
- **`reveal`:** a wait is over, and there is something to do next. An object already on screen moves to its new place, and its details appear.

## When to avoid

| Case | Do this instead | Reason |
| --- | --- | --- |
| Everyday saves | The result inside the button, with its `status` | Repeated motion becomes a burden |
| Errors | Show them at once | People need them now |
| A page that loads already finished | `transition="none"` | Nothing just changed |
| Work that is still going on | Loop | Sequence says the work is over |
| Making a short wait look longer | Set `done` as soon as the work ends | Motion must never make people wait |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"success"`, `"reveal"` | required | Which result it shows. |
| `done` | boolean | required | Interaction sets it when the work is really finished. Sequence only reads it. |
| `transition` | `"sequence"`, `"none"` | `"sequence"` | `none`: the change is instant at rest. Midway, it still turns back smoothly. Read only when `done` changes. |
| `className` | string | none | For layout only, such as the gap between the parts. |
| `badge` | React nodes | required for `success` | The badge shape, without a tick. Sequence draws the tick. |
| `message` | React nodes | required for `success` | What was finished. |
| `sweep` | boolean | `false` | Only for `success`. One light sweep across the badge, for rare moments. |
| `object` | React nodes | required for `reveal` | Stays on screen and moves to its new place. |
| `waiting` | React nodes | required for `reveal` | Text shown while waiting. |
| `details` | React nodes | required for `reveal` | Appears when `done` is true. |

Colors are design, not motion. Set them with these CSS variables on Sequence or a parent: `--sequence-tick`, `--sequence-light` and `--sequence-badge-radius`.

There is no "finished" callback, because motion never sets state.

## What interaction must do

- Load `tokens.css` once for the whole app.
- Keep Sequence mounted, and change `done`.
- On Escape, pass `transition="none"`. Sequence turns back smoothly if it is still moving, and is instant if it is not. Never use a timer to find out.
- Announce the result to screen readers, for example with `role="status"`. Sequence does not announce it.
- Move the focus if a part that leaves has it. Otherwise keyboard users lose their place.
- For `reveal`, give Sequence a fixed height, or put nothing after it. Content below jumps when the height changes.
- For `reveal`, center Sequence in its space. The object moves only if the layout moves it.
- For an in-app reduced-motion setting, put `data-reduced-motion="true"` on a parent. The system setting works by itself.

## Correct

```tsx
"use client";

import { useState } from "react";
import { Sequence } from "@design-system/motion/sequence";

export function Setup({ finishSetup }: { finishSetup: () => Promise<void> }) {
  const [done, setDone] = useState(false);

  const finish = async () => {
    await finishSetup();
    setDone(true);
  };

  return (
    <>
      <button type="button" onClick={finish}>Finish setup</button>
      <Sequence
        variant="success"
        done={done}
        badge={<div style={{ width: 72, height: 72, borderRadius: "50%", background: "gray" }} />}
        message="Setup is complete"
      />
      <p role="status" className="visually-hidden">{done && "Setup is complete"}</p>
    </>
  );
}
```

`done` changes only when the work has ended, Sequence stays mounted, and the result is announced. `visually-hidden` stands for your own class that hides text from sight only. A real page also handles errors, at once and outside Sequence.

## Incorrect

```tsx
{saved && (
  <Sequence
    variant="success"
    done
    sweep
    badge={<CheckIcon />}
    message="Saved"
  />
)}
<button onClick={() => { save(); setTimeout(() => setSaved(true), 1500); }}>Save</button>
```

- **`setTimeout`:** it shows success after a fixed time, even when the save is still running or has failed.
- **An everyday save:** a full sequence with a light sweep each time becomes a burden.
- **`saved &&` around Sequence:** it leaves the page at once, so it cannot fade out.
- **`CheckIcon` as the badge:** Sequence draws its own tick, so there would be two.
