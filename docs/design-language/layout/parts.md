# Layout parts

Status: the four parts, their options and defaults are approved and built. Tested on one sample page, in one desktop browser.

They are React components in `packages/layout/components/`. They only arrange what is inside them.

| Part | Use it for | Options (default first) |
| --- | --- | --- |
| **Container** | The width and margins of a page or section | `width`: page, reading, full. `align`, only with reading: start, center |
| **Grid** | Page columns, a row of cards, or short fields that share a row | `type`: columns, cards, fields |
| **Grid.Item** | A block in the page columns | `span`: a number from 1 to 4, or one per screen, such as `{ large: 8 }` |
| **Stack** | Parts under each other | `gap`: medium, xsmall, small, large, xlarge, section |
| **Row** | Parts next to each other | `gap`: small, xsmall, medium, large. `justify`: start, between, end. `align`: center, top, baseline |

```tsx
<Container as="main">
  <Grid>
    <Grid.Item span={{ large: 8 }}>
      <Stack gap="large">…</Stack>
    </Grid.Item>
    <Grid.Item as="aside" span={{ large: 4 }}>…</Grid.Item>
  </Grid>
</Container>
```

The page needs `tokens.css` from `packages/spacing` and `packages/layout`.

## Rules

All are ours.

1. **They have no looks:** no colour, border, shadow or text style. Put those on the part inside.
2. **Gaps have names, never numbers.** Which gap to use is in [spacing-design](../../../.claude/skills/design-system/skills/spacing-design/SKILL.md).
3. **They have no margin,** and Stack, Row and Grid remove the top and bottom margin of what is directly inside. So only the gap counts.
4. **Choose the right element with `as`,** such as `main`, `section`, `form` or `ul`. The default is `div`, which means nothing to a screen reader.
5. **The order in the code is the order on the screen.** There is no option to change it.
6. **Row always wraps.** Use `gap="medium"` for buttons.
7. **`className` is for a text style or a place, not for a gap or margin.** There is no `style`.

## Good to know

- **Container inside Container:** the page margins count once.
- **`align="center"` is only for Question pages.** Everywhere else, content starts at the page margin.
- **Grid.Item without a `span` takes the full width.** A screen you leave out uses the smaller one's.
- **Grid with columns is for the page, not for use inside a narrow part.** It follows the screen, not its own space. Use cards, Stack or Row there.
- **Cards and fields need no Grid.Item.** As many fit as there is room for. Cards are at least `layout-card-min` wide and fields `layout-field-min`.
- **A list keeps its meaning.** With `as="ul"` or `as="ol"` the bullets go, and the part adds `role="list"`, because Safari would otherwise stop calling it a list.

## To change a part

1. Edit it in `packages/layout/components/`.
2. In `packages/layout`, run `npm run typecheck` and `npm test`.
3. Run `npm run example:parts` and look at it at the widths in [responsive-design](../responsive/rules.md#before-you-finish).
