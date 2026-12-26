# Skeleton

Status: approved on 2026-12-25, with three types and `sweep` as the default. Built. Checked in one desktop browser, also with the test brand Lime and with text at 200%, at 320px too. Not checked yet: a screen reader, a real phone, Safari, Firefox, Windows high contrast, and a group on a coloured surface. Based on Primer's [SkeletonBox](https://primer.style/product/components/skeleton-box/), [SkeletonText](https://primer.style/product/components/skeleton-text/) and [SkeletonAvatar](https://primer.style/product/components/skeleton-avatar/). `SkeletonGroup` is ours.

Keeps the place of content that is still loading.

| Component | Replaces | Props (default first) |
| --- | --- | --- |
| `SkeletonBox` | A picture, a chart, a button | `width`: full, `height`: 16, `radius`: detail, none, button, field, container, dialog, round |
| `SkeletonText` | Text | `size`: body, or another text style. `lines`: 1. `maxWidth`: full |
| `SkeletonAvatar` | An avatar | `size`: 20, or 16 to 64 from the sizing scale. `square`: false, true |
| `SkeletonGroup` | Holds them, and swaps them for the content | `loading`, `label`, `skeleton`, all required. `type`: sweep, breathe, still |

```tsx
<SkeletonGroup loading={loading} label="Loading your policies" skeleton={<SkeletonText lines={3} />}>
  <p>{text}</p>
</SkeletonGroup>
```

A number is in pixels at the normal text size. In the page it is `rem`.

## Type

| `type` | What moves | Choose it when |
| --- | --- | --- |
| `sweep` (default) | One soft band crosses the whole group, then rests | Almost always. It feels like progress. |
| `breathe` | The whole group fades a little and comes back | The group is very wide or very small, so a band looks odd |
| `still` | Nothing | Something else already moves there, such as a Loader or a Loop |

- **Use one type in a product (ours).** Two kinds side by side look like two meanings.
- **Put everything that loads together in one group.** Each group has one movement, so many groups are many movements.
- **On another surface than the page,** set `--skeleton-surface` to its colour in the class that you pass. Otherwise the band shows between the shapes.
- **With reduced motion** all three stand still. A placeholder outside a group never moves.

## Rules

1. **Choose the corners and text style of what it replaces.** SkeletonText is exactly as high as the same number of lines of real text.
2. **Guess the number of lines for the narrowest screen too.** If the real text has more lines, the page still jumps.
3. **Also say in visible words that it is loading,** or show one Loader. A Skeleton that stands still can look like an empty page.
4. **Use one SkeletonGroup for content that arrives together.** It announces once, and the placeholders fade into the content all at once: out in 100ms, in within 120ms.
5. **Show what you already know (source: [Family Values](https://benji.org/family-values)).** If the title is known, show it from the start, outside the group. Use placeholders only for the rest.
6. **`className` is the layout of both.** It goes on the placeholders and on the content, so they lie exactly on top of each other.
7. **In a grid, use `minmax(0, 1fr)` for its column (ours).** A SkeletonBox with a width in numbers grows with the text, and an `auto` or `1fr` column grows with it, past the edge of a phone.

## Different from Primer

| Topic | Primer | Ours | Why |
| --- | --- | --- | --- |
| Movement | A shimmer of 1000ms on every shape | One movement of 1600ms for the whole group, or none | Many shapes would move at once |
| Announcement | Left to the page | In SkeletonGroup | Interaction asks for a region that stays |
| Space between lines | Wider than real text | The same as real text | Nothing jumps |
| `delay` | 300 or 1000ms | None | Interaction decision 1: no fixed time |

There is no Avatar component yet, so its sizes are a first choice.
