# Progress bar

Status: approved on 2026-12-25. Built. `indeterminate` and `paused` were added and approved the same day. "Approved" does not mean tested on devices. Based on Atlassian's [Progress bar](https://atlassian.design/components/progress-bar/examples).

How much of the work is done. If nobody knows, use `indeterminate` for longer work such as syncing, and [Loader](../loader/loader.md) for a short wait.

```tsx
<p id="upload">5 of 10 files uploaded</p>
<ProgressBar aria-labelledby="upload" value={0.5} valueText="5 of 10 files" />
```

| Prop | Values (default first) |
| --- | --- |
| `value` | From 0 to 1, as in Atlassian. Required, unless `indeterminate` is on. |
| `indeterminate` | false, true. While it is on, `value` is ignored. |
| `paused` | false, true. Only with `indeterminate`: the piece stops where it is. |
| `aria-label` or `aria-labelledby` | One is required |
| `valueText` | The value in words. Without it, a screen reader says a percentage. With `indeterminate`, it says no number. |
| `variant` | default, inverse |
| `status` | none, success, warning, danger. Not together with `inverse`. |

## Rules

1. **Show only real progress.** It moves by itself only with `indeterminate`.
2. **Put the state next to it in words,** such as "5 of 10 files uploaded". For `success`, the green alone says too little.
3. **`success` is for work that is done (source: Atlassian).** Set it together with `value={1}`. The bar arrives first (240ms), then turns green (120ms). Change the words at once.
4. **`warning` and `danger` keep the real value (ours).** The bar stops where the work stopped, and changes colour at once. Say what happened in words next to it, and offer a way to try again.
5. **`inverse` is for strong colours (source: Atlassian).** It takes the text colour of the part around it, so set that first.

## Indeterminate

```tsx
<p role="status">{words}</p>
<ProgressBar aria-label="Syncing your policies" value={1} indeterminate={syncing} paused={paused}
  status={syncing ? undefined : "success"} />
```

A piece of 40% crosses the bar in the reading direction, in 1600ms, again and again.

1. **Switch to a real `value` as soon as you know it.** The piece grows into it in 240ms. With `value={1}` it fills the bar.
2. **If it can last over five seconds next to other content, let people pause it.** This is WCAG 2.2.2. For syncing, a "Pause" button that pauses the work does this. Set `paused` with it.
3. **Always say it in words too:** "Syncing your policies", "Sync paused", "All policies are up to date".
4. **Give no `status` while it moves.** A status says how it ended.
5. **With reduced motion** the piece stands still in the middle. It does not touch the start, so it does not look like 40% done.

## Different from Atlassian

| Topic | Atlassian | Ours | Why |
| --- | --- | --- | --- |
| Colour | Dark neutral | `color-loading-bar`, the brand colour | The approved token |
| Warning and danger | Not found | There | You asked for every status |
| Unknown progress | Two pieces that change width, 2000ms | One piece that keeps its width, 1600ms | One calm movement, with `transform` |
| Its value for screen readers | 0 | None | Nobody knows it, so "0%" is not true |
| When it ends | Jumps to the value | Grows out of the moving piece | Nothing jumps |
| Speed | 200ms, `width` | 240ms, `transform` | The approved Motion rule |
| Right to left | Not checked | Fills from the right | The approved Motion rule |

## Height

**6px (source: Atlassian),** from the token `size-progress`. It is the same on touch and with a mouse, because people only read the bar.

## Checked

- Automatic tests, and the sample page in one desktop browser: light, dark, right to left, reduced motion and 320px. Also with the test brand Lime in light and dark, and with text at 200%, at 320px too.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.
- `indeterminate` was checked in the same browser: light, dark with Lime, right to left, reduced motion, pausing, and 200% text at 320px.
