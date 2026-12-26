# Toast

Status: approved on 2026-12-25. Built. "Approved" does not mean tested on a device: see [Checked](#checked).

A short reply to what people just did, on top of the page. The look follows [Toast stack](https://bencho.dev/blocks/toast-stack) by Bencho, except the corners. The movement follows [Great Animations](https://emilkowal.ski/ui/great-animations) and Sonner, the toast it describes. "Ours" is our own choice.

```tsx
<Toaster />                                   // once, beside the content of the page

toast({ title: "Link copied" });
const id = toast({ title: "Sending your claim", loading: true });
toast({ id, title: "Claim sent", status: "success" });   // the same toast changes
```

Needs `tokens.css` from `packages/elevation` and `packages/layout` too.

## When to use it

- **Only for news that people may miss.** What they must read or fix is an [Alert](../alert/alert.md) on the page.
- **A button that can say "Saved" itself needs no toast.** One reply is enough.
- **Keep it short:** a few words, and at most one more sentence and one action.

## Options

| Option | What it does |
| --- | --- |
| `title` | Required |
| `message` | One more sentence |
| `status` | `success`, `warning`, `danger`, or none for plain news |
| `loading` | Work is going on. Show the result with the same `id`. |
| `action` | `{ label, onPress }`, such as "Undo". It also closes the toast. |
| `id` | The same `id` changes that toast. If people closed it, it comes back with the result. |

`closeToast(id)` lets one leave. `Toaster` takes `label` and `closeLabel` for other languages. A page with a bottom bar sets `--toaster-offset` to the height of the bar.

## How long it stays (ours)

| Toast | Leaves |
| --- | --- |
| Plain news, `success` | After 6 seconds |
| `warning`, `danger`, `loading`, or with an `action` | When people close it, or when it changes |

- **The time stops** while the pointer or the keyboard focus is on a toast, or the page is hidden. Then it starts again from the beginning.
- **Three can be seen.** Older ones wait behind them, and nothing is lost.
- **While a dialog is open, no toast shows.** Of those that come then, only the latest one waits.

## Using it

- **Pointer:** rest on the pile, and it spreads out.
- **Touch:** tap the pile to spread it. Swipe a toast to either side, or tap its close button.
- **Keyboard:** the toasts come last in the Tab order. Escape closes the tooltip of the close button first, and then the toast. The focus goes to the next toast, or back to where it was.
- **Screen readers:** `danger` is announced at once, the rest at the next pause.

## Look

| Part | Bencho | Ours |
| --- | --- | --- |
| Size | 300 × 64 | The same with a mouse: `size-toast-min` and `size-toast`. It grows for longer words, up to 400. |
| Width in a pile | All the same | All as wide as the widest one |
| Icon | Line, 18px, grey for plain news | 16px with a mouse and 20px on touch. **Filled for success, warning and danger, as you asked.** A grey line icon for plain news. |
| Words | 14 medium, then 13 in grey | `font-body` medium, then `font-body-small` (12) in `color-text-secondary`. The words of an error are `font-body`, because errors are never small. |
| Button, close button | Grey, and a grey cross | Secondary, and a grey cross |
| Cards behind | Grey, with a thin edge and no words. 5% smaller each, 14px higher. | Grey, with no edge. The first is a little darker than `color-surface-1`, the second has that colour. 12px higher. |
| Space when spread | 10px | 8px |
| Corners | 20px, round buttons | `radius-container` and `radius-button`, as you asked |
| Edge and shadow of the front one | None. It stands on a grey page. | No edge, as you asked. The shadow stays, because a white card on a white page could not be seen without it. |

- The space follows our 4px steps, so 14 and 10 became 12 and 8.
- **No edge is an exception to the Elevation rule** that every overlay with a shadow also has a 1px edge. Windows high contrast removes shadows, so an edge should show there.
- The filled icons are the marks of [Loader](../loader/loader.md) and [Button](../button/button.md), so a result looks the same everywhere.
- The smallest width is `size-toast-min`, the largest `size-box-max`.
- Left out: the sounds.

## Motion

| Moment | What you see | Tokens |
| --- | --- | --- |
| Comes | Slides in from the bottom edge, and fades in. The older ones step back at the same time. | `panel` and `popup`, `enter` |
| Leaves | Goes back to the edge | `panel-exit` and `popup-exit`, `enter` |
| The pile spreads | Each one goes to its place and its own height, and turns from grey to white | `panel`, `enter` |
| Work ends | The same circle closes and fills. For warning and danger, a filled shape takes its place. The toast flows to its new size. | As in [Loader](../loader/loader.md), and `panel` |
| Swiped | Follows the finger, then goes out on that side | `panel-exit` |
| Changed halfway | It turns back from where it is, because everything is a transition | |
| Reduced motion | It is there at once. Only the fades stay. | |

Entering content moves 8px, but a toast comes its own height from the edge, so people see where it came from and where it goes. Its `width` and `height` may move too. [Motion](../../../docs/design-language/motion/rules.md#alert-and-toast) allows both here.

## Different from Sonner

| Topic | Sonner | Ours | Why |
| --- | --- | --- | --- |
| Speed | "A bit slower than usual", with `ease` | 280ms, with our `enter` curve | It stays under 300ms, as our Motion rules ask |
| Width | Always the same | From 300 to 400px, by the words | It follows Bencho, and your rule that parts have no fixed width |
| Place | A corner, by default | Bottom, in the middle | The same on phones and in both directions of reading |
| Trouble and actions | Leave after a time | Stay | Nobody should race against the clock |

## Checked

- Automatic tests, and the sample page in one desktop browser: light, dark with the brand Lime, right to left, reduced motion, turning back halfway, the dialog, Escape, and text at 200% on a screen of 320px.
- The swipe was checked with simulated touches only.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.
