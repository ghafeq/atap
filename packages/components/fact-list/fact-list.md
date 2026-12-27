# FactList

Status: moved here from Atap on 2026-12-27. It also replaces Vertical Table, which did the same job with lines around it. Tested in one desktop browser.

Everything about one thing, such as one policy or one invoice: grey names, dark facts, no lines. To compare many things, use a [Table](../table/table.md).

```tsx
<FactList
  facts={[
    { id: "due", label: "Due date", value: "8 January 2027" },
    { id: "amount", label: "Amount", value: "£1,350", strong: true },
  ]}
/>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color` and `spacing`.

## Props

| Prop | What it does |
| --- | --- |
| `facts` | Each has an `id`, a `label` and a `value`. The value is words, or a part such as [StatusTag](../status-tag/status-tag.md) or [IconText](../icon/icon-text.tsx). `strong` makes one value larger. |
| `layout` | `rows`, the default: one fact on each line. `split`: always two equal columns. `columns`: next to each other, for two or three short facts. |

## Rules

1. **One list for one thing (ours).** It has no title of its own. A heading or a [Card](../card/card.md) gives it one.
2. **At most one strong fact (ours),** such as the amount to pay. Only a short row of numbers may be strong as a whole, as below the price on Your quote.
3. **With little room, the name stands above its fact.** It follows the room it gets, not the screen.

## Look

| Part | Token |
| --- | --- |
| Name | `font-body`, `color-text-secondary` |
| Fact | `font-body` + medium, with digits of equal width. Strong: `font-value`. |
| Between facts | `space-gap-small`, and `space-gap-medium` between the columns |

**Not checked:** a screen reader, a real phone, Safari, Firefox.

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:table` and look at "FactList".
