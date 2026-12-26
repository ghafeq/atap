# Using Roll

Status: approved.
How it moves, and why: [specs/roll.md](../specs/roll.md). Try it: run `npm run example:roll` in `packages/motion`, then open `http://localhost:4401`.

## When to use

- **`digits`:** a number or short code changes in place, such as a total, or an amount typed on an on-screen keypad. The motion shows which characters changed and which way the value went.
- **`item`:** one small picture replaces another, such as the flag of a selected currency.

## When to avoid

| Case | Do this instead | Reason |
| --- | --- | --- |
| Typing on a real keyboard, or arrow keys | `transition="none"` | Repeated often, so motion feels slow |
| A number that ticks all the time | `transition="none"` | Constant movement distracts and carries no news |
| Error messages | Show them at once, outside Roll | People need them now |
| Sentences or names | Change the text at once | Matching letters in two words means nothing |
| Full scenes or large pictures | Reveal | An item travels its full height, which is too far for a big surface |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"digits"`, `"item"` | required | Which kind of value it shows. |
| `direction` | `"up"`, `"down"` | required | `up`: the new part comes from below. Interaction sets it together with the value. |
| `transition` | `"roll"`, `"none"` | `"roll"` | `none`: the value just changes. If it is the old value and that is still leaving, Roll turns back. Read only when the value changes. |
| `value` | string | required for `digits` | The formatted text, such as `"$1,250"`. |
| `align` | `"start"`, `"end"` | `"end"` | Only for `digits`. `start` for typing, `end` for totals. |
| `itemKey` | string | required for `item` | Names the current item. Roll turns when it changes. |
| `children` | React nodes | required for `item` | The current item. |

There is no "finished" callback, because motion never sets state.

## What interaction must do

- Load `tokens.css` once for the whole app.
- Change the value and `direction` in the same update.
- To cancel, set the old value back. Roll turns around from where it is.
- On Escape, pass `transition="none"` with it. Roll turns back smoothly if it is still moving, and is instant if it is not. Never use a timer to find out.
- Format the number, and keep the same number of decimals with `align="end"`.
- Announce a change if people must know about it. Roll gives screen readers the value as plain text, but does not announce it.
- For an in-app reduced-motion setting, put `data-reduced-motion="true"` on a parent. The system setting works by itself.

## Correct

```tsx
"use client";

import { useState } from "react";
import { Roll, type RollDirection } from "@design-system/motion/roll";

const PRICE = 125;

export function Total() {
  const [{ count, direction }, setOrder] = useState<{ count: number; direction: RollDirection }>({
    count: 1,
    direction: "up",
  });

  return (
    <>
      <button type="button" onClick={() => setOrder({ count: count + 1, direction: "up" })}>
        Add one
      </button>
      <Roll
        variant="digits"
        value={`$${(count * PRICE).toLocaleString("en-US")}`}
        direction={direction}
      />
    </>
  );
}
```

The value and the direction change together, the text is already formatted, and Roll stays mounted.

## Incorrect

```tsx
<Roll
  key={total}
  variant="digits"
  value={String(total)}
  direction="up"
/>
<input onChange={(event) => setTotal(Number(event.target.value))} />
```

- **`key={total}`:** every change makes a new Roll, so there is no old value to roll from.
- **`direction="up"` all the time:** when the total goes down, the motion says it went up.
- **Rolling while someone types on a real keyboard:** pass `transition="none"` there.
