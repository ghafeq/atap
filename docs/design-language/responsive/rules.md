# Responsive rules

Status: approved.

**Labels:** **source** means a page states the rule. **ours** means we chose it. Test it.

**Sources**
- **Cloudscape**: [Responsive design](https://cloudscape.design/foundation/core-principles/responsive-design/), AWS
- **Primer**: [Responsive](https://primer.style/design/foundations/responsive), GitHub

---

## Screen widths

1. **There are two breakpoints, 48rem and 64rem (ours).** 768 and 1024 are the widths that most systems we compared share. Nothing in our layout needs a third one, and each one is another layout to test.
2. **They are in `rem` (ours).** People with larger browser text get the simpler layout sooner.
3. **Name sizes, not devices (ours).** A phone on its side can be wider than a small tablet. Do not design for one device (source: Cloudscape).
4. **Text, spacing and columns change at the same widths (ours).** A page then has three layouts, not many.

## How things change

1. **Start with the smallest screen (ours).** Add changes with `min-width` only.
2. **Breakpoints are for the page. Container queries are for components (ours).** A card in a sidebar has little room, even on a wide screen. A component chooses its own container width, where its content stops fitting.
3. **Change in steps, not smoothly (ours).** Fixed values are easier to test and to match in Figma.
4. **Nothing is lost on a small screen (ours).** Content may move or fold away, but all information and actions stay available.
5. **Keep the reading order (ours).** What people see, and the order of the Tab key, must match the order in the code.

## Touch and mouse

1. **Never guess touch from the screen width alone (ours).** A large tablet is as wide as a laptop.
2. **Only Typography and Sizing check for a mouse (ours),** for the 14px body text and the smaller controls. Both change at the same moment: `(min-width: 64rem) and (pointer: fine)`. Layout uses width only, because devices can report this wrongly (source: Primer).

## Phone edges

1. **Anything fixed to a screen edge adds the phone's safe area to its padding (ours).** Otherwise the home bar or the notch covers it.
2. **The page margins add it too (ours),** for a phone on its side.
3. **Against an edge of the screen, use `layout-edge-top`, `-right`, `-bottom` or `-left` (the owner, 2026-12-27).** Each is the page margin and the size that the phone reports. They are worked out on the page, so a part with other margins sets these tokens, not `space-page-margin`. The panel of a [Journey](../layout/page-layouts.md#journey) does. Where the margin is not wanted, use `env(safe-area-inset-bottom, 0px)` alone. It works only when the page has `viewport-fit=cover` in its viewport setting.

## Before you finish

1. **Test at 320px, 768px, 1024px and 1440px wide (ours).** Test just below 768 and 1024 too, where space is tightest.
2. **Test at 400% zoom (source: Cloudscape).** [Accessibility](../accessibility/rules.md) owns this minimum.
3. **Only wide tables, code and similar may scroll sideways.** That is also an accessibility rule.
4. **Check fixed parts on a real iPhone (ours),** upright and on its side. A desktop browser has no safe area.
