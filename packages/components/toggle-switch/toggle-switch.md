# ToggleSwitch

Status: approved on 2026-12-25. Built. "Approved" does not mean tested on devices: see [Checked](#checked).

Turns one setting on or off, and it works at once. "Source" is Primer's ToggleSwitch. "Ours" is our own choice.

```tsx
<ToggleSwitch
  label="Email reminders"
  hint="A week before a policy ends."
  checked={on}
  onChange={save}
  loading={saving}
  loadingLabel="Saving"
/>
```

## When to use it

| Need | Use |
| --- | --- |
| A setting that works at once | ToggleSwitch |
| A choice that waits for a Save or Send button | [Checkbox](../choice/checkbox.md) |
| A button that stays pressed, such as Bookmark | [Button](../button/button.md), `variant="ghost"` with `pressed` |
| Turn a whole group on or off | A Button. A switch is never "partly on". |

## Props

| Prop | What it does |
| --- | --- |
| `label` | Required. What it turns on. |
| `hint` | Extra words under the label |
| `checked`, `defaultChecked`, `onChange` | `onChange` gives `true` or `false`. Save there. |
| `loading`, `loadingLabel` | The change is being saved. The words are required, and stand in the place of "On". |
| `status`, `statusLabel` | `success`, `warning` or `danger`, always with words |
| `onLabel`, `offLabel` | "On" and "Off", unless other words say more, such as "Show" and "Hide" |
| `position` | `end` (default): on the other side of the row. `start`: before the label. |

It also takes the usual input props, such as `name`, `disabled` and `ref`.

## Rules

1. **The label names the setting, and never changes (source).** "Email reminders", not "Reminders are on".
2. **The state is always in words too (source).** Never only a colour or a side.
3. **It turns at once, then saves (ours).** If saving fails, turn it back and say why with `status="danger"`.
4. **While it saves, presses do nothing, and the focus stays (ours).**
5. **What it opens stands after it (source).**
6. **Success needs no message most of the time (ours).** The switch itself shows it.
7. **Say why it is disabled,** in the hint.

## Look and motion

- **Size:** the row is 44px high on touch and 32px with a mouse, and all of it reacts. The knob is as large as the box of a Checkbox.
- **Like a drop (ours):** the front of the knob leaves fast and the back follows, so it stretches, gets thinner, and pulls itself together. 240ms, and the knob itself does not go too far. Its real width moves, as [Motion](../../../.claude/skills/motion-design/references/rules.md#width-of-a-control) allows, because scaling would bend its round ends. Turned back halfway, it goes on from where it is.
- **Under the finger (ours):** while pressed, the knob swells 4px to the side it will go to. The whole switch shrinks a little, and bounces back when it is let go: see [Press](../../../.claude/skills/motion-design/references/specs/press.md).
- **Saving:** once the knob is round again, its edge turns until the change is saved. The word flows to its new width.
- **Little room:** if a word of the label does not fit, the switch goes below it.
- **Reduced motion:** the knob is on the other side at once, without a stretch, a swell or a bounce. Colours and words fade.

## Changed from the sources

- **One size.** Primer has a small one too. Ours follows touch or mouse, like every control.
- **The label is part of it.** In Primer you connect it yourself, and a press on it does nothing.
- **Not from shadcn/studio:** square shapes, colours to choose from, and icons in the knob. Its "Toggle" is our pressed Button.

## Checked

- 7 tests. In one desktop browser: light, dark, the Lime brand (contrast 4.99 or higher), right to left, Space key, focus ring, reduced motion, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.
