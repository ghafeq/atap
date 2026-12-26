# Using Pop

Status: approved.
How it moves, and why: [specs/pop.md](../specs/pop.md). Try it: run `npm run example:pop` in `packages/motion`, then open `http://localhost:4400`.

## When to use

- A small group of thumbnails or avatars arrives together. The motion shows that they are one set.
- People see it rarely, such as in onboarding, or when an empty state fills up. Something seen often becomes a wait.

## When to avoid

| Case | Do this instead | Reason |
| --- | --- | --- |
| A list people open many times a day | Show it at once | Repeated motion feels slow |
| Refreshed or sorted data | Change it in place | Nothing new has arrived |
| A keyboard shortcut opens it | `transition="none"` | Shortcuts are used often and must feel instant |
| Menus and panels | The `popup` or `panel` tokens with `scale.enter` | 0.6 is too large a change for a big surface |
| `spread` in a row that wraps | `layout="in-place"` | Spread assumes one straight row |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | React nodes | required | Each child is one item. Give each a `key`. |
| `shown` | boolean | required | Interaction sets it. Pop only reads it. |
| `transition` | `"stagger"`, `"together"`, `"none"` | `"stagger"` | How items start from rest. `together`: all at once. `none`: no motion, in or out. If Pop is still moving, it always turns back smoothly, all items together. |
| `layout` | `"in-place"`, `"spread"` | `"in-place"` | `spread`: items travel out from the middle of the row. |
| `itemGap` | number, in pixels | none | Only with `spread`, and required there. From the center of one item to the center of the next. |
| `className` | string | none | For layout only, such as the gap. |

There is no "finished" callback, because motion never sets state.

## What interaction must do

- Load `tokens.css` once for the whole app.
- On Escape, pass `transition="none"`. Pop turns back smoothly if it is still moving, and is instant if it is not. Never use a timer to find out.
- Move the focus if a focused item gets hidden. Otherwise keyboard users lose their place.
- For an in-app reduced-motion setting, put `data-reduced-motion="true"` on a parent. The system setting works by itself.

## Correct

```tsx
"use client";

import { useState } from "react";
import { Pop } from "@design-system/motion/pop";

const people = [
  { id: "a", name: "Ana" },
  { id: "b", name: "Ben" },
  { id: "c", name: "Cy" },
];

export function Invited() {
  const [shown, setShown] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setShown(true)}>Show who is invited</button>
      <Pop shown={shown}>
        {people.map((person) => (
          <span key={person.id}>{person.name}</span>
        ))}
      </Pop>
    </>
  );
}
```

Pop stays mounted, `shown` holds the state, and each item has its own key. It can be shown and hidden at any moment. Pop handles the rest.

## Incorrect

```tsx
{shown && (
  <Pop shown className="slow-bouncy-pop">
    <div>
      {people.map((person, index) => (
        <span key={index}>{person.name}</span>
      ))}
    </div>
  </Pop>
)}
```

- **`shown &&` around Pop:** it leaves the page at once, so it cannot fade out or turn back midway.
- **One `<div>` around all items:** Pop sees a single child, so nothing arrives one after another.
- **`key={index}`:** adding a person at the front gives every item the wrong identity.
- **A class that changes the motion:** the values no longer come from the tokens. `className` is for layout only.
