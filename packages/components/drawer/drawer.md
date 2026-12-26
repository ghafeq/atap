# Drawer

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

A panel from the edge of the screen, for a task that belongs to the page behind it. The page waits until it closes. "shadcn" is [shadcn/studio](https://shadcnstudio.com/docs/components/drawer?base=base). "Ours" is our own choice. It shares its behaviour and its parts with [Dialog](../dialog/dialog.md).

```tsx
<Drawer
  open={open}
  onClose={() => setOpen(false)}
  title="Filter claims"
  footer={<><Button onClick={clear}>Clear</Button><Button variant="primary" onClick={show}>Show 12 claims</Button></>}
>
  …
</Drawer>
```

The page needs the same files as Dialog.

## The designs

| shadcn | How to get it |
| --- | --- |
| Basic, My Goal, with a handle at the bottom | `side="bottom"` |
| Filter, settings, cart, messages, profile | The default, with your own content |
| Scrollable content | By itself: long content scrolls, and the title and the buttons stay |
| Form, contact, feedback, subscribe | `size="medium"`, with your own content |
| Left | `side="start"` |

**Left out:** from the top, because no part of our products comes from there. Without a backdrop, because then the page is not waiting, and that is a different component. A coloured or blurred backdrop, because our rules forbid it.

## Props

| Prop | Values (default first) |
| --- | --- |
| `open`, `onClose` | Required. `onClose` says that people want to leave. The product decides. |
| `title` | Required |
| `description`, `children`, `footer` | |
| `side` | end, start, bottom. `end` is right in English, and left in Arabic. |
| `size` | small (400px), medium (576px). At the bottom it is always medium. |
| `closeOnOutsidePress` | true, false |
| `focusFirst`, `returnTo`, `closeLabel` | As in Dialog |

## Choosing

| For | Use |
| --- | --- |
| A question, or a step that people cannot undo | [Dialog](../dialog/dialog.md) with `mustAnswer` |
| A task where people want to see the page next to it, such as filters or details | Drawer |
| A few choices on a phone, near the thumb | Drawer with `side="bottom"` |
| A long task, or one with its own address | A page |

## Rules (ours)

1. **One side for one kind of task.** Filters always come from the same edge.
2. **On a wide screen, prefer a side or a Dialog.** The bottom is for phones. The page chooses, the drawer does not guess.
3. **In a form, set `closeOnOutsidePress={false}`.** A drag still asks to close it. If typed words would be lost, keep `open` true, and the drawer slides back.
4. **One at a time.** A drawer never opens another one, or a Dialog.
5. **The close button always shows.** Not everybody can drag (source: [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)).

## Dragging

| What | What happens |
| --- | --- |
| A finger on the title or the handle | The drawer follows it exactly, and the page gets lighter |
| A mouse | Drags at the handle. Elsewhere it selects words. |
| It is let go | It closes if its speed would carry it past half its size. It counts 0.2 seconds of that speed (ours). |
| The finger turns back, or the system takes the touch | It slides back |
| A finger on the content | Scrolls. It never drags the drawer. |

## Motion

From the [spec](../../../.claude/skills/motion-design/references/specs/dialog-sheet.md).

| What | Values |
| --- | --- |
| It opens from its edge, and the page dims | `panel`, `ease-enter` |
| It closes the same way back | `panel-exit`, `ease-exit`. The page can be used at once. |
| After a drag | `spring.flick`, at the speed of the hand |
| The page changes its mind meanwhile | `spring.settle`, at the speed it has |
| Escape | It is just gone |
| With reduced motion | It fades in its place. It still follows a finger. |

## Checked

- 8 tests. In one desktop browser: light and dark, Berry (words 5.0 or higher) and Lime, a drag with the mouse, sent touches (slow, fast, sideways, taken away, opened again halfway), right to left, reduced motion, 375px, and 320px with text at 200%.
- **Not checked:** a real finger, a real phone with its keyboard open, a screen reader, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:drawer`, and look at it in light and dark, at 320px and 1024px or wider. The shared code is in `../dialog/use-layer.ts` and `../dialog/parts.tsx`, so check Dialog too.
