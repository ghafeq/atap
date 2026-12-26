# Theming rules

Status: approved. All rules here are ours.

---

## Light and dark

1. **Follow the person's device by default.** They have already chosen.
2. **Where a product has settings, offer System, Light and Dark.** Remember the choice. The first one goes back to the device.
3. **Switch at once, and never show the wrong colours on load.** Read a saved choice before the page is drawn. `packages/color/examples/index.html` shows how, in its `<head>`.
4. **Every token has a value for light and for dark.** Otherwise one theme keeps a colour from the other.
5. **A theme changes values only.** Never names, layout or behaviour.

| To get | Do this |
| --- | --- |
| The device's theme | Nothing |
| One theme for the page | `data-theme="light"` or `"dark"` on `<html>` |
| Another theme for one part | The same on that part. Give it its own background and text colour too. |

## Brands

1. **A brand is one small file with only what differs from ours.** Everything else then stays up to date by itself.
2. **One brand per page.**
3. **A brand's own colours go into its own palette first, and its tokens point to them.** The same rule as for our colours.
4. **A brand can change 33 colour tokens.** `packages/color/tokens.md` marks them.

| A brand can change | Always the same |
| --- | --- |
| Primary, tertiary and ghost buttons | Info, success, warning and danger |
| Brand areas, gradients, borders and text | Text, surfaces and greys |
| Links and chosen items | Focus, and the thickness of edges |
| Checkboxes, radios and loading | Charts, tags, code, AI and its gradients, and the shadow colour |

The greys are locked so that every brand stays readable and simple to test. Cool Gray or Warm Gray can be allowed later if a brand needs it.

A brand can also change its fonts, bold weight and heading letter spacing, in the `typography` part of its file. [Typography](../../typography-design/references/rules.md#brands) says which tokens, and what a person must check.

It can change the space between page sections, in the `spacing` part, and the widest page size, in the `layout` part. With its own body font, it can also change the reading width. In the `sizing` part, it can raise the medium and large controls. In the `shape` part, it can change the corners, also to pill buttons. In the `elevation` part, it can pick a smaller shadow. In the `icon` part, it can make icon lines thicker. [Spacing](../../spacing-design/references/rules.md#brands), [Layout](../../layout-design/references/rules.md#brands), [Sizing](../../sizing-design/references/rules.md#brands), [Shape](../../shape-design/references/rules.md#brands), [Elevation](../../elevation-design/references/rules.md#brands) and [Iconography](../../iconography-design/references/rules.md#brands) set the limits.

## Protection

1. **Every brand goes through the build.** Never write its CSS by hand, because that skips the check.
2. **The build stops** if a brand changes a locked or unknown token, changes only some of the four gradient tokens, leaves out light or dark, uses a raw value or see-through text, or fails the contrast minimums. It also stops if a brand changes a text size, line height or another locked typography, spacing, sizing, shape, elevation, icon or layout token.
3. **The build warns** if the primary button looks like Delete or AI, if the brand changes its fonts, or if it changes its brand area but not its gradients. A person decides.
4. **A brand can raise the control heights, but never lower them.** The build checks this. [Accessibility](../../accessibility-design/references/rules.md) owns the minimums, and no brand can change those.

## High contrast

1. **It will use the same token names.** Its colours are not chosen yet.
2. **Until then, components must work with the high contrast setting in Windows.** It replaces colours and removes shadows, so never show an edge, a state or the focus with only a background or a shadow. Use a real border or outline.
