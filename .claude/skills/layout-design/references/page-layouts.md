# Page layouts

Status: the five layouts, their widths, the centred Question page and the navigation at the top of Main are approved. The other details are a first version, to test when we build them. All are ours. None is built yet.

A page layout is a pattern (layer 4). It gives a page its places. It holds no text, data or actions of its own.

| Layout | Used for | Width |
| --- | --- | --- |
| [Sign-in](#sign-in) | Sign in, new password | One small centred box |
| [Main](#main) | Dashboard, lists | Up to `layout-page-max` |
| [Question](#question) | Question Step, Consent, Confirmation | One column, `layout-reading-max` |
| [Content with sidebar](#content-with-sidebar) | Review Answers and Checkout, with Running Summary | 8 and 4 columns |
| [Workspace](#workspace) | AI Fill, code, wide tables | Full width |

**Which one?** If people read or answer, use Question. If they need a total or summary in view while they work, use Content with sidebar. If they need the whole screen as a tool, use Workspace. Everything else uses Main.

## All layouts

1. **One `<main>` and one `h1`.** Use `<header>`, `<nav>`, `<aside>` and `<footer>` for the other places, so screen readers can jump between them.
2. **A "Skip to content" link comes first** when a header or navigation comes before the content.
3. **The order in the code is the reading order,** on every screen.
4. **Page errors go above the content:** Error Summary first, then an Alert.
5. **Loading keeps the places.** Show Skeletons where the content will be, so nothing jumps.
6. **Space comes from tokens:** `space-page-margin` at the sides, `space-section` between sections. Parts fixed to a screen edge also need [the safe area](../../responsive-design/references/rules.md#phone-edges).
7. **The page scrolls as a whole.** Only Workspace may have parts that scroll by themselves.

## Sign-in

| Place | Holds |
| --- | --- |
| Top | Logo |
| Box | `h1`, Error Summary, fields, one main button |
| Below | Links, such as "Forgot password" |

| Base | Medium and Large |
| --- | --- |
| Fills the width inside the page margins, at the top | Centred box, up to `size-box-max` |

- No navigation, so nothing distracts.
- Let people paste passwords and use a password manager.
- The box is at most `size-box-max` wide. Its fields and button are large. On a phone, the button fills the width.

## Main

| Place | Holds |
| --- | --- |
| Header | Logo, navigation, account |
| Content | `h1` with the page's main action, then sections, cards or a table |
| Footer | Legal and help links |

| Base | Medium | Large |
| --- | --- | --- |
| Navigation behind a menu button | | Navigation in view, at the top |

- Cards fill the row by themselves, as [the rules](rules.md#cards) say: one on a small phone, two on a tablet, three or four on a desktop.
- Navigation at the top holds about five links. A product with more needs a side menu, which is not designed yet. Ask the user first.
- **Not decided:** if a menu button is still needed on medium.

## Question

| Place | Holds |
| --- | --- |
| Top | Progress Steps, Back |
| Content | `h1` with the question, explanation, answer, then Continue |

| Every screen |
| --- |
| One column up to `layout-reading-max`, centred. The header lines up with it. |

- The fields and Continue are large. On a phone, Continue fills the width.
- One question, or one small group of questions, on each page.
- Continue comes straight after the answer. It does not stick to the bottom, where the on-screen keyboard could cover it.
- The header sits further in than on other pages, so it shifts when people come from another layout. We accept that.
- Confirmation uses the same column, without Back or Progress Steps.

## Content with sidebar

| Place | Holds |
| --- | --- |
| Content | `h1`, sections, main button |
| Sidebar, an `<aside>` with a name | Running Summary |

| Base and Medium | Large |
| --- | --- |
| One column. The sidebar is a bar at the bottom with the total. It opens to show the rest. | 8 columns of content, 4 of sidebar |

- The content comes first in the code.
- On Checkout, the main button is large, and fills the width on a phone.
- The bar must never cover the focus or the end of the page. Leave space at the end, and use `scroll-padding-bottom`.
- Keep the bar to one line at the normal text size, and let it wrap when text is larger. **To test:** at 400% zoom the window is very low, so a bar that sticks may take too much of it.
- Announce a new total without moving the focus.

## Workspace

| Place | Holds |
| --- | --- |
| Header | Name of the work, save status, main action |
| Work area | Editor, table, or source and result next to each other |

| Base and Medium | Large |
| --- | --- |
| One part at a time, with Tabs to switch | Parts next to each other |

- It fills the screen and ignores `layout-page-max`. The page margins stay.
- Long text inside still stops at `layout-reading-max`.
- Only the parts themselves scroll sideways, never the page. A part that scrolls can be reached and scrolled with the keyboard.

## What is still missing to build them

Container, Grid, Stack and Row are ready. See [parts.md](parts.md).

| Needed | For |
| --- | --- |
| Header, navigation, footer, "Skip to content" link | Sign-in uses only the logo. Main needs all. |
| Table | Main, Workspace |
| Code editor | Workspace |

These parts are not on the current list of 23 components and 14 patterns.
