# Table

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see [Checked](#checked). Based on [shadcn/studio](https://shadcnstudio.com/docs/components/table?base=base).

Things of one kind, such as invoices, to compare and to look up. For things that people open or choose by their look, use [Card](../card/card.md).

```tsx
<Table
  caption="Invoices in December"
  columns={[
    { id: "number", header: "Invoice", kind: "code", cell: (invoice) => invoice.number, footer: "Total" },
    { id: "status", header: "Status", kind: "status", cell: (invoice) => <StatusTag status="success">Paid</StatusTag> },
    { id: "amount", header: "Amount", kind: "number", cell: (invoice) => euro(invoice.amount), footer: euro(sum) },
  ]}
  rows={invoices}
  rowKey={(invoice) => invoice.number}
/>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color`, `spacing`, `shape`, `border` and `elevation`.

## Props

| Prop | Values (default first) |
| --- | --- |
| `caption` | The title of the table: what it shows. Always there. |
| `captionHidden` | Only if a heading right above says the same. Screen readers still read it. |
| `columns` | See below. The first one names its row, so it holds what makes each row different. |
| `rows`, `rowKey` | Your data, and what stays the same for each row |
| `variant` | default, boxed, lines, striped, plain |
| `empty` | What people see without rows. Say what they can do. |

**A column**

| Part | For |
| --- | --- |
| `header`, `headerHidden` | The heading. Hide it only for a column that explains itself, such as buttons. |
| `cell` | What stands in the cell |
| `footer` | The last row, such as "Total" and the sum. You calculate it. |
| `kind` | See the next table |

| `kind` | For | What it does |
| --- | --- | --- |
| `text` | Words | They wrap |
| `number` | Amounts | At the end of the cell, with digits of one width |
| `date` | Dates | Digits of one width |
| `code` | Numbers that people copy, such as an invoice number | The code font |
| `status` | A [StatusTag](../status-tag/status-tag.md) | Its words never break |
| `action` | Small buttons | At the end. The row does not grow. |

## Variants

| `variant` | Looks | For |
| --- | --- | --- |
| `default` | Lines between the rows | Most pages |
| `boxed` | An edge and round corners | Between other things |
| `lines` | Lines between the columns too | Many columns of numbers |
| `striped` | Every second row is grey | Wide tables |
| `plain` | No lines, a grey heading | A few short rows |

1. **Use one variant for the same kind of table (ours).**
2. **Use one currency and the same number of decimals in a column (ours).** Otherwise the digits do not line up.
3. **Name the row in each button,** such as "More for invoice A-2473". Otherwise a screen reader reads "More" seven times.
4. **In a [Card](../card/card.md) it takes the colour of the card.** On another surface, set `--table-fill` to the colour of that surface.

## Vertical

`VerticalTable` shows everything about one thing, such as one invoice: grey names on the left, values on the right. "Vertical table" in [shadcn/studio](https://shadcnstudio.com/docs/components/table?base=base).

```tsx
<VerticalTable
  caption="Invoice A-2475"
  details={[
    { id: "number", label: "Invoice number", kind: "code", value: "A-2475" },
    { id: "due", label: "Due date", kind: "date", value: "Jan 8, 2027" },
  ]}
/>
```

It has `caption` and `captionHidden`, as the Table. Each detail has a `label`, a `value` and a `kind`, as a column has. `action` is not there.

1. **For one thing only (ours).** To compare things, use the Table.
2. **It is as wide as its place.** Keep it narrow, about 40rem, so that the eye finds the value.
3. **Words wrap.** In very little room, or with very large text, the name stands above its value.

## Little room

The columns move sideways, and fade where there is more. The first column stays, so people know which row they read. In very little room, or with very large text, it moves too, because it would take most of the space.

The part that moves is one stop for the Tab key, and the arrow keys move it. If everything fits, it is no stop.

## Not in it

Sorting, choosing rows, rows that open, and a heading that stays while people scroll down. For pages, put [Pagination](../pagination/pagination.md) under it.

## Checked

- 7 tests. Typecheck.
- One desktop browser: light, dark, right to left, 320px, text at 200%, the arrow keys, the focus ring, in a card. Contrast with our brand, Berry and Lime: cell text 10.5 or more, tags and buttons 7 or more.

- VerticalTable: light, dark, right to left, 320px and text at 200%, with our brand.

**Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:table`.
