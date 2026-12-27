# Atap

Atap is an interactive prototype for buying small business insurance online. It covers the **full journey**: Alex, the owner of Willow Bakery, goes from the first question to an active demo policy.

**[Open the live demo](https://atap-psi.vercel.app)** · [Read the reflection](REFLECTION.md)

No account is needed. Atap is a fictional brand and Willow Bakery is fictional data. There is no backend, no real payment and no real insurance.

<table>
  <tr>
    <td width="76%"><img src="docs/images/corrected-quote.jpg" alt="The Quote page on a large screen after the correction to 4 employees. The price is £82 a month, with Before: £65 a month and the reason below it. The quote document stands on the right."></td>
    <td width="24%"><img src="docs/images/confirmation-mobile.jpg" alt="The confirmation page on a phone. The demo policy DEMO-WB-001 is active, with its start date, monthly payments and end date."></td>
  </tr>
  <tr>
    <td>The corrected quote: £82, with the old price and the reason</td>
    <td>The policy, on a phone</td>
  </tr>
</table>

**Contents:** [Try it](#try-it) · [Recovery states](#recovery-states) · [User flow](#user-flow) · [How it is built](#how-it-is-built) · [Run it](#run-it) · [Checks](#checks)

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

## User flow

| Part | What happens |
| --- | --- |
| 1. Get the quote | Alex answers three pages, checks the answers and gets £65 a month for 2 employees |
| 2. Correct the quote | Alex changes the count to 4 and sees £82 with "Before: £65 a month" and the reason |
| 3. Accept and pay | Alex accepts the new quote, pays with a test card and gets a policy and receipt |

<details>
<summary>See the full flow as a diagram</summary>

<img src="docs/images/atap-user-flow.png" alt="Atap user flow in three columns: Alex, System and Recovery states. It runs from the first question, through a £65 quote and its correction to £82, to payment and confirmation. The tables above describe the same flow.">

The diagram shows Details as a fourth page. The app now asks for them on the first page, "Your business".

</details>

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

There are no other prices. Any other answer about cover, size or claims shows "No demo price".

## How it is built

Atap uses Next.js, React and TypeScript, with no UI library and no state library. Each layer uses only the layers below it.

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

### Design system

The interface uses a custom design system in `packages/`, with 14 foundations and 46 components. [ARCHITECTURE.md](ARCHITECTURE.md) explains its layers and rules, and [lists every foundation and component](ARCHITECTURE.md#7-foundations-and-components).

The rules are also written as skills for AI coding agents in `.claude/skills/`, so an agent follows the same decisions in every step. One of them, `atap-quality-review`, scores every page on nine areas and asks for proof of each score.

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
npx playwright install chromium
npm run test:browser
```

## Checks

`npm test` runs 236 automatic tests. They cover the whole journey without a browser, from the first answer to the policy, and the state and quote rules, validation, storage, the simulated service, the test card, the number and date formats, and the lists of activities and premises. Three of them check that the pages reuse the design system: no raw values, no hand-made buttons, links or fact lists. Three more check the clean code rules, such as which folder may import from which.

`npm run test:browser` runs nine tests in Chromium, each at desktop and phone size, on a production build. Five follow people: the whole journey with a wrong count, a failed payment and a retry, saved answers after the tab was closed, both error pages, and an address that does not exist. The journey test also fails when the browser reports an error or the security rules block a file. Four check quality: no page jumps while it loads, loads more than 200KB of JavaScript or sticks out at 320px wide, every address has the security headers, "Start again" deletes the answers, and the main button stands at the end of the footer.

GitHub runs all of these, and the tests of the components, on every push: see `.github/workflows/checks.yml`.

These checks were done by hand on a production build, in one Chromium browser on a Mac, mostly with a script that pressed the buttons:

- Every step of "Try it", from the first question to the policy
- Every row of "Recovery states"
- A different card number is refused, and card details are not in the browser storage
- The preview image and the page information for shared links

The whole journey was also tried by hand on one real phone. Other phones, other desktop browsers and screen readers have not been tested yet.

## Licences

Inter, JetBrains Mono and Lucide icons keep their own licences, stored beside their files in `packages/`.
