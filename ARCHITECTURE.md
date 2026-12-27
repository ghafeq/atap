# Design system architecture

This file says how the design system is built, who owns what, and in which order we work. It sets no design values. Lines marked **suggested** are not decided yet.

## 1. The five layers

Design Language → Design Tokens → Components → Patterns → Product Experience

A layer uses only the layers before it. A component may use tokens, but a token never knows about a component.

| Layer | Purpose | Belongs here | Does not belong here |
| --- | --- | --- | --- |
| **1. Design Language** | Say what we decided, and why | Principles, rules and reasons, in words | Code, or values with no reason |
| **2. Design Tokens** | Give each decision a name that code can use | Named values, and their versions for each theme | Rules, or values that no decision supports |
| **3. Components** | Give every project the same reusable parts | Parts with their states, keyboard and focus behaviour | Raw values, brand names, business logic |
| **4. Patterns** | Solve a common task once | Components combined, with rules for using them | New visual styles, or content from one project |
| **5. Product Experience** | Serve real users | Screens, flows, content and data | Anything that a second project also needs |

| Layer | The system provides | Each project provides |
| --- | --- | --- |
| **1. Design Language** | The 14 foundations and their rules | Its brand character, within the rules |
| **2. Design Tokens** | Token names, default values, fixed minimums | Its brand values for those names |
| **3. Components** | The components | Content and settings, no changes to their code |
| **4. Patterns** | The patterns | Its own text, data and actions |
| **5. Product Experience** | Nothing | Everything |

## 2. The 14 Design Language foundations

| # | Foundation | Covers | Status |
| --- | --- | --- | --- |
| 1 | Colour | Brand, semantic, surface, text, border and interactive colours | **Approved** |
| 2 | Typography | Font families, type scale, weights, line height, letter spacing | **Approved** |
| 3 | Spacing | Spacing scale, padding, margins, layout rhythm | **Approved** |
| 4 | Sizing | Width, height, dimensions, min/max constraints | **Approved** |
| 5 | Grid & Layout | Columns, containers, alignment, breakpoints, responsive behaviour | **Approved** |
| 6 | Shape & Radius | Corner radius, geometry, component shapes | **Approved** |
| 7 | Borders | Thickness, styles, dividers, outlines, focus rings | **Approved** |
| 8 | Elevation | Shadows, depth, overlays, layering | **Approved** |
| 9 | Iconography | Icon styles, sizes, stroke weights, alignment | **Approved** |
| 10 | Motion | Duration, easing, transitions, stagger, animation principles | **Approved** |
| 11 | Interaction | Hover, focus, active, selected, disabled and loading states | **Approved** |
| 12 | Accessibility | Contrast, keyboard navigation, focus visibility, touch targets, reduced motion | **Approved** |
| 13 | Responsive Behaviour | Fluid scaling, adaptive layouts, container queries, device breakpoints | **Approved** |
| 14 | Theming | Light, dark, high contrast and brand-specific themes | **Approved** |

## 3. One owner for each shared item

The owner holds the rule. The others link to it and do not repeat it.

| Shared item | Owner | Also named in |
| --- | --- | --- |
| Focus ring look | Borders | Accessibility, Interaction |
| When focus shows | Interaction | Accessibility |
| Breakpoint values | Responsive Behaviour | Grid & Layout |
| Reduced motion | Motion | Accessibility |
| Touch target minimum | Accessibility | Sizing, Interaction |
| Interactive colours | Colour | Interaction |

**Other overlaps we found. All owners are suggested.**

| Shared item | Foundations | Suggested owner | Reason |
| --- | --- | --- | --- |
| Contrast minimum | Colour, Accessibility, Theming | Accessibility | It is a minimum. Colour picks values that meet it. |
| Focus visibility minimum | Borders, Accessibility | Accessibility | Borders designs a ring that meets it |
| Keyboard behaviour | Interaction, Accessibility | Interaction | Its approved rules already cover it |
| Focus ring and border colours | Colour, Borders | Colour | Borders keeps thickness and style |
| Shadow and overlay colours | Colour, Elevation | Colour | Elevation keeps depth and order |
| High contrast | Theming, Accessibility | Theming | Accessibility sets the minimum it must reach |
| Values in each theme | Theming, all others | The foundation of that value | Theming owns only how themes switch |
| Responsive layout | Grid & Layout, Responsive Behaviour | Responsive Behaviour | Grid says what the layout is, Responsive says when it changes |
| Container widths | Grid & Layout, Sizing | Grid & Layout | They are part of the page structure |
| Gaps between columns | Grid & Layout, Spacing | Spacing | Grid picks from the spacing scale |
| Icon sizes and stroke weights | Iconography, Sizing, Borders | Iconography | They must match the icon drawings |
| Text that scales with the screen | Typography, Responsive Behaviour | Typography | Responsive owns the method, Typography the sizes |
| Loading | Interaction, Motion | Interaction | It decides when. Motion decides how it moves. |

## 4. Rules

1. **Components use semantic tokens only, never raw values.**
2. **A brand changes tokens only, never component code.**
3. **Token names describe the job, not the look:** `color-action`, not `color-blue`.
4. **No project can switch off** the accessibility minimums, keyboard and focus behaviour, or reduced motion.

**The test:** two very different brands run on the same components, with no change to component code. If a brand needs a code change, a token is missing or a component is wrong.

### Names of component props

The same word means the same thing in every component.

| Prop | Means | Values |
| --- | --- | --- |
| `variant` | How it looks | `default` is the normal look. `boxed` has a quiet grey edge around it. `outline` has an edge and no fill. `plain` has no lines and no edge. `inverse` is for a strong colour. |
| `status` | What happened, or how work ended | `success`, `warning`, `danger`. Alert and StatusTag also have `info` and `neutral`, and Dialog has `info`. ProgressSteps and FileUpload have a few of their own. |
| `size` | How large it is | `small`, `medium`, `large` |
| `shape` | Its corners | `default`, `pill` |

`type` never says how something looks. In a SkeletonGroup it says how it moves, and in a Grid what it lays out.

## 5. Where the existing work fits

| Existing work | Where it is | Layer |
| --- | --- | --- |
| Motion principles and rules | `docs/design-language/motion/` | 1. Design Language |
| Interaction rules | `docs/design-language/interaction/` | 1. Design Language |
| Colour rules | `docs/design-language/color/` | 1. Design Language |
| Accessibility rules and checklist | `docs/design-language/accessibility/` | 1. Design Language |
| Theming rules | `docs/design-language/theming/` | 1. Design Language |
| Typography rules, and the text style of each component | `docs/design-language/typography/` | 1. Design Language |
| Shape rules | `docs/design-language/shape/` | 1. Design Language |
| Border rules, and the edge of each part | `docs/design-language/border/` | 1. Design Language |
| Elevation rules, and the level of each part | `docs/design-language/elevation/` | 1. Design Language |
| Icon rules | `docs/design-language/iconography/` | 1. Design Language |
| Spacing, sizing, layout and responsive rules | `docs/design-language/spacing/`, `sizing/`, `layout/`, `responsive/` | 1. Design Language |
| Skills: short steps that send Claude to these rules, one for each foundation | `.claude/skills/design-system/` | 1. Design Language |
| Motion tokens | `packages/motion/tokens.css`, `tokens.ts` | 2. Design Tokens |
| Colour palette and semantic tokens | `packages/color/` | 2. Design Tokens |
| Typography scale and text styles | `packages/typography/` | 2. Design Tokens |
| Spacing scale and tokens | `packages/spacing/` | 2. Design Tokens |
| Sizing scale and tokens | `packages/sizing/` | 2. Design Tokens |
| Radius scale and tokens | `packages/shape/` | 2. Design Tokens |
| Border thickness and focus ring | `packages/border/` | 2. Design Tokens |
| Shadows and layers | `packages/elevation/` | 2. Design Tokens |
| Icon sizes, line weights and the starter icons | `packages/icon/` | 2. Design Tokens |
| Columns, page width and reading width | `packages/layout/` | 2. Design Tokens |
| Screen widths, which the other packages build from | `packages/responsive/` | 2. Design Tokens |
| Brand check and build | `packages/color/brand.mjs` | 2. Design Tokens |
| Touch target tokens | `packages/accessibility/` | 2. Design Tokens |
| The seven motions: Pop, Roll, Move, Sequence, Track, Reveal, Loop | `packages/motion/components/` | 3. Components |
| Container, Grid, Stack and Row | `packages/layout/components/` | 3. Components |
| Button, IconButton and LinkButton. Also Icon, which they use. | `packages/components/`, with its guide in `button/button.md` | 3. Components |
| What several components share: label and hint, the colours of a status, the shape of a tag, and the shared motions press, fold, turn, draw, swap, arrive, popup and flow. Use these, and never build them again. | `packages/components/shared/` | 3. Components |
| Skeleton: box, text, avatar and group | `packages/components/skeleton/` | 3. Components |
| Loader and Progress bar | `packages/components/`, each with its guide in its folder | 3. Components |
| ProgressSteps. Approved on 2026-12-25. | `packages/components/progress-steps/`, with the guide `progress-steps.md` | 3. Components |
| Checkbox, CheckboxGroup and RadioGroup | `packages/components/choice/`, with the guides `checkbox.md` and `radio.md` | 3. Components |
| ToggleSwitch | `packages/components/toggle-switch/`, with the guide `toggle-switch.md` | 3. Components |
| Card | `packages/components/card/`, with CardGroup and the guide `card.md` | 3. Components |
| FileUpload | `packages/components/file-upload/`, with the guide `file-upload.md` | 3. Components |
| Table | `packages/components/table/`, with the guide `table.md`. Also VerticalTable. | 3. Components |
| Pagination | `packages/components/pagination/`, with the guide `pagination.md` | 3. Components |
| StatusTag | `packages/components/status-tag/`, with the guide `status-tag.md` | 3. Components |
| SelectableTag | `packages/components/selectable-tag/`, with the guide `selectable-tag.md` | 3. Components |
| TagSelect | `packages/components/tag-select/`, with the guide `tag-select.md` | 3. Components |
| Tabs | `packages/components/tabs/`, with the guide `tabs.md` | 3. Components |
| Accordion | `packages/components/accordion/`, with the guide `accordion.md` | 3. Components |
| Drawer | `packages/components/drawer/`, with the guide `drawer.md` | 3. Components |
| Dialog | `packages/components/dialog/`, with the guide `dialog.md` | 3. Components |
| Tooltip | `packages/components/tooltip/`, with the guide `tooltip.md` | 3. Components |
| Alert, AlertSlot and Toast. Approved on 2026-12-25. | `packages/components/alert/` and `toast/`, with the guides `alert.md` and `toast.md` | 3. Components |
| TextInput, NumberInput, MaskedInput and PasswordInput. Approved on 2026-12-25. | `packages/components/text-input/` | 3. Components |
| TextArea. Approved on 2026-12-25. | `packages/components/text-area/`, with the guide `text-area.md` | 3. Components |
| Select, alone and inside a text field. Approved on 2026-12-25. | `packages/components/select/`, with the guide `select.md` | 3. Components |
| Search in a Select, MultiSelect and Listbox. Approved on 2026-12-25. | `packages/components/select/`, `multi-select/` and `listbox/`, each with its guide in its folder | 3. Components |
| Calendar, for one day or a range. The first part of the Date Picker. Approved on 2026-12-25. | `packages/components/calendar/`, with the guide `calendar.md` | 3. Components |
| DatePicker, for a day or a range, and DateInput, to type a day. Approved on 2026-12-25. | `packages/components/date-picker/`, with the guide `date-picker.md` | 3. Components |
| OtpInput, for a one-time code. Approved on 2026-12-25. | `packages/components/otp-input/`, with the guide `otp-input.md` | 3. Components |
| `useModal` | `packages/motion/interaction/` | 3. Components: shared behaviour, with no look of its own |
| Specs and usage notes | `docs/design-language/motion/specs/` and `usage/` | 3. Components: their documentation |
| Trigger, state and focus tables for each motion | `docs/design-language/interaction/patterns.md` | 3. Components: their documentation |
| Spec of the four layout parts | `docs/design-language/layout/parts.md` | 3. Components: their documentation |
| Specs of the five page layouts | `docs/design-language/layout/page-layouts.md` | 4. Patterns: their documentation. Not built. |
| Move used with `useModal` | Only in the Move example | 4. Patterns: a candidate, not built as a pattern |
| Examples | `packages/motion/examples/` | None: they are for testing, not a product |

- **Interaction has no tokens.** It gives behaviour, not values.
- **"Pattern" has two meanings today.** The interaction skill calls the seven motions "patterns". Here they are components.
- **Approved does not mean fully tested.** The seven motions are not device-tested, and the interaction rules are not tested with a screen reader.
- **Menu is a draft.** It is not built, so it has no place here yet.

**Where the existing work does not meet section 4 yet**

| Gap | Rule | Why it matters |
| --- | --- | --- |
| Springs and WebGL speeds exist only in `tokens.ts` | 2 | A brand that changes only CSS cannot change Move, Track or the dust in Reveal |
| A hand-written file loaded after `tokens.css` can replace the reduced-motion values | 4 | It could bring movement back by accident. Brands made with the brand build cannot. |
| Sequence has a built-in light colour, badge shape and line thickness. Loop falls back to gray. | 1 | They need tokens from Colour, Shape & Radius and Iconography. `radius-round` is ready for the badge, and `icon-stroke-…` for the line. |

These are notes only. Nothing was changed.

## 6. Order of work

Each foundation goes through the same steps: **discuss → approve the rules → write its rules, skill and tokens.** The next one starts when the one before is approved.

| Step | Foundation | Why now |
| --- | --- | --- |
| 1 | Accessibility (**done**) | Its minimums limit every later choice |
| 2 | Theming (**done**) | Decides how brands and themes change tokens, so later tokens are built the right way once |
| 3 | Colour (**done early**) | Needs the contrast minimum and the theme method. Most components need it. Checked again after steps 1 and 2. |
| 4 | Typography (**done**) | Text size and line height lead to spacing and sizes |
| 5 | Spacing (**done**) | Follows the rhythm of the text |
| 6 | Sizing (**done**) | Needs text, spacing and the touch target minimum |
| 7 | Responsive Behaviour (**done early**) | Owns the breakpoints that the grid needs |
| 8 | Grid & Layout (**done early**) | Needs spacing and breakpoints. Steps 7 and 8 were checked again after Sizing. |
| 9 | Shape & Radius (**done**) | Needs sizes, because a radius depends on the size of the part |
| 10 | Borders (**done**) | Needs colour and shape, also for the focus ring |
| 11 | Elevation (**done**) | Needs surface colours and borders, which also separate layers |
| 12 | Iconography (**done**) | Must match the text, sizes and line weights around it |

After step 12, run the test in section 4 with two very different brands.

## 7. Foundations and components

Atap uses the system's own teal as its brand colour.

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
| Your business | Select, TextInput, NumberInput, RadioGroup |
| Location and contact | TextInput, RadioGroup |
| Cover | CheckboxGroup, TextInput, DatePicker |
| Check answers | Card, FactList, IconText |
| Quote | Card, FactList, IconText, StatusTag, Link, Drawer |
| Quote, in the edit drawer | The fields of the page that is edited |
| Payment | Tabs, Card, FactList, MaskedInput, TextInput, Loader |
| Confirmation | Card, FactList, IconText, StatusTag |

The table includes components that a page uses through a pattern. Every page also has ProgressSteps, Alert and Button, and **Demo controls**, made with Button, Card, FactList and Drawer. While the saved answers load, pages show SkeletonBox, SkeletonGroup and SkeletonText.
