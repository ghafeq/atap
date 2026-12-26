# Page layouts

Status: Journey is approved and built. The other five layouts, their widths, the centred Question page and the navigation at the top of Main are approved. Their other details are a first version, to test when we build them. All are ours.

A page layout is a pattern (layer 4). It gives a page its places. It holds no text, data or actions of its own.

| Layout | Used for | Width |
| --- | --- | --- |
| [Sign-in](#sign-in) | Sign in, new password | One small centred box |
| [Main](#main) | Dashboard, lists | Up to `layout-page-max` |
| [Journey](#journey) | A task with steps from start to end, such as buying a policy | Steps, then a container with one or two panels |
| [Question](#question) | One question outside a journey, Consent | One column, `layout-reading-max` |
| [Content with sidebar](#content-with-sidebar) | Review Answers and Checkout, with Running Summary | 8 and 4 columns |
| [Workspace](#workspace) | AI Fill, code, wide tables | Full width |

**Which one?** If people go through a task with steps, use Journey. Atap uses it on every page. If people read or answer, use Question. If they need a total or summary in view while they work, use Content with sidebar. If they need the whole screen as a tool, use Workspace. Everything else uses Main.

## All layouts

1. **One `<main>` and one `h1`.** Use `<header>`, `<nav>`, `<aside>` and `<footer>` for the other places, so screen readers can jump between them.
2. **A "Skip to content" link comes first** when a header or navigation comes before the content.
3. **The order in the code is the reading order,** on every screen.
4. **Page errors go above the content:** Error Summary first, then an Alert.
5. **Loading keeps the places.** Show Skeletons where the content will be, so nothing jumps.
6. **Space comes from tokens:** `space-page-margin` at the sides, `space-section` between sections. Parts fixed to a screen edge also need [the safe area](../responsive/rules.md#phone-edges).
7. **The page scrolls as a whole.** Only Workspace and Journey may have parts that scroll by themselves.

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

## Journey

The owner chose this layout on 2026-12-26. It has three layers. Only the panel and the paper are white, so people look there first.

| Part | What it is | Colour | Corners |
| --- | --- | --- | --- |
| Shell | The whole page. The logo and the steps stand on it, with no box and no line around them. | `color-surface-shell` | None |
| Container | One part that holds the whole task | `color-surface-1` | `radius-workspace` |
| Panel | The form, with its own [navigation footer](#navigation-footer) | `color-surface-2`, no edge and no shadow | As the container |
| Paper | A document beside the panel | `color-surface-2`, a subtle edge, `shadow-card` | `radius-none`, so it looks like paper |

| Base | Medium | Large |
| --- | --- | --- |
| Logo and steps at the top. The panel fills the width, and there is no container. | The panel fills the container | Steps beside the container, `layout-side` wide. The paper stands beside the panel. |

- In React: `JourneyShell` is in `app/layout.tsx`, once. Each page is a `JourneyPage`. A document is a `Paper`. All are in `src/patterns/`.
- **The container is always the same.** On a large screen it is as high as the window, and the panel scrolls in it. Under 40rem high, the page scrolls as a whole.
- **The panel fills the container (the owner, 2026-12-26).** There is no space around it and no line. So the grey of the container only shows beside a paper. The fields stand in the middle of the panel, up to `layout-reading-max`.
- **During the questions the panel stands alone.** There is no price yet, so a document would be empty.
- **From the quote on, the paper stands beside it.** First it is the quote. After the payment it is the receipt. Never call it an invoice: that asks for money.
- **A quote that is out of date says so on the paper too,** with a tag, a line through the price, and a sentence.
- **Nothing is lost below large.** The paper is not there, so the page itself shows the same facts, in parts with the class `journey-narrow`. Both read the same data.
- **Its facts stand in our VerticalTable,** the same one as on the page.
- **Nothing on the paper can be pressed.**
- **3D pictures are only for a few answers that decide a lot,** the types of premises and of cover. They all come from `art/render.py`, so they stay one family. They are not icons: see [Iconography](../iconography/rules.md).
- **Saved answers are a summary, not tables:** `AnswerSummary`. Every group is a `compact` [Card](../../../packages/components/card/card.md) with its Edit button at the top. One answer on each line: the names stand in one column and the answers in the next, in every card, so people read straight down (the owner, 2026-12-26). On a phone the name stands above its answer. The names are quiet, the answers are not.
- **On Your quote, the price is the only loud part (2026-12-26).** Coloured boxes are only for what needs an action, such as a price that failed. The reason for a new price is one short, small, grey line under the price, never in a popover, and the note about staff is grey. Under it stand three numbers with their names: Employees, Due when you buy and Total for the year (the owner, 2026-12-26). "12 monthly payments. No extra fees." stands there only on smaller screens, because the document says it on a large one.
- **Our offer has a colour, the answers do not (the owner, 2026-12-26).** The price card is a `brand` Card, and the answers are white cards. When the price failed, the card is white too, because the offer no longer counts.
- **Payment shows the brand of the card while people type (the owner, 2026-12-26).** Tabs choose between Card, PayPal and Apple Pay. The logo of the brand stands in the number field. There is no picture of the card: it only repeats the fields.
- **The price card has moving colour washes and rolling numbers (the owner, 2026-12-26).** See [Price card](../motion/rules.md#price-card).
- **A new price is never a Toast.** A Toast goes away, and people need the reason while they decide.
- **Every page of the journey has the same column (the owner, 2026-12-26).** Title, content and footer buttons stand on the same lines on every page, so nothing jumps between two steps. There is no wide page.
- **The description stands right below the title,** without a gap, in `color-text-secondary`. So do other paragraphs that explain.
- The steps cover the whole journey: Activity, Business, Cover, Details, Quote, Payment. Check answers belongs to Quote. When all is done, the steps stay only beside the page.
- Printing gives one column, without the steps, the footer and the paper.

## Question

| Place | Holds |
| --- | --- |
| Top | Progress Steps |
| Content | `h1` with the question, explanation, answer |
| [Navigation footer](#navigation-footer) | Back, Continue |

| Every screen |
| --- |
| One column up to `layout-reading-max`, centred. The header lines up with it. |

- The fields and the buttons are large. Buttons that edit an answer are medium.
- One question, or one small group of questions, on each page.
- Continue stands in the footer, so it is always in sight. The owner chose this on 2026-12-26. Before, it came straight after the answer. While people type on a phone, the keyboard can cover it. The Enter or Go key also submits.
- The header sits further in than on other pages, so it shifts when people come from another layout. We accept that.

## Navigation footer

`NavigationFooter` in `src/patterns/navigation-footer.tsx` holds the way through a task with steps: Back at the start, and one main button at the end.

| Button | Look | When |
| --- | --- | --- |
| Back | Secondary, with the arrow | On every page but the first |
| Continue | Primary | Goes on, or submits the form of the page |
| Submit, such as "Pay £65" | Primary | Says what happens, never only "Submit" |
| Accept, "Accept £65 a month" | Primary, with an arrow after the words | Accepts the quote and opens Payment |

- It is a bar of [glass](../elevation/rules.md#glass) at the bottom of the panel. Its buttons line up with the fields.
- On a phone, the main button takes the room beside Back.
- It holds only these two buttons. An error or a notice stands in the page, and scrolls into view.
- On a low screen, under 30rem, it does not stick. It then stands at the end of the panel.
- It leaves room with `scroll-padding`, so it never covers the focus.
- It is not printed.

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
