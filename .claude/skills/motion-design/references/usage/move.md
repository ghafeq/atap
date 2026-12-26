# Using Move

Status: approved.
How it moves, and why: [specs/move.md](../specs/move.md). Try it: run `npm run example:move` in `packages/motion`, then open `http://localhost:4402`.

## When to use

- A card, thumbnail or row opens into its own full screen. The motion shows that both are the same object, and on close, which card it was.

## When to avoid

| Case | Do this instead | Reason |
| --- | --- | --- |
| The detail did not come from something on screen | A fade | A false link teaches the wrong map |
| Views people switch between all day | `transition="none"` | Repeated motion feels slow |
| A keyboard shortcut opens it | `transition="none"` | Shortcuts must feel instant |
| A menu, or a dialog that does not fill the screen | The `popup` or `panel` tokens | Move always fills the screen |
| Closing by dragging | Nothing yet | It has no spec |

## Props

**`Move`**

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | boolean | required | Interaction sets it. Move only reads it. |
| `card` | React nodes | required | What shows in the page while closed. Use one outer element. |
| `detail` | React nodes | required | What fills the screen while open. Use one outer element with a solid background. |
| `transition` | `"move"`, `"none"` | `"move"` | `none` starts no motion. If Move is already moving, it still turns back smoothly. |

**`MoveShared`** wraps a part that looks the same in both places, such as a picture or title.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | string | required | Use the same name once in `card` and once in `detail`. |
| `children` | React nodes | required | The part itself. |

There is no "finished" callback, because motion never sets state.

## What interaction must do

- Load `tokens.css` once for the whole app.
- Move the focus into the detail when it opens, and back to the button that opened it when it closes.
- Stop the page behind from scrolling, and make it `inert`, while the detail is open. Without this, `aria-modal="true"` is not true. Never make a parent of Move `inert`, because the detail is inside it.
- Handle Escape, and pass `transition="none"` with it. Move turns back smoothly if it is still moving, and closes at once if it is not.
- For an in-app reduced-motion setting, put `data-reduced-motion="true"` on a parent. The system setting works by itself.

The hook `useModal` does the focus, scroll, `inert` and Escape parts. See "Correct".

To check the motion slowly, set `--motion-time-scale: 10` on a parent. It slows only the spring, so slow the time tokens by the same amount. Do not ship it.

## Correct

```tsx
"use client";

import { useRef, useState } from "react";
import { useModal } from "@design-system/motion/interaction/use-modal";
import { Move, type MoveProps, MoveShared } from "@design-system/motion/move";

export function Place() {
  const [{ open, transition }, setView] = useState<Pick<MoveProps, "open" | "transition">>({
    open: false,
  });
  const card = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useModal({
    open,
    dialog,
    focusFirst: close,
    returnTo: card,
    onEscape: () => setView({ open: false, transition: "none" }),
  });

  return (
    <Move
      open={open}
      transition={transition}
      card={
        <button ref={card} type="button" onClick={() => setView({ open: true })}>
          <MoveShared name="title">Lake</MoveShared>
        </button>
      }
      detail={
        <article
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label="Lake"
          tabIndex={-1}
          style={{ background: "white" }}
        >
          <MoveShared name="title">Lake</MoveShared>
          <button ref={close} type="button" onClick={() => setView({ open: false })}>Close</button>
          <p>A quiet place in the hills.</p>
        </article>
      }
    />
  );
}
```

Move stays mounted, the title travels, and the detail has a solid background. `useModal` does the interaction part:
- The focus moves to Close, and back to the card at the end.
- Everything beside Move is `inert`, so Tab, taps and screen readers cannot reach it. No parent of Move is, because the detail is inside it.
- The page behind does not scroll.
- Escape calls `onEscape`. The page decides to close.

The hook is in `packages/motion/interaction/use-modal.ts`, outside the motion components. Use it for one dialog at a time. If the page shifts when its scrollbar goes away, set `scrollbar-gutter: stable` on `html`.

## Incorrect

```tsx
<div onClick={() => setOpen(true)}>
  <Move
    open={open}
    card={<MoveShared name="title">Lake</MoveShared>}
    detail={
      open && (
        <>
          <MoveShared name="heading">Lake</MoveShared>
          <p>A quiet place in the hills.</p>
        </>
      )
    }
  />
</div>
```

- **The click handler is around Move:** clicks in the detail reach it too. Put a button inside `card`. A plain `div` also cannot be reached with the keyboard.
- **`open &&` in the detail:** the content is gone the moment closing starts, so an empty surface shrinks back.
- **Two different names:** `title` and `heading` do not match, so the title fades out and in like two objects.
- **No `useModal`:** the page behind can still be reached with Tab, and nothing handles Escape.
- **No outer element and no background:** the page shows through the text while the surface grows.
