# Button

Status: approved on 2026-12-25, with `loadingLabel` optional. Built. **Added and approved later:** `status`, `statusLabel`, a width that flows with the words, and `shape`. "Approved" does not mean tested on devices: see [Checked](#checked).

| Component | Use it to |
| --- | --- |
| `Button` | Do something on this page |
| `IconButton` | The same, in a tight place, with an icon that people know without words |
| `LinkButton` | Go to another page. It is a real link. |

```tsx
<Button variant="primary" loading={saving} loadingLabel="Saving" status={status} statusLabel={words} onClick={save}>Save changes</Button>
<IconButton variant="subtle" icon="close" aria-label="Close" onClick={close} />
<LinkButton href="/plans" trailingIcon="next">See plans</LinkButton>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color`, `spacing`, `sizing`, `shape`, `border`, `icon` and `motion`. The project serves `packages/icon/icons.svg` as `/icons.svg`.

## Props

| Prop | Values (default first) | Button | IconButton | LinkButton |
| --- | --- | --- | --- | --- |
| `variant` | secondary, primary, tertiary, ghost, subtle, outline, inherit, shimmer, danger | Yes | No danger | No danger |
| `size` | medium, small, large | Yes | Yes | Yes |
| `shape` | default, pill | Yes | Yes | Yes |
| `leadingIcon`, `trailingIcon` | One of our icon names | Yes | | Yes |
| `logo` | A [Logo](../icon/logo.tsx) before the words, or `null` while it is not known | Yes | | |
| `icon`, `aria-label` | Both required | | Yes | |
| `loading` | true or false | Yes | Yes | |
| `loadingLabel` | Words such as "Saving" | Shown and announced | Announced | |
| `status` | none, success, warning, danger | Yes | Yes | |
| `statusLabel` | "Done", "Check this" or "Failed", or your own words | Shown and announced | Announced | |
| `disabled` | false, true | Yes | Yes | |
| `pressed` | true or false, only with `ghost` | Yes | Yes | |
| `fullWidthOnPhone` | false, true | Yes | | Yes |

Everything else that the element accepts works too, such as `type`, `form` and `ref`. `type` is `button` unless you say `submit`. There is no `style`.

## Choosing

1. **At most one primary button in a view (source: Primer, Atlassian).** Secondary is the default.
2. **Danger is for what cannot be undone (source: Atlassian).**
3. **Words start with a verb, in sentence case (source: Atlassian).** "Save changes", not "Changes".
4. **A leading icon says what the button does. A trailing one says where it leads.** See [Iconography](../../../docs/design-language/iconography/rules.md#next-to-text).
   `logo` stands in the place of an icon: what the button uses, such as the card that pays (the owner, 2026-12-27). It is decorative, so the page must also say it in words. It has no box around it, and on a primary button it is white (the owner, 2026-12-27). It opens as in a [MaskedInput](../text-input/text-input.md#maskedinput).
5. **`subtle` is for a button that is not the main thing where it stands (source: Atlassian).** Its icon is grey: the cross of a dialog, or a button in a field. Its words have the colour of the text: "Next" in a Pagination. Every cross that closes or removes something uses it, except in an Alert.
6. **`outline` has a grey edge and no fill (ours).** It is quieter than `tertiary`, which has the colour of the brand. A Pagination uses it for the current page.
7. **`inherit` takes the colour of the text around it (ours).** Use it only on a coloured surface, where our other colours would compete or be hard to read. An Alert uses it for its cross. An IconButton gets no edge.
8. **`shimmer` is `secondary` with a soft rainbow that crosses it (the owner, 2026-12-27).** Use it for one button on a page that people should notice but that is not the next step, such as Demo controls in Atap. Never beside another moving part. See [Shimmer](#shimmer).
9. **In an Alert, write a normal Button.** The alert makes it `inherit` or `outline` by itself. Another part can do the same with `data-buttons="inherit"` or `"outline"` on the element right around the buttons. It changes only secondary ones.
10. **Try not to disable a button (source: Primer, Atlassian).** Tab skips it, and it does not say why. For a form, let people press it, then show the errors.

## Shape

1. **`default` follows the brand.** It is `radius-button`: 6px in ours. If a brand makes all its buttons pills, both shapes look the same.
2. **`pill` has round ends (ours).** An IconButton becomes a circle.
3. **Use one shape for the same kind of button (ours).** Never mix the two in one row, because people would look for a difference in meaning.
4. **If the words wrap,** the corners stay as round as those of one line, so they never cut into the words.

## Shimmer

After the [organic shimmer](https://transitions.dev/detail.html?t=organic-shimmer), with our own code, colours and times.

1. **It crosses three times when the button arrives, then rests (ours).** That is 4.8 seconds. Motion of more than five needs a Pause button.
2. **Under a mouse it crosses once more, and goes back when the pointer leaves.**
3. **Six colours, and no edge (the owner, 2026-12-27).** They are `color-shimmer-1` to `-6`: pink, orange, yellow, green, blue and purple. The time is `wait`, with `steady`.
4. **It rests while the button is off, loading or shows a status.** With reduced motion, and in Windows high contrast, it looks like `secondary`.

## Loading

1. **The spinner replaces the leading icon, or else the trailing one (source: Primer).** Without an icon it takes the place of the words. The button is as wide as what it says at that moment.
2. **Give an icon, or a `loadingLabel` (ours).** Otherwise only the spinner is seen, and [Interaction](../../../docs/design-language/interaction/rules.md#loading) asks for words. If you cannot, say it in words nearby.
3. **It keeps the focus and ignores presses (source: Primer).** It also does not send its form.
4. **Pass `loading={false}` before the work starts (ours).** The announcement then has its place on the page already. With `status`, the button announces the result too. Without it, announce the result yourself.

## How it ended

"Save changes" becomes "Saving", then "Saved", "Saved, but check the name" or "Not saved". The whole button takes the soft colour of the status. The marks: [Loader](../loader/loader.md#when-it-ends).

| `status` | Announced |
| --- | --- |
| `success`, `warning` | At the next pause (`role="status"`) |
| `danger` | At once (`role="alert"`) |

1. **Show what is true.** Use `success` only when the work is really done.
2. **For warning and danger, also explain it next to the button.** The button has room for a few words, not for what to do next.
3. **Leave `status` out again when there is something new to do (ours),** such as after the next change in the form. Do not use a timer.
4. **It can still be pressed.** After a failure, a press tries again.
5. **The danger status is not the danger variant.** The status is pale and says "it failed". The variant is solid and says "this cannot be undone".

## Width

1. **A button is as wide as its words, and flows to a new width in 240ms (source: [Family Values](https://benji.org/family-values)).** This is new: before, it never got narrower.
2. **Put a button that changes its words last in its row (ours).** What stands after it moves too, and people could press the wrong one.
3. **The mark stands still while the width flows,** and new words arrive when the old ones are gone.
4. **With reduced motion** the width changes at once.

## Where Primer and Atlassian differ, or we do

| Topic | Primer | Atlassian | Ours |
| --- | --- | --- | --- |
| Main choices | primary, default, invisible, danger | primary, default, subtle, warning, danger, discovery, rovo | Our approved five |
| Size | small, medium, large | default, compact | As Primer |
| Long words | Do not wrap | Cut off with "…" | Wrap, so nothing is lost at 200% text |
| Full width | Always | Always | Only on a phone, from [Sizing](../../../docs/design-language/sizing/rules.md#button-widths) |
| Stays on | Not found | Any button | Only ghost, from [Borders](../../../docs/design-language/border/rules.md) |
| Name of an icon button | Required | Not found | Required |

Sources: Primer [Button](https://primer.style/product/components/button/), [guidelines](https://primer.style/product/components/button/guidelines/), [IconButton](https://primer.style/product/components/icon-button/) and its [published code](https://github.com/primer/react/tree/main/packages/react/src/Button). Atlassian [usage](https://atlassian.design/components/button/usage) and [examples](https://atlassian.design/components/button/examples), and its published types.

## Not there yet

- **It bounces on press.** It shrinks while held, then bounces back: see [Press](../../../docs/design-language/motion/specs/press.md). With reduced motion only the colour changes.
- **In a part that scrolls, such as a wide table, give that part `position: relative`.** The hidden words for screen readers stay inside it then. Otherwise they can make the whole page wider.
- **If the `icon` changes, the new one fades in over the old one (ours),** such as `show` and `hide` for a password.
- **`clear` empties a field (ours).** It is the only icon that is always filled. In a field, the icons are grey: see [TextInput](../text-input/text-input.md#the-buttons-in-the-field).
- **An IconButton shows its name in a [Tooltip](../tooltip/tooltip.md) (source: Primer, Atlassian).** On a phone nobody sees it. For more, such as a shortcut, put your own Tooltip around it.
- **The spinner is the circle of the [Loader](../loader/loader.md).** It has a faint full ring behind it.
- Not included: a counter, a menu or split button, an AI button, and Primer's `inactive`.

## Checked

- Automatic tests, and the sample page in one desktop browser: mouse and phone sizes, light, and dark with the test brand Lime, right to left, Tab ring, Enter and Space, reduced motion.
- At 320px, with text at 200% and extra text spacing, nothing is cut off.
- The statuses and the flowing width came later. They were checked in the same browser: light and dark colours, right to left, reduced motion, 320px, and a change halfway. Also with the Lime brand, and with text at 200% at 320px.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:button` and look at the page in light and dark, at 320px and 1024px or wider.
