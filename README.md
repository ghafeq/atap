# Atap

Atap is a Next.js prototype for buying small business insurance online. It follows Alex, the owner of Willow Bakery, from the first question to an active demo policy.

**Status:** in development. The quote rules and simulated service are built. The pages and patterns are planned.

Atap is a fictional brand and Willow Bakery is fictional data. The prototype has no backend, takes no real payments and sells no real insurance.

**Contents:** [User flow](#user-flow) · [Front-end system design](#front-end-system-design) · [Design system](#design-system) · [Run it](#run-it) · [Skills for AI coding agents](#skills-for-ai-coding-agents)

## User flow

| Part | What happens |
| --- | --- |
| 1. Get the quote | Alex answers four short pages and gets £65 a month for 2 employees |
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

The package exports 44 components. Most have a guide beside their code in `packages/components/`.

| Group | Components |
| --- | --- |
| Actions | Button, IconButton, LinkButton |
| Form fields | TextInput, TextArea, NumberInput, MaskedInput, PasswordInput, OtpInput, DateInput, DatePicker, Calendar, Select, MultiSelect, Listbox, FileUpload |
| Choices | Checkbox, CheckboxGroup, RadioGroup, ToggleSwitch, SelectableTag, TagSelect |
| Feedback | Alert, AlertSlot, Toast, StatusTag, Loader, ProgressBar, ProgressSteps, SkeletonBox, SkeletonText, SkeletonAvatar, SkeletonGroup |
| Overlays | Dialog, Drawer, Tooltip |
| Content | Card, CardGroup, Table, VerticalTable, Accordion, Tabs, Pagination |
| Icon | Icon |

Two more packages hold components:

| Package | Components |
| --- | --- |
| `packages/layout` | Container, Grid, Stack, Row |
| `packages/motion` | Pop, Roll, Move, Sequence, Track, Reveal, Loop |

### Components on each page

| Page | Components |
| --- | --- |
| Activity | TextInput, Button, ProgressSteps |
| Business | TextInput, RadioGroup |
| Cover | CheckboxGroup, TextInput |
| Details | TextInput, NumberInput, RadioGroup, DatePicker |
| Check answers | VerticalTable, Button, Alert |
| Quote | Card, VerticalTable, StatusTag, Drawer, NumberInput, Alert |
| Accept | VerticalTable, Checkbox, Button |
| Payment | MaskedInput, TextInput, Alert, Button |
| Confirmation | Card, VerticalTable, StatusTag, Button |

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

## Skills for AI coding agents

The rules live in two groups in `.claude/skills/`, so an agent follows the same decisions in every step.

| Group | Skills |
| --- | --- |
| `engineering` | `atap-user-flow` and `atap-system-design` |
| `design-system` | 14 skills, one for each foundation |

The full design rules are in `docs/design-language/`.

## Licences

Inter, JetBrains Mono and Lucide icons keep their own licences, stored beside their files in `packages/`.
