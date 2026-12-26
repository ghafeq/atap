# Using Track

Status: approved.
How it moves, and why: [specs/track.md](../specs/track.md). Try it: run `npm run example:track` in `packages/motion`, then open `http://localhost:4404`.

## When to use

- A row where exactly one item is chosen, such as cards or an icon picker. The motion shows where you are in the row.
- Something else must move with the row, such as a marker on a timeline.

## When to avoid

| Case | Do this instead | Reason |
| --- | --- | --- |
| A list people read | A normal scrolling list | Stopping on items gets in the way of reading |
| A row that moves by itself | Leave it still | Nothing changed, so there is nothing to show |
| Arrow keys | `transition="none"` | Pressed often, so motion feels slow |
| A jump over many items | Start two or three items away, then select | More than that is only a blur |
| Dragging a full screen closed | Nothing yet | It has no spec |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | React nodes | required | Each child is one item. Give each a `key`. |
| `selectedIndex` | number | required | Interaction sets it. Track only reads it. The first item is 0. |
| `scrollerRef` | React ref | none | The element that scrolls. Interaction listens to it. |
| `linked` | React nodes | none | Parts that move with the row. Their CSS reads `--track-position`. |
| `unselectedScale` | number | `1` | Size of items that are not selected. 1 means no growth. |
| `transition` | `"track"`, `"none"` | `"track"` | `none`: the row jumps. On its way back to where it came from, it still turns around. |
| `className` | string | none | For layout only. Set the space between items with `--track-gap`. |

**`restingIndex(scroller)`** gives the item the row has stopped on, or `null` while it is still moving. Call it when the scroller sends `scrollend`.

There is no "finished" callback, because motion never sets state.

## What interaction must do

- Listen to `scrollend`, read `restingIndex`, and set `selectedIndex`. Skip `null`.
- Change text, prices and charts at once when `selectedIndex` changes. Do not wait for the row.
- Make the row work with the keyboard. One Tab stop for the row and arrow keys inside it works well. In right-to-left rows, ArrowLeft is "next".
- On Escape, set the item before, with `transition="none"`. Track turns around if it is still moving, and is instant if it is not. Never use a timer to find out. If the focus is on an item, move it along.
- Mark the selected item with more than size, such as color. With reduced motion, size alone is easy to miss.
- Give Track a width, or a parent that has one. The items never set its width.
- For an in-app reduced-motion setting, put `data-reduced-motion="true"` on a parent. The system setting works by itself.

To check the motion slowly, set `--motion-time-scale: 10` on a parent. It does not slow a finger. Do not ship it.

## Correct

```tsx
"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { restingIndex, Track, type TrackProps } from "@design-system/motion/track";

const plans = ["Small", "Medium", "Large"];

export function Plans() {
  const [{ selectedIndex, transition }, setView] = useState<
    Pick<TrackProps, "selectedIndex" | "transition">
  >({ selectedIndex: 0 });
  const scroller = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const row = scroller.current;
    if (!row) return;
    const onRest = () => {
      const index = restingIndex(row);
      if (index !== null) setView({ selectedIndex: index });
    };
    row.addEventListener("scrollend", onRest);
    return () => row.removeEventListener("scrollend", onRest);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // The arrow points to where the row goes, so right-to-left turns it around.
    const right = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const by = { ArrowLeft: -right, ArrowRight: right }[event.key];
    if (by === undefined) return;
    event.preventDefault();
    const next = Math.min(plans.length - 1, Math.max(0, selectedIndex + by));
    setView({ selectedIndex: next, transition: "none" });
    items.current[next]?.focus({ preventScroll: true });
  };

  return (
    <div role="radiogroup" aria-label="Plan" onKeyDown={onKeyDown}>
      <Track selectedIndex={selectedIndex} transition={transition} scrollerRef={scroller}>
        {plans.map((plan, index) => (
          <button
            key={plan}
            ref={(element) => {
              items.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={index === selectedIndex}
            tabIndex={index === selectedIndex ? 0 : -1}
            onClick={() => setView({ selectedIndex: index })}
          >
            {plan}
          </button>
        ))}
      </Track>
    </div>
  );
}
```

A swipe, a tap and the arrow keys all set the same state, and `null` is skipped.

## Incorrect

```tsx
<Track
  selectedIndex={selected}
  scrollerRef={scroller}
  linked={<div className="marker" style={{ left: `${selected * 50}%`, transition: "left 0.3s" }} />}
>
  {plans.map((plan) => <div key={plan} onClick={() => choose(plan)}>{plan}</div>)}
</Track>

scroller.current.onscroll = () => {
  setSelected(Math.round(scroller.current.scrollLeft / 200));
};
```

- **Choosing on every `scroll`:** the row is still moving, so the choice flickers from item to item. Wait for `scrollend`.
- **`scrollLeft / 200`:** it breaks when an item changes width, and in right-to-left rows. `restingIndex` measures the real places.
- **A marker with its own transition:** it runs behind the finger. Use `--track-position` in its CSS.
- **`div` with `onClick`:** it cannot be reached with the keyboard.
