# Grid and layout rules

Status: approved.

**Labels:** **source** means a page states the rule. **ours** means we chose it. Test it.

**Sources**
- **Atlassian**: [Grid](https://atlassian.design/foundations/grid)
- **Visa**: [Responsive grid](https://design.visa.com/base-elements/responsive-grid-system/)

All values are in `packages/layout/tokens.md`.

---

## Columns

1. **4, 8 and 12 columns (source: Visa).** All three divide by 4, so blocks move between screens without odd widths.
2. **Only large blocks line up with the columns (source: Atlassian).** Buttons, icons and other small parts use spacing. Dialogs, sheets and tooltips do not follow the grid.
3. **Gaps come from spacing (ours).** Use `space-column-gap`, made with `gap`.

## Cards

1. **Rows of cards do not follow the columns or the breakpoints (ours).** As many fit as there is room for, and none is narrower than `layout-card-min`. The code is in [SKILL.md](../../../.claude/skills/design-system/skills/layout-design/SKILL.md).

## Widths

1. **A page stops growing at `layout-page-max` (ours).** The margins are inside this width.
2. **Long text, forms and questions stop at `layout-reading-max` (ours).** It holds about 75 characters at 16px, measured in Inter. Another font gives another number.
3. **Full width is for tools, not for reading (ours),** such as wide tables and code editors.
4. **No fixed widths (ours).** Use a maximum, so the block can still shrink.

## Pages

1. **Forms and questions have one column (ours).** People fill them in from top to bottom. On a Question page, and in a Journey without a document, the column is centred. Everywhere else, content starts at the page margin.
2. **A page with a sidebar uses 8 columns for content and 4 for the sidebar, on large screens only (ours).** Below that, the sidebar becomes a bar at the bottom.
3. **The bottom bar must not cover content or the focus (ours).** Leave space for it at the end of the page, and with `scroll-padding-bottom`. The [navigation footer](page-layouts.md#navigation-footer) does both.

## Grid or Flex

Container, Grid, Stack and Row in [parts.md](parts.md) already follow these rules.

1. **CSS Grid for the page, and for rows and columns together (ours).**
2. **A grid column may always shrink (ours).** Write `minmax(0, 1fr)`, also for one column. Otherwise wide content pushes the page off a small screen.
3. **Flex for parts in one direction (ours),** such as a row of buttons. Let them wrap.

## Brands

1. **A brand can change `layout-page-max` (ours),** from 64rem to 96rem. Narrower would squeeze the 12 columns.
2. **A brand with its own body font can also change `layout-reading-max` (ours),** from 32rem to 40rem. Choose the width that holds about 75 characters at 16px in that font.
3. **The brand build checks both (ours).** It cannot count the characters, so a person does.

## Page layouts

There are six: Sign-in, Main, Journey, Question, Content with sidebar, and Workspace. [page-layouts.md](page-layouts.md) says when to use each one and how it changes with the screen. If none fits, ask the user before you make a seventh.
