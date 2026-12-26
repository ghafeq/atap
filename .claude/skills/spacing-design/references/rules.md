# Spacing rules

Status: approved.

**Labels:** **source** means a page states the rule. **ours** means we chose it. Test it.

**Sources**
- **Atlassian**: [Spacing](https://atlassian.design/foundations/spacing/)
- **Carbon**: [Spacing](https://carbondesignsystem.com/elements/spacing/overview/), IBM
- **Cedar**: [Spacing](https://cedar.rei.com/guidelines/spacing), REI
- **GitLab**: [Spacing](https://design.gitlab.com/product-foundations/spacing)

All values are in `packages/spacing/tokens.md`.

---

## The scale

1. **The base is 4px (ours).** All our line heights but one (26, for 18px text) are multiples of 4, so text and space keep one rhythm. The one smaller step is 2px.
2. **There are 12 steps (ours).** Apart from 0, they are the steps that Atlassian, Carbon and GitLab all have.
3. **Values are in `rem` (ours).** Space then grows with the person's text size.

## Choosing a space

1. **Closer means more related (source: Atlassian, Carbon).** Space around a group is always larger than space inside it.
2. **Put a heading in the same group as its text (ours).** The group before it is then further away than the text below it, so the heading clearly belongs to what follows.
3. **Choose by job, not by number (ours).** Two tokens may have the same value today and differ later.
4. **Cards use `space-column-gap` in both directions (ours).** The gap is then the same beside and below a card.
5. **Table cells use `space-inset-small` top and bottom, and `space-inset-medium` left and right (ours).** The text sets the height of the row, so long text can wrap.

## Components

1. **A component has no space around it (source: Cedar).** The parent sets the space, so a component fits anywhere.
2. **Parents use `gap`, not margins (ours).** `gap` never adds space before the first or after the last part.
3. **Never use negative margins to make a gap (ours).**
4. **Padding does not set the height of buttons and fields (ours).** [Sizing](../../sizing-design/references/rules.md) sets it, as a minimum. At the top and bottom, use `space-inset-control`.

## Screens

1. **Names never change between screens, only values (ours).** The same as in Typography.
2. **Only three tokens change (ours):** `space-section`, `space-page-margin` and `space-column-gap`. Every change is one more layout to test.
3. **Values change in steps, not smoothly (ours).**

## Brands

1. **A brand can change `space-section` only (ours).** It makes a page feel calm or dense without touching components.
2. **It picks 48, 64 or 80 for every screen (ours).** Any closer, sections look like the groups inside them. The brand build checks this.
