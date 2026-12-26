# Dialog

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

A question or a short task on top of the page. The page waits until it closes. "shadcn" is [shadcn/studio](https://shadcnstudio.com/docs/components/dialog?base=base), and "W3C" is the [Dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). "Ours" is our own choice.

```tsx
const [open, setOpen] = useState(false);

<Dialog
  mustAnswer
  open={open}
  onClose={() => setOpen(false)}
  title="Delete this claim?"
  description="You cannot undo this."
  footer={<><Button onClick={keep}>Keep it</Button><Button variant="danger" onClick={remove}>Delete</Button></>}
/>
```

The page needs `styles.css` from `packages/typography`, `/icons.svg`, and `tokens.css` from `color`, `spacing`, `sizing`, `icon`, `shape`, `border`, `elevation`, `layout` and `motion`.

## The designs

| shadcn | How to get it |
| --- | --- |
| Alert Dialog | `mustAnswer` |
| Alert Dialog with icon, destructive | `mustAnswer` and `status`, with a danger button |
| Scrollable, sticky header, sticky footer | By itself: long content scrolls, and the title and the buttons stay |
| Fullscreen | `size="full"` |
| Terms, sign in, rating, invite and the other forms | `size="medium"`, with your own content |

**Left out:** the eight places at the sides and corners of the screen. A dialog belongs to the whole page, so it stands in the middle.

## Props

| Prop | Values (default first) |
| --- | --- |
| `open`, `onClose` | Required. `onClose` says that people want to leave. The product decides. |
| `title` | Required |
| `description`, `children`, `footer` | |
| `size` | small (400px), medium (576px), full |
| `status` | none, info, success, warning, danger. Shows an icon. |
| `mustAnswer` | false, true. No close button, and a press beside it does nothing. |
| `closeOnOutsidePress` | true. With `mustAnswer`: false. |
| `focusFirst` | The dialog itself. With `mustAnswer`, the first button in the footer. |
| `returnTo` | What had the focus before |
| `closeLabel` | "Close" |

## Choosing

| For | Use |
| --- | --- |
| A step that people cannot undo | Dialog with `mustAnswer` |
| A step that people can undo | Do it, and offer Undo in a [Toast](../toast/toast.md) |
| A short task that belongs to this page | Dialog |
| A long task, or one with its own address | A page |
| News that needs no answer | [Alert](../alert/alert.md) or [Toast](../toast/toast.md) |

## Rules (ours)

1. **The title is the question, and the button is the answer.** "Delete this claim?" and "Delete", never "Are you sure?" and "Yes".
2. **The way out comes first, the main button last.**
3. **In a form, set `closeOnOutsidePress={false}`.** Nobody should lose what they typed by a press beside it.
4. **While work goes on, keep it open.** Show it in the button with `loading`, and ignore `onClose`.
5. **One dialog at a time.** A dialog never opens another one.
6. **Its content starts fresh each time it opens.** To keep what people typed, keep it in the page.

## Keys and focus

From the W3C, through `useModal`.

| What | What happens |
| --- | --- |
| Opens | The focus goes into the dialog. The page behind cannot be used and does not scroll. |
| Escape | Closes it. An open list or calendar inside closes first. |
| Closes | The focus goes back to what opened it. In Safari, a click does not give a button the focus, so pass `returnTo` there. |

## Motion

From the [spec](../../../.claude/skills/motion-design/references/specs/dialog-sheet.md).

| What | Values |
| --- | --- |
| It opens: it fades in and grows from 95%, and the page dims with it | `panel`, `ease-enter` |
| It closes, the same way back | `panel-exit`, `ease-exit`. The page can be used at once. |
| Opened again while it closes, or the other way | It turns back from where it is |
| Escape | It is just gone |
| With reduced motion | Only the fade is left |

**Not taken from shadcn:** the blur of the page behind. Large blurs can be slow.

## Checked

- 8 tests. In one desktop browser: light and dark with our brand, Berry and Lime (words 5.0 or higher), the movement step by step, turning back halfway, the keys, a press beside it, a list and a calendar inside, right to left, reduced motion, a phone width, and text at 200%.
- **Not checked:** a screen reader, a real phone with its keyboard open, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:dialog`, and look at it in light and dark, at 320px and 1024px or wider.
