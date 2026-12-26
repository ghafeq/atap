# Tooltip

Status: approved on 2026-12-25. Built. "Approved" does not mean tested on devices: see [Checked](#checked).

A few words about a button, when the pointer rests on it or the keyboard reaches it. "Primer", "Atlassian" and "shadcn/studio" are the sources. "Ours" is our own choice.

```tsx
<Tooltip text="Sends a copy to your broker">
  <Button>Share</Button>
</Tooltip>
```

**An IconButton already has one,** with its name. Put a Tooltip around it only to show more, such as a shortcut. Then only yours shows.

## When to use it

| Need | Use |
| --- | --- |
| The name of an icon button | Nothing. [IconButton](../button/button.md) does it. |
| A small extra, such as a shortcut | Tooltip |
| Something people need to decide or to go on | Words on the page, such as a hint |
| Why a button is disabled | Words next to it. Nobody can reach a disabled button. |
| A link, a button or a picture inside | Not a Tooltip |

**On a phone nobody sees it,** because a finger has no hover. So nothing may depend on it (Atlassian).

## Props

| Prop | What it does |
| --- | --- |
| `text` | Required. A few words. |
| `shortcut` | The keys that do the same. Seen, but not read aloud (Atlassian), so show them somewhere else too. |
| `side` | `top` (default), `bottom`, `start` or `end`. It takes another side if there is no room. |
| `children` | One Button, IconButton or link |

## How it behaves

- **Pointer:** opens after 300ms, so crossing the page wakes nothing. It stays 150ms after the pointer leaves, so people can move onto it.
- **Keyboard:** opens at once on focus.
- **Closes** on leaving, on a press, and with Escape. Escape closes only the tooltip, not the dialog around it.
- **One at a time,** on the whole page.
- **Screen readers:** the text is a description. If it is the same as the `aria-label`, it is not read twice.

## Look and motion

Both follow the basic tooltip of [shadcn/studio](https://shadcnstudio.com/docs/components/tooltip?base=base), with our own tokens.

- **Dark, with an arrow.** The arrow points at the middle of the button, also when the tooltip had to move aside.
- **Low:** 4px above and below the words, so one line is 30px high with a mouse and 34px on touch.
- **Side:** above, as there. Primer opens below, but the pointer would cover it.

| Moment | What you see | Tokens |
| --- | --- | --- |
| First one | Fades in while it grows from 95% and moves 8px away from its button. It grows out of the point of the arrow. | `feedback`, `enter` |
| Next one | No motion. People go from button to button to look for something. | none |
| Leaves | Fades and shrinks back | `feedback-exit`, `exit` |
| Escape | No motion | none |
| Reduced motion | Only fades | the same |

They take 150ms, and use the same motion for the next one. Ours follows [Motion](../../../.claude/skills/motion-design/references/rules.md): 120ms, and none for the next one.

**Left out from shadcn/studio:**

- **Light and red ones:** one look for all. An error belongs on the page, where people can always see it.
- **Icons, pictures and titles inside:** a tooltip is a few words (Atlassian).
- **Hover Cards:** a separate component.

## Checked

- 8 tests. In one desktop browser: all four sides, light, dark, the Lime brand (contrast 11.55 or higher), right to left, Tab and Escape, reduced motion, 320px with text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.
