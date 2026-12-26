# Pagination

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked). The look is that of "Table with pagination" in [shadcn/studio](https://shadcnstudio.com/docs/components/table?base=base).

Takes people through a long list, one page at a time. Made for the [Table](../table/table.md), and it also fits under a list of cards. For the steps of a form, use [ProgressSteps](../progress-steps/progress-steps.md).

```tsx
<Table caption="Invoices" columns={columns} rows={pageOf(invoices, page, pageSize)} rowKey={(invoice) => invoice.number} />
<Pagination
  label="Pages of invoices"
  total={invoices.length}
  page={page}
  onPageChange={setPage}
  pageSize={pageSize}
/>
```

The page needs what [Button](../button/button.md) and [Select](../select/select.md) need.

## Props

| Prop | Values (default first) |
| --- | --- |
| `label` | What it belongs to, for a screen reader, such as "Pages of invoices" |
| `page`, `onPageChange` | The current page. The first one is 1. |
| `total` | How many rows there are on all pages together |
| `pageSize` | 10, or how many rows a page has |
| `rangeShown` | false, true. Shows "Showing 11 to 20 of 96". |
| `pageSizes`, `onPageSizeChange` | Lets people choose how many rows they see, such as `[10, 25, 50]`. Always both. |
| `variant` | numbers, compact |
| `labels` | Other words, or another language |

**`pageOf(rows, page, pageSize)`** gives the rows of one page, if the browser has them all. If the server sends one page at a time, give the Table what it sent.

## Variants

| `variant` | Looks | For |
| --- | --- | --- |
| `numbers` | Previous, 1 2 3 4 5 ••• 10, Next | Most tables. People can jump. |
| `compact` | Previous, Page 3 of 10, Next | Short lists and tight places |

1. **Where there is little room, `numbers` becomes `compact` by itself.** It looks at its own width, not at the screen.
2. **From eight pages on there are always seven places (ours).** So "Next" stays under the pointer.
3. **"Previous" and "Next" always have words (ours).** The [icon rules](../../../.claude/skills/iconography-design/references/rules.md) do not let these arrows stand alone.

## What it does by itself

- **One page only, or no rows:** it shows nothing. With `rangeShown`, one page still says how many rows there are.
- **Another number of rows:** `onPageSizeChange` also gives the page that still has the first row people saw.
- **On the first or last page,** "Previous" or "Next" stays in place and does nothing. It keeps the focus.
- **A page that is gone,** such as after rows are deleted: it shows the last one, and so does `pageOf`.
- **A screen reader** hears "Showing 11 to 20 of 96" after each change, also without `rangeShown`.
- **It stands in the middle.** With the range or the number of rows beside it, both go to the ends.

**Put it under the table (ours).** After a filter or a new order, set `page` to 1.

## Not in it

Links with an address of their own, buttons to the first and last page, a field to type a page, and a look while the next page loads.

## Checked

- 8 tests. Typecheck.
- One desktop browser: with the Table, light and dark, right to left, 320px, text at 200%. Contrast: words 16.4 or more, the edge of the current page 3.3 or more. The colours are neutral, so a brand does not change them.

**Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:pagination`.
