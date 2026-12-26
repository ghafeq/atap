# TagSelect

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked).

A tag that people press to change it to another one, such as a claim from "In review" to "Approved". It opens the list of a [Select](../select/select.md), and every option in it is a [StatusTag](../status-tag/status-tag.md).

```tsx
<TagSelect
  label="Status of Broken window"
  options={[
    { value: "review", label: "In review" },
    { value: "approved", label: "Approved", status: "success" },
    { value: "declined", label: "Declined", status: "danger" },
  ]}
  value={state}
  onValueChange={save}
  loading={saving}
  loadingLabel="Saving"
/>
```

The page needs what [Select](../select/select.md) needs.

## Props

| Prop | Values (default first) |
| --- | --- |
| `label` | Words, required. Only read aloud. Say what the tag belongs to. |
| `options` | `value`, `label`, and if needed `status`, `hint`, `disabled` |
| `value` with `onValueChange`, or `defaultValue` | One value. `null`: nothing yet |
| `placeholder` | "Choose" |
| `loading` with `loadingLabel` | The new tag is being saved |
| `size` | medium, small, large, as in StatusTag |
| `name` | The name in a form |
| `disabled` | false, true |

## Choosing

| For | Use |
| --- | --- |
| A status that people here may change | TagSelect |
| A status that they can only read | [StatusTag](../status-tag/status-tag.md) |
| Turning filters on and off | [SelectableTag](../selectable-tag/selectable-tag.md) |
| A question in a form | [Select](../select/select.md) |

## Rules (ours)

1. **The arrow shows that it reacts.** A StatusTag never has one. If someone may not change the status, show a StatusTag, not a disabled TagSelect.
2. **Choosing changes it at once.** If a change cannot be undone, or sends something to a customer, ask first.
3. **If saving fails, go back to the old value** and say so near the tag, or in a Toast.
4. **What people press is 32px high with a mouse and 44px on touch,** in every size.

## Keys and motion

The keys and the list are those of [Select](../select/select.md#keys). The tag changes as a StatusTag does: its circle becomes the sign, and the width and colour flow. It bounces on [press](../../../.claude/skills/motion-design/references/specs/press.md).

While it saves, it keeps the focus and does not open. A screen reader hears "Saving", then the new status.

## Checked

- 5 tests. In one desktop browser: light, dark with Lime, light and dark with Berry (words 7.0 or higher, the ring in the list 4.0 or higher), the keyboard, right to left, 320px, and text at 200% with reduced motion.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:status-tag` and look at sections H and I. The list is shared: a change in `select/list-picker.tsx` or `select/rows.tsx` also changes Select, MultiSelect and Listbox.
