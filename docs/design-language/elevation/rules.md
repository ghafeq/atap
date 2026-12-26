# Elevation rules

Status: approved.

**Labels:** **source** means a page or its published code states it. **ours** means we chose it. Test it.

**Sources**
- **Atlassian**: [Elevation](https://atlassian.design/foundations/elevation) and its published [tokens](https://unpkg.com/@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-light.js)
- **Primer**: published [shadows](https://primer.style/product/primitives/color/) and [layers](https://unpkg.com/@primer/primitives/dist/css/functional/size/z-index.css), GitHub

All values are in `packages/elevation/tokens.md`. All colours are in `packages/color/tokens.md`.

---

## Which part has which level

| Level | Parts | Surface | Edge | Shadow |
| --- | --- | --- | --- | --- |
| **Flat** | Choice Card, the panel of a Journey, Alert, field, a card in a card, Card with `variant="filled"` or `"outline"` | As in Colour | As in Borders | None |
| **Card** | Card with any other type, CardGroup, the paper of a [Journey](../layout/page-layouts.md#journey) | `color-surface-2` | 1px, as in Borders | `shadow-card` |
| **Sticky** | Header, bottom bar | `color-surface-page`, or [glass](#glass) | A divider | None |
| **Splash** | Splash screen, over the whole page | `color-surface-shell` | None | None |
| **Overlay** | Menu, open list, calendar popup, Dialog | `color-overlay-surface` | 1px, `color-border-subtle` | `shadow-overlay` |
| **Overlay, no edge** | Toast | `color-overlay-surface`. The ones behind are grey. | 1px, see-through | `shadow-overlay` on the front one, and on all when they spread |
| **Overlay, no shadow** | Drawer | `color-overlay-surface` | 1px, `color-border-subtle` | None. The backdrop separates it. |
| **Overlay, no shadow** | Tooltip | `color-inverse-surface` | 1px, see-through | None. Its inverse colour separates it. |

The three **Overlay** rows with `color-overlay-surface` get their surface, edge and shadow from the class `overlay` in `packages/components/shared/overlay.css`. Never write them again in a component. Dialog and Drawer lie in an `overlay-layer` from the same file, which fills the screen.

## Shadows

1. **There are two shadows, and each has one meaning (ours).** The subtle `shadow-card` says "these things belong together". The larger `shadow-overlay` says "this lies on top". Never swap them, and never use one as decoration.
2. **Every part with a shadow also has a 1px edge (ours).** The shadow falls down, so it does not show the top of a white menu on a white page. It is weak in dark mode, and Windows high contrast removes it. **Toast is the exception:** the user chose the shadow alone. Its edge is there but see-through, so Windows high contrast can show it.
3. **Menus and dialogs have the same shadow (source: Atlassian, Primer).** The backdrop already makes a dialog stand out.
4. **Cards do not lift on hover (ours).** Their surface colour changes, and the shadow stays the same.
5. **Sticky bars have a line, not a shadow (source: Atlassian).**
6. **A shadow never shows a state or the focus alone (ours).** Windows high contrast removes it.

## Glass

Glass lets people see that the page goes on under a bar. The class `glass` in `packages/components/shared/glass.css` holds all of it: `color-glass-surface`, `blur-glass` and the solid versions.

1. **Glass is only for a bar that stays on screen while the page scrolls under it (ours),** such as the [navigation footer](../layout/page-layouts.md#navigation-footer). Never use it on a card, a menu, a dialog or as decoration. There, it says nothing.
2. **The colour and the blur always go together (ours).** Without the blur, the words below run through the words on the bar.
3. **On glass, use only `color-text-primary`, `color-text-secondary`, and primary or secondary buttons (ours).** `npm test` in Colour checks the text and the focus ring with pure black and pure white below, which is the worst case. Brand text and edges of fields are too weak there.
4. **It becomes solid when people ask for it (ours):** with less transparency, more contrast, or Windows high contrast. It is also solid in a browser that cannot blur.
5. **Never put glass on glass (ours).** At most one such bar stands at each edge of the screen.

## Opacity

Colours are see-through by themselves, as `color-surface-hover`. An opacity token is only for a whole part (the owner, 2026-12-27).

1. **Three tokens, one for each job:** `opacity-behind`, `opacity-quiet` and `opacity-pulse`. A fade between 0 and 1 needs none.
2. **Never use one on words that people must read, or to show that something is off (ours).** Use the colour tokens, because their contrast is checked.

## Layers

1. **Overlays use the browser's top layer, with `popover="manual"` (ours).** No parent can then crop or cover them. They need no `z-index`.
2. **`z-index` is only for parts of the page, and only with the layer tokens (ours).** Inside one component that is `layer-focus`. Numbers that people invent always grow. The splash screen is one of them, because the server draws it before any script can open the top layer.
3. **A component keeps its own layers inside itself (ours).** Put `isolation: isolate` on it. Inside, it may use small numbers of its own.
4. **Use `layer-focus` only on parts that stand close together,** such as calendar days (ours). It needs `position: relative`, so never set it on everything with the focus. That would move a dialog, a sticky bar or the skip link out of place.
5. **A sticky bar never covers the focused part (ours).** Leave room with `scroll-padding-top` and `scroll-padding-bottom`. [Accessibility](../accessibility/rules.md) holds the minimum.

## Overlays together

1. **The last one that opens is on top.** The browser does this. Do not fight it.
2. **An overlay that opens from a dialog sits inside that dialog in the code (ours).** `useModal` switches off everything beside the dialog.
3. **A menu handles Escape itself, and calls `preventDefault()` (ours).** `useModal` then ignores the key, so one press closes one thing. With `popover="auto"` the browser closes the menu, but the key still reaches the dialog.
4. **No toast shows while a dialog is open.** [Interaction](../interaction/rules.md#announcements) says what happens to it.
5. **Only a Dialog or a Drawer dims the page (ours),** with `color-overlay-backdrop`. The backdrop is never blurred. Glass is for bars.
6. **One dialog at a time (ours).** `useModal` is made for one.

## Brands

1. **A brand can pick `sh-1` or `sh-2` for `shadow-overlay` (ours).** The brand build checks this.
2. **A brand cannot remove the shadow (ours).** On a white page, only a pale line would be left of a white menu.
3. **The layers, `shadow-card`, `color-shadow` and glass are locked (ours).**
