# Alert

Status: approved on 2026-12-25. Built. "Approved" does not mean tested on a device: see [Checked](#checked).

News that belongs to a page or a part of it. It stays until it is no longer true. "shadcn/studio" is the source, from its [Alert](https://shadcnstudio.com/docs/components/alert). "Ours" is our own choice.

```tsx
<AlertSlot>
  {failed && (
    <Alert title="We could not take your payment" status="danger" onDismiss={hide}>
      Your bank declined the card. Try again, or use another card.
    </Alert>
  )}
</AlertSlot>
```

## Alert or something else?

| News | Use |
| --- | --- |
| It is about this page, and people may need it for a while | Alert |
| A short reply to what people just did | [Toast](../toast/toast.md), or the [Button](../button/button.md) itself, which can say "Saved" |
| It is about one field | The error or hint of that field |
| People must answer before they go on | A dialog |

## Props

| Prop | Values (default first) |
| --- | --- |
| `title` | Required. What happened, in one line. |
| `children` | What it means, and what to do. Text, a list, a link or a ProgressBar. |
| `status` | info, success, warning, danger, neutral |
| `variant` | soft, outline, solid, accent, boxed, gradient, badge, panel |
| `picture` | A small picture in the place of the icon, such as the photo of a person |
| `action` | One or two Buttons: small in a tight place, or medium, as in Atap |
| `onDismiss` | Shows a close button. Leave it out while the news is still true and important. |
| `statusLabel`, `dismissLabel` | The hidden words for the icon and the close button, for other languages |

## Rules

1. **Use one variant in a product.** Two looks for the same status look like two meanings. In Atap that is `soft`.

   | Variant | Good for |
   | --- | --- |
   | `soft` | Almost always |
   | `outline`, `boxed`, `gradient` | A page with several alerts. `boxed` is the quietest. |
   | `accent` | An alert that must stand out in a long page |
   | `solid` | The most urgent news, one at a time |
   | `badge`, `panel` | Alerts of one line, such as a list of files |

2. **The icon and the words carry the status, not the colour alone.** Screen readers get the word, such as "Warning".
3. **It never leaves by itself (ours).** shadcn/studio allows that for success. Then it is a Toast.
4. **Put an alert that can appear in an `AlertSlot`,** and keep the slot on the page. It announces the alert: `danger` at once, the rest at the next pause. An alert that is there from the start needs no slot.
5. **An alert fills the width of the part it is in.** With little room, the action goes below the words.

## Motion

| Moment | What you see | Tokens |
| --- | --- | --- |
| Appears | The page makes room, and the alert fades in | `move` and `popup`, `enter` |
| Leaves | It fades, and the room closes | `feedback-exit` and `move`, `enter` |
| Changed halfway | It turns back from where it is | The same |
| Reduced motion | The room is there at once. Only the fade stays. | The same |

The `height` of the slot moves, because otherwise the page jumps under the pointer. [Motion](../../../docs/design-language/motion/rules.md#alert-and-toast) allows it here.

## Look

It copies shadcn/studio, with our own colours, corners and type.

| Part | shadcn/studio | Ours |
| --- | --- | --- |
| Space inside | 12 and 16px | The same |
| Icon | 16px | `size-icon-medium`: 16px with a mouse, 20px on touch |
| Title, message | 14px medium, 14px | `font-body` with `fw-medium`, `font-body` (the owner, 2026-12-27). Only the weight and the colour set them apart, so a note never looks like a heading of the page. |
| Corners | 10px | `radius-container` (8px) |
| Message | The status colour at 80% | The status colour in full, because 80% is too pale to read |
| `solid` warning | White on orange | Dark on yellow, for the same reason |
| Buttons | Outlined, 24px high | The `inherit` look of [Button](../button/button.md), so in the colour of the alert. In `boxed`, `badge` and `panel`: `outline`, which is grey. `size-control-small` |

Left out: the close button that appears only on hover, because touch has no hover.

## Checked

- Automatic tests, and the sample page in one desktop browser: light, dark with the brand Lime, right to left, reduced motion, and text at 200% on a screen of 320px.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.
