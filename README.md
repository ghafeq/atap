# Atap

Atap is an interactive prototype for buying small business insurance online.

Alex runs Willow Bakery and gets a quote for £65 a month. Then Alex notices a mistake: the bakery has 4 employees, not 2. The corrected price is £82. Atap is about that moment. It shows what changed, why, and that the cover is still the same, and then takes Alex through payment to an active demo policy.

**[Open the live demo](https://atap-psi.vercel.app)** · [Read the reflection](REFLECTION.md)

No account is needed. Atap and Willow Bakery are fictional. There is no backend, no real payment and no real insurance.

<table>
  <tr>
    <td width="76%"><img src="docs/images/reflection/old-price.gif" alt="Recording: Alex opens Edit employees, types 4 and saves. The price changes from £65 to £82 a month, with the old price and the reason below it. The quote document on the right changes too."></td>
    <td width="24%"><img src="docs/images/confirmation-mobile.jpg" alt="The confirmation page on a phone. The demo policy DEMO-WB-001 is active, with its start date, monthly payments and end date."></td>
  </tr>
  <tr>
    <td>The correction: £65 becomes £82, with the reason</td>
    <td>The policy, on a phone</td>
  </tr>
</table>

**Contents:** [Try it](#try-it) · [Tech stack](#tech-stack) · [User flow](#user-flow) · [Recovery states](#recovery-states) · [How it is built](#how-it-is-built) · [Run it](#run-it) · [Tests](#tests)

## Try it

Open the [live demo](https://atap-psi.vercel.app) and press **Demo controls**. It is on every page.

1. Beside "Sample answers", press **Fill in**. Then press **Continue** on each of the three pages.
2. Press **Get my quote**. The price is £65 a month for 2 employees.
3. Press **Edit employees**, type 4 and save. The price changes to £82, with "Before: £65 a month" and the reason.
4. Press **Accept £82 a month**.
5. Type the test card below, then press **Pay £82**.

| Test card | Type this |
| --- | --- |
| Card number | 4242 4242 4242 4242 |
| Expiry date | 12/30 |
| Security code | 123 |
| Name on card | Any name |

No other card number is accepted. PayPal and Apple Pay are simulated: they pay without a sign-in.

**To reset:** press **Demo controls**, then **Start again**. It deletes everything that the demo saved in your browser.

## Tech stack

| Part | Tools |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript 7 |
| Styling | Plain CSS with our own design tokens, no UI library |
| State | One React reducer, saved in the browser, no state library |
| Tests | Vitest, and Playwright for the browser |
| Checks and hosting | GitHub Actions and Vercel |
| Pictures | Blender, drawn by a script in `art/` |

It was built with Claude Code. The design decisions were made by a person, and Claude wrote most of the code. The [reflection](REFLECTION.md#how-i-worked) says how.

## User flow

```mermaid
flowchart LR
  subgraph one["1. Get the quote"]
    direction TB
    q1["Your business"] --> q2["Location and contact"] --> q3["Cover"] --> check["Check answers"] --> first["Quote: £65 for 2 employees"]
  end
  subgraph two["2. Correct the quote"]
    direction TB
    edit["Edit employees: 2 to 4"] --> second["Quote: £82, with Before: £65 a month"]
  end
  subgraph three["3. Accept and pay"]
    direction TB
    accept["Accept £82 a month"] --> pay["Pay with the test card"] --> policy["Policy DEMO-WB-001"]
  end
  one --> two --> three
```

Alex can also accept £65 without a correction. An edit after accepting means that Alex accepts again.

## Recovery states

| State | How to see it | What Alex keeps |
| --- | --- | --- |
| Validation | Press **Continue** on an empty question page | Every entry, with an error by the wrong field |
| Leave and resume | Fill in a page, close the tab and open the link again in the same browser | Answers and progress |
| Generation failure | Demo controls, **Fail the next quote**, then **Get my quote** | All answers, with a retry and no price |
| Invalid count | On the Quote page, edit employees and save a blank field, -1 or 2.5 | The typed value, with an error |
| Cancelled edit | Edit employees, type 4, then press **Cancel** | The saved count and price |
| No demo price | Edit employees and save 3 | The new count, with the old price marked out of date |
| Recalculation failure | With 2 employees: Demo controls, **Fail the next quote**, then save 4 | The new count, with checkout blocked until a retry works |
| Payment failure | Demo controls, **Fail the next payment**, then pay | The accepted quote and card details, with a retry |

Each forced failure happens once. **Try again** then works.

<details>
<summary>See all the dummy data: business, prices, cover and dates</summary>

| Item | Value |
| --- | --- |
| Business | Willow Bakery, a retail bakery in Bristol |
| Monthly price | £65 for 2 employees, £82 for 4 |
| Yearly total | £984 for the £82 quote, in 12 payments |
| Cover | Public liability up to £1,000,000 and £15,000 of business equipment |
| Excess | £250 for each equipment claim |
| Not covered | Stock spoilage |
| Policy | DEMO-WB-001, 7 December 2026 to 6 December 2027 |

There are no other prices. Any other answer about cover, size or claims shows "No demo price".

</details>

## How it is built

Each layer uses only the layers below it, and a test checks that.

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

### Folders

| Folder | What is in it |
| --- | --- |
| `app/` | The pages, one folder for each step |
| `src/` | State, quote rules, simulated service, dummy data and shared page parts |
| `packages/` | The design system: tokens and components |
| `docs/` | The rules of the design system, and the images on this page |
| `e2e/` | Browser tests |
| `art/` | The script that draws the 3D pictures |
| `.claude/skills/` | The same rules as short instructions for Claude Code |

### Design system

Atap has its own design system, with 14 foundations and 46 components. It has a light and a dark theme. [ARCHITECTURE.md](ARCHITECTURE.md) explains its layers and rules, and [lists every foundation and component](ARCHITECTURE.md#7-foundations-and-components).

## Run it

Use Node.js 22 or later.

```
npm install
npm run dev
```

Open http://localhost:3000.

## Tests

| What | How many | Command |
| --- | --- | --- |
| Types | | `npm run typecheck` |
| Quote rules, state, storage, validation and the whole journey without a browser | 236 | `npm test` |
| Design system components | 268 | `npm test --prefix packages/components` |
| The journey, error pages, page size and security headers in Chromium, at desktop and phone size | 10, each run twice | `npm run test:browser` |

The components and the browser tests each need one install first:

```
npm ci --prefix packages/components
npx playwright install chromium
```

GitHub runs all of them on every push: see [checks.yml](.github/workflows/checks.yml).

The whole journey was also tried by hand on one real phone. Other phones, other desktop browsers and screen readers have not been tested yet.

## Licences

Inter, JetBrains Mono and Lucide icons keep their own licences, stored beside their files in `packages/`.
