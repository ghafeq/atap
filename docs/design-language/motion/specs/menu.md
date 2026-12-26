# Menu

Status: draft, awaiting approval. Nothing is built.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that a list of choices belongs to the button that opened it.

**Use for:** a menu of actions, a select, or a small popover next to its button.

**Do not use for:**
- Right-click menus. They open with no motion (source: [Guidelines](https://interfaces.rauno.me)), because they are frequent and not new.
- Command menus and menus opened with a shortcut. Pass `transition="none"`.
- A menu people open tens of times a day. Pass `transition="none"`.
- Content that needs the whole attention. Use [Dialog](dialog-sheet.md).

## Start

`open` is false. Nothing shows, and nothing can be reached with Tab.

| Part | Starts at |
| --- | --- |
| Size | `--motion-scale-enter`, from the corner or edge next to the button |
| Opacity | 0 |

Growing from the button shows where the menu came from (source: [Tips](https://emilkowal.ski/ui/7-practical-animation-tips)). If there is no room and the menu opens upward, the origin moves with it.

## End

`open` is true. The menu is at rest next to its button.

## Order of steps

**Opening**
1. The button shows [Press](press.md) feedback. Then interaction sets `open`.
2. The menu grows and fades in as one piece. The items do not arrive one after another, because the user is already looking for one of them.
3. Items work from the first moment.

It takes **180ms**.

**Closing**
1. The user chooses, or leaves. Interaction acts at once.
2. The menu fades out and shrinks a little toward the button.

It takes **140ms**.

**Moving over items:** the highlight changes at once. It happens many times in each use, so motion would trail behind the pointer.

**A submenu:** the same motion, from the side of its parent item.

## Tokens used

| Part | Token |
| --- | --- |
| Opening | `--motion-duration-popup`, `--motion-ease-enter` |
| Closing | `--motion-duration-popup-exit`, `--motion-ease-exit` |
| Size | `--motion-scale-enter` |

- **180ms is a source value:** Tips uses it for a select.
- **Not `scale.pop`.** On a menu it would be a huge jump.

## When interrupted

- **Closed while opening, or opened while closing:** it turns back from its current size and opacity. This also counts with `transition="none"`. The component notices by itself.
- **An item is chosen while the menu still grows:** it works. The menu closes from its current size.
- **Another menu opens while this one closes:** both play at once. The new one never waits.
- **The next menu in the same bar, when one is already open:** no motion, for both. The user is comparing them. Tips says the same about tooltips.
- **The page scrolls or changes size:** the menu stays with its button, with no motion.

## When cancelled

Cancel belongs to interaction. Motion only sees `open`.

- **Escape:** interaction passes `transition="none"`. At rest it closes at once. Midway it turns back smoothly.
- **A tap outside, or Tab:** closes. Both use the normal exit.
- **Inside a dialog:** one Escape closes only the menu. The menu must stop the key, and `useModal` then leaves it alone.

## Reduced version

The menu fades in and out in place. The size token becomes 1 by itself, and fades keep their time. It turns on with the system setting, or with `data-reduced-motion="true"` on a parent.

## Keyboard

All from [Menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) and [Menu](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/), W3C (source), unless marked "ours".

| Key | What it does |
| --- | --- |
| Enter or Space on the button | Opens the menu, on the first item |
| Down Arrow, or Up Arrow, on the button | Opens it on the first item, or on the last. The page calls these optional. |
| Up and Down Arrow in the menu | Moves between items. We go around at the ends. The page allows both. |
| Home and End | First and last item |
| A letter | The next item that starts with it. Optional. |
| Right Arrow, Left Arrow | Opens a submenu, and closes it. The other way around in right-to-left text (ours). |
| Enter or Space | Chooses the item and closes the menu |
| Escape | Closes this menu, and goes back to what opened it |
| Tab | Leaves, and closes all menus |

**Motion (ours):** Enter or Space on the button opens the menu the same as a tap. Arrow keys on the button pass `transition="none"`, and so does a shortcut.

These keys are for a list of actions. A select follows another pattern, which this draft does not cover.

## Focus

- **Opening:** on the first item, at once (source: Menu button). With a pointer too (ours), so arrow keys work next.
- **Moving:** the focus follows the arrow keys. Items that are switched off can have the focus, but do nothing (source: Menu).
- **Closing:** back to the button (source: Menu, for Escape). After a tap outside, it stays on what was tapped (ours).
- **After a choice:** back to the button, unless the choice opens something that takes the focus (ours).

The button needs `aria-haspopup` and `aria-expanded`. The list needs `role="menu"` and a label (source: Menu button and Menu).

The page behind stays usable. A menu is not a modal, so nothing becomes `inert`.

## Technique

**CSS only for the motion,** with the same small check as Pop for "still moving". Set `transform-origin` from the side the menu opens to. A popover puts it above the page.

TypeScript is needed for the keys and the place next to the button. That is interaction and layout, not motion, so it lives outside the component, as `useModal` does.

## Links studied

No 60fps shot was given for Menu. We read the text of the pages above.

## Questions for you

1. **Open on press, or on release?** Guidelines opens menus when the press starts, because it is faster. The approved interaction rules say release, so that people can cancel. **We suggest** release, to keep one rule. The cost is a small delay.
2. **How often is "often"?** The rules say no motion for things seen tens of times a day. **We suggest** motion by default, and `none` where the product team knows a menu is used all day.
3. **Who builds the keys and the placing?** **We suggest** one small hook, `useMenu`, in `packages/motion/interaction/`. A library would save work, but needs your OK.
