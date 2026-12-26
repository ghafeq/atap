# Loader

Status: approved on 2026-12-25. Built. "Approved" does not mean tested on devices. Based on Primer's [Spinner](https://primer.style/product/components/spinner/).

Work is going on, and nobody knows how long it takes. If you know the progress, use [ProgressBar](../progress-bar/progress-bar.md). For longer work such as syncing, use its `indeterminate`.

```tsx
<Loader label="Loading your policies" />
```

| Prop | Values (default first) |
| --- | --- |
| `label` | Required. What is going on. |
| `size` | large, medium, small. Large on its own, medium inside a control. |
| `labelHidden` | false, true. Only when the same words can already be seen next to it. |
| `status`, `statusLabel` | Optional, always together: success, warning or danger, and the words for it. |

## Rules

1. **The line is as thick as the icons.** It uses the icon classes and has no thickness of its own: 1.5px, or what the brand picks.
2. **It does not announce itself (source: Primer).** Put it in a region with `role="status"` that is on the page before the work starts. Button and SkeletonGroup do this for you.
3. **Use it for short waits.** For work over five seconds next to other content, see [Motion](../../../.claude/skills/motion-design/references/rules.md#loading).

## When it ends

The marks are filled, with their inner lines cut out, so the surface behind shows through.

| `status` | What the ring does | Use it when |
| --- | --- | --- |
| `success` | Closes and fills, with a tick. It is one object the whole time. | It worked |
| `warning` | Gives way to a triangle | It worked, but people must check something |
| `danger` | Gives way to an octagon with an exclamation mark | It failed |

| Part | Starts | Ends |
| --- | --- | --- |
| Ring closes, or fades and shrinks. Old words leave. | 0ms | 100 to 180ms |
| New words arrive | 100ms | 220ms |
| Triangle or octagon grows | 0ms | 180ms |
| Circle fills, tick is cut out | 120ms | 300ms |

- **Source:** the pill in [Family Values](https://benji.org/family-values), under Fluidity. We measured it: old words leave in 100ms before the new ones arrive, and the width flows in about 250ms. Its shake on a warning is left out, because our motion has almost no bounce.
- **Only use `status` if the Loader's place stays,** such as next to a list that was refreshed. If content takes its place, just remove the Loader. Never keep people waiting to show a mark.
- **For a failure, also say what happened and what to do.** The mark alone does not help.
- **With reduced motion** nothing closes, grows or flows. The marks and words only fade.

## Different from Primer

| Topic | Primer | Ours | Why |
| --- | --- | --- | --- |
| Line | 2px | 1.5px | You asked for the thickness of the icons |
| Size | 16, 32, 64 | 16, 16 or 20 on touch, 24 | The approved icon sizes |
| One turn | 1000ms | 800ms | The approved `motion-duration-spin` |
| Words | Hidden by default | Visible by default | The approved rule: a Loader always has words |
| Reduced motion | No rule in its CSS | Stands still | The approved Motion rule |
| `delay` | 300 or 1000ms | None | Interaction decision 1: no fixed time |

`LoaderMark` is the circle alone, in the colour of the text around it. It is only for use inside our components. Button uses it now.

## Checked

- Automatic tests, and the sample page in one desktop browser: light, dark, right to left, reduced motion and 320px. Also with the test brand Lime in light and dark, and with text at 200%, at 320px too.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.
