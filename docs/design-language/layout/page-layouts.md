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
4. **Page errors go above the content:** Error Summary first, then an Alert. The Error Summary is one line, "Check the 4 answers marked below", from two errors on. It has no list and no links (the owner, 2026-12-27): each field says what to do, and the first one gets the focus.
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
- A part of a page with a heading and no box is a `Section`. With a box, it is a [Card](../../../packages/components/card/card.md) with a `title`. What must not be on paper gets the class `no-print`.
- **The container is always the same.** On a large screen it is as high as the window, and the panel scrolls in it. Under 40rem high, the page scrolls as a whole.
- **The panel fills the container (the owner, 2026-12-26).** There is no space around it and no line. So the grey of the container only shows beside a paper. The fields stand in the middle of the panel, up to `layout-reading-max`.
- **During the questions the panel stands alone.** There is no price yet, so a document would be empty.
- **From the quote on, the paper stands beside it.** First it is the quote. After the payment it is the receipt. Never call it an invoice: that asks for money.
- **A new document rises into its place (the owner, 2026-12-26).** See [Paper](../motion/rules.md#paper). Give `JourneyPage` its `paperKind`.
- **A quote that is out of date says so on the paper too,** with a tag, a line through the price, and a sentence.
- **Nothing is lost below large.** The paper is not there, so the page itself shows the same facts, in parts with the class `journey-narrow`. Both read the same data. On /quote the saved answers are one line for each group there, with "Show all answers" above them: `folds` on `AnswerSummary`. The cover is never folded.
- **The paper has no boxes (the owner, 2026-12-26).** Thin lines go from edge to edge between its parts. Names are grey, facts are dark, and every fact starts on one line down the middle. The amount that matters most stands last and larger, and a grey logo ends the page. So the quote and the receipt use `FactList`, not a table.
- **Every fact uses [`FactList`](../../../packages/components/fact-list/fact-list.md) (the owner, 2026-12-26),** on the page, on the paper and below the price, so a name and its value always look the same. It has three layouts: `rows` in a compact Card, `split` on a Paper, and `columns` for two or three short facts.
- **Every Card in the journey is `compact`,** so they all have the same space and no shadow.
- **Two short fields share a row with `<Grid type="fields">`,** such as town and postcode, or expiry date and security code.
- **Nothing on the paper can be pressed.**
- **3D pictures are only for a few answers that decide a lot,** the types of premises and of cover. They all come from `art/render.py`, so they stay one family. They are not icons: see [Iconography](../iconography/rules.md).
- **Saved answers are a summary, not tables:** `AnswerSummary`. Every group is a `compact` [Card](../../../packages/components/card/card.md) with its Edit button at the top. One answer on each line: the names stand in one column and the answers in the next, in every card, so people read straight down (the owner, 2026-12-26). On a phone the name stands above its answer. The names are quiet, the answers are not.
- **On Your quote, the price is the only loud part (2026-12-26).** Coloured boxes are only for what needs an action, such as a price that failed. The old price stands below a new one, grey and in the normal text size: "Before: £65 a month". It was small first, but people need it to decide (2026-12-27). Beside it, it looked like a part of the new price (the owner, 2026-12-27). The reason for a new price is one short line of the same kind right under it, never in a popover, and the note about staff is grey. On the colour below it stand three numbers with their names: Employees, Due today and Total for the year (the owner, 2026-12-26). "12 monthly payments. No extra fees." stands there only on smaller screens, because the document says it on a large one.
- **The price stands on a white card, on one soft layer of colour (the owner, 2026-12-26).** The layer shows as a thin frame, and below the card it holds the three numbers. So white makes the price stand out, and no line is needed. The layer never gets dark or solid: that was heavier than the price. The numbers are there only while the price can be accepted.
- **Our offer has a colour, the answers do not (the owner, 2026-12-26).** Only the price lies on a layer of `brand-soft`. When the price failed, the layer goes and the white card stays, because the offer no longer counts.
- **Payment shows the brand of the card while people type (the owner, 2026-12-26).** Tabs choose between Card, PayPal and Apple Pay. The logo of the brand comes into the number field from the left, as soon as the first digits say it. An empty field has no logo (the owner, 2026-12-27). The Pay button shows the same logo, or that of PayPal or Apple Pay (the owner, 2026-12-27). It says "Pay £65" for all of them, and screen readers also hear "with PayPal". There is no picture of the card: it only repeats the fields.
- **The price card has moving colour washes and rolling numbers (the owner, 2026-12-26).** See [Price card](../motion/rules.md#price-card).
- **After Pay, the page gets soft and a glow rises over it (the owner, 2026-12-26).** Then the policy and the receipt come out sharp. See [Payment](../motion/rules.md#payment).
- **A new price is never a Toast.** A Toast goes away, and people need the reason while they decide.
- **Every page of the journey has the same column (the owner, 2026-12-26).** Title, content and footer buttons stand on the same lines on every page, so nothing jumps between two steps. There is no wide page.
- **The description stands right below the title,** without a gap, in `color-text-secondary`. So do other paragraphs that explain.
- **Beside the page, the first step stands on the line of the first field or card (the owner, 2026-12-27),** not in the middle of the screen. So people read across from the step to its form, and the steps stand still from page to page.
- The steps cover the whole journey: Your business, Location and contact, Cover, Quote, Payment. Your business asks for the activity, the size and earlier claims, under one title and with no heading between them (the owner, 2026-12-27): a heading in the middle looked like another page. Check answers belongs to Quote. When all is done, they fold into one line beside the page, "All done", and go away on smaller screens (the owner, 2026-12-27).
- **Your policy is a timeline (the owner, 2026-12-26):** when it starts, the payments every month, and when it ends, on one teal rail. Where the policy is now lies on grey. Each moment has a title, one short line and a filled icon on the rail (the owner, 2026-12-27): a shield, a calendar and a flag. The colours are those of the steps: solid for now, soft for later.
- **The printed policy fits one sheet,** A4 or US Letter, without the steps, the footer and the paper. Everything around the cards is a plain block there: a grid or flex box would move as a whole to the next sheet and leave the first one empty.

## Question

| Place | Holds |
| --- | --- |
| Top | Progress Steps |
| Content | `h1` with the question, explanation, answer |
| [Navigation footer](#navigation-footer) | Back, Continue |

| Every screen |
| --- |
| One column up to `layout-reading-max`, centred. The header lines up with it. |

- The fields and the buttons are large. Buttons that edit an answer, and buttons in an Alert or in Demo controls, are medium.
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
