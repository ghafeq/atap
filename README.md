# Atap

Atap is a Next.js prototype for buying small business insurance online. It follows Alex, the owner of Willow Bakery, from the first question to an active demo policy.

**Live demo:** https://atap-psi.vercel.app

**Status:** complete as a prototype. Every page, recovery state and simulated service below works. [REFLECTION.md](REFLECTION.md) explains the decisions behind it.

Atap is a fictional brand and Willow Bakery is fictional data. The prototype has no backend, takes no real payments and sells no real insurance.

**Contents:** [Try it](#try-it) · [User flow](#user-flow) · [Front-end system design](#front-end-system-design) · [Design system](#design-system) · [Run it](#run-it) · [Checks](#checks) · [Skills for AI coding agents](#skills-for-ai-coding-agents)

## Try it

Open https://atap-psi.vercel.app, or [run the app yourself](#run-it). Then press **Demo controls**, which is on every page and also lists the test card and things to try.

1. Beside "Sample answers", press **Fill in**. Then press **Continue** on each of the three pages.
2. Press **Get my quote**. The price is £65 a month for 2 employees.
3. Press **Edit employees**, type 4 and save. The price changes to £82, with the reason.
4. Press **Accept £82 a month**.
5. Type the test card below, then press **Pay £82**.

**Test card:** 4242 4242 4242 4242, expiry 12/30, security code 123. Any name works. No other card number is accepted, but the page recognises Visa, Mastercard and American Express as you type. PayPal and Apple Pay are simulated too: they pay without a sign-in.

**Start again:** Demo controls, then **Start again**. It deletes everything that the demo saved in your browser.

### See each recovery state

| State | How to see it |
| --- | --- |
| Validation | Press Continue on an empty question page |
| Leave and resume | Fill in a page, close the tab and open the link again in the same browser |
| Generation failure | Demo controls, **Fail the next quote**, then **Get my quote** |
| Invalid count | On the Quote page, edit employees and save a blank field, -1 or 2.5 |
| Cancelled edit | Edit employees, type 4, then press **Cancel** |
| No demo price | Edit employees and save 3 |
| Recalculation failure | Demo controls, **Fail the next quote**, then save 4 employees |
| Payment failure | Demo controls, **Fail the next payment**, then pay |

Each forced failure happens once. **Try again** then works.

## User flow

| Part | What happens |
| --- | --- |
| 1. Get the quote | Alex answers three short pages and gets £65 a month for 2 employees |
| 2. Correct the quote | Alex changes the count to 4 and sees £82 beside £65, with the reason |
| 3. Accept and pay | Alex accepts the new quote, pays with a test card and gets a policy and receipt |

No account is needed. Eight recovery states keep Alex's work when something goes wrong.

| Recovery state | What Alex keeps |
| --- | --- |
| Validation | Every entry, with an error by the wrong field |
| Leave and resume | Answers and progress, in the same browser |
| Generation failure | All answers, with a retry and no price |
| Invalid count | The typed value, with an error |
| Cancelled edit | The saved count and price |
| No demo price | The new count, with the old price marked out of date |
| Recalculation failure | The new count, with checkout blocked until a retry works |
| Payment failure | The accepted quote and card fields, with a retry |

Select the image to open the live board.

<a href="https://claude.ai/artifact/6Y6yGAqyuJxe3WY3Hmm1JW">
  <img src="docs/images/atap-user-flow.png" alt="Atap user flow in three columns: Alex, System and Recovery states. It runs from the first question, through a £65 quote and its correction to £82, to payment and confirmation. The tables above describe the same flow." width="100%">
</a>

## Front-end system design

Each layer uses only the layers below it.

```mermaid
flowchart TD
  pages["Pages: app/"] --> patterns["Patterns: src/patterns/"]
  patterns --> kit["Design system: packages/"]
  pages --> state["State and quote rules: src/state/"]
  state --> service["Simulated service: src/service/"]
  service --> data["Dummy data: src/data/"]
  state --> storage["Browser storage"]
  service --> storage
```

| Layer | Job |
| --- | --- |
| Pages | Show information and send actions. They never work out a price. |
| Patterns | Page layouts and summaries shared by several pages |
| Design system | Tokens and components, used without changes |
| State | One reducer that decides what is allowed next |
| Service | Simulated prices, delays and failures |

### Quote rules

- The price is current only while it matches the saved answers.
- Any saved edit ends an earlier acceptance.
- Payment opens only for a current, accepted quote.
- One quote creates one policy, however many times the payment is tried.
- A late reply to old answers is ignored.
- Card details are never saved.
- Open tabs share one state, so an old tab cannot buy an old quote.
- Changes that are not saved are shown on the Quote page.

### Dummy data

| Item | Value |
| --- | --- |
| Business | Willow Bakery, a retail bakery in Bristol |
| Monthly price | £65 for 2 employees, £82 for 4 |
| Yearly total | £984 for the £82 quote, in 12 payments |
| Cover | Public liability up to £1,000,000 and £15,000 of business equipment |
| Excess | £250 for each equipment claim |
| Not covered | Stock spoilage |
| Policy | DEMO-WB-001, 7 December 2026 to 6 December 2027 |

There are no other prices. Any other cover or details answer shows "No demo price".

## Design system

The interface uses a custom design system in `packages/`. A layer uses only the layers before it:

Design language → Design tokens → Components → Patterns → Product

[ARCHITECTURE.md](ARCHITECTURE.md) explains how the layers work together. Atap uses the system's own teal as its brand colour.

### Foundations

| Foundation | Covers | Rules | Tokens |
| --- | --- | --- | --- |
| Accessibility | Contrast, keyboard, focus and touch targets | [Rules](docs/design-language/accessibility/rules.md) | [Tokens](packages/accessibility/tokens.css) |
| Borders | Thickness, dividers and focus rings | [Rules](docs/design-language/border/rules.md) | [Tokens](packages/border/tokens.md) |
| Colour | Brand, status, surface, text and border colours | [Rules](docs/design-language/color/rules.md) | [Tokens](packages/color/tokens.md) |
| Elevation | Shadows, overlays and layers | [Rules](docs/design-language/elevation/rules.md) | [Tokens](packages/elevation/tokens.md) |
| Iconography | Icon style, size and line weight | [Rules](docs/design-language/iconography/rules.md) | [Tokens](packages/icon/tokens.md) |
| Interaction | States, focus, errors and loading | [Rules](docs/design-language/interaction/rules.md) | None |
| Layout | Columns, page width and reading width | [Rules](docs/design-language/layout/rules.md) | [Tokens](packages/layout/tokens.md) |
| Motion | Duration, easing and transitions | [Rules](docs/design-language/motion/rules.md) | [Tokens](packages/motion/tokens.css) |
| Responsive | Breakpoints and layout changes | [Rules](docs/design-language/responsive/rules.md) | [Screens](packages/responsive/screens.json) |
| Shape | Corner radius | [Rules](docs/design-language/shape/rules.md) | [Tokens](packages/shape/tokens.md) |
| Sizing | Control heights and widths | [Rules](docs/design-language/sizing/rules.md) | [Tokens](packages/sizing/tokens.md) |
| Spacing | Gaps, padding and margins | [Rules](docs/design-language/spacing/rules.md) | [Tokens](packages/spacing/tokens.md) |
| Theming | Light, dark and brands | [Rules](docs/design-language/theming/rules.md) | None |
| Typography | Type scale, weight and line height | [Rules](docs/design-language/typography/rules.md) | [Tokens](packages/typography/tokens.md) |

### Components

The package exports 46 components. Most have a guide beside their code in `packages/components/`.

| Group | Components |
| --- | --- |
| Actions | Button, IconButton, LinkButton |
| Form fields | TextInput, TextArea, NumberInput, MaskedInput, PasswordInput, OtpInput, DateInput, DatePicker, Calendar, Select, MultiSelect, Listbox, FileUpload |
| Choices | Checkbox, CheckboxGroup, RadioGroup, ToggleSwitch, SelectableTag, TagSelect |
| Feedback | Alert, AlertSlot, Toast, StatusTag, Loader, ProgressBar, ProgressSteps, SkeletonBox, SkeletonText, SkeletonAvatar, SkeletonGroup |
| Overlays | Dialog, Drawer, Tooltip |
| Content | Card, CardGroup, Table, FactList, Link, Accordion, Tabs, Pagination |
| Icon | Icon, IconText |

Two more packages hold components:

| Package | Components |
| --- | --- |
| `packages/layout` | Container, Grid, Stack, Row |
| `packages/motion` | Pop, Roll, Move, Sequence, Track, Reveal, Loop |

### Components on each page

| Page | Components |
| --- | --- |
| Activity | ProgressSteps, Select, TextInput, NumberInput, RadioGroup, Alert, AlertSlot, Button |
| Business | ProgressSteps, TextInput, RadioGroup, Alert, AlertSlot, Button |
| Cover | ProgressSteps, CheckboxGroup, TextInput, DatePicker, Alert, AlertSlot, Button |
| Check answers | ProgressSteps, Icon, Alert, AlertSlot, Button |
| Quote | ProgressSteps, Card, StatusTag, Icon, Alert, AlertSlot, Button, Drawer |
| Quote, in the edit drawer | Select, TextInput, NumberInput, RadioGroup, CheckboxGroup, DatePicker, Alert, AlertSlot, Button |
| Payment | Tabs, Card, MaskedInput, TextInput, Alert, AlertSlot, Button |
| Confirmation | Card, StatusTag, Alert, Button |

The table includes components that a page uses through a pattern. Every page also has **Demo controls**, made with Button and Drawer. While the saved answers load, pages show SkeletonBox, SkeletonGroup and SkeletonText.

## Run it

Use Node.js 22 or later.

```
npm install
npm run dev
```

Open http://localhost:3000.

```
npm run typecheck
npm test
npm run build
```

## Checks

`npm test` runs 209 automatic tests. They cover the state and quote rules, validation, storage, the simulated service, the test card, the number and date formats, and the lists of activities and premises. Three more check that the pages reuse the design system: no raw values, no hand-made buttons, links or fact lists. They do not cover how the pages behave.

These checks were done on a production build, in one Chromium browser on a Mac, mostly with a script that pressed the buttons:

- Every step of "Try it", from the first question to the policy
- Every row of "See each recovery state"
- A different card number is refused, and card details are not in the browser storage
- The preview image and the page information for shared links

No phones, other browsers or screen readers have been tested yet.

## Skills for AI coding agents

The rules live in two groups in `.claude/skills/`, so an agent follows the same decisions in every step.

| Group | Skills |
| --- | --- |
| `engineering` | `atap-user-flow` and `atap-system-design` |
| `design-system` | 14 skills, one for each foundation |

The full design rules are in `docs/design-language/`.

## Licences

Inter, JetBrains Mono and Lucide icons keep their own licences, stored beside their files in `packages/`.
