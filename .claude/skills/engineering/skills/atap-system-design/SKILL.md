---
name: atap-system-design
description: Front-end system design for Atap, covering layers, folders, state, quote rules, simulated service, storage, route access and dummy data. Use when writing or changing the reducer, provider, service, storage, routes, types, tests or any page that reads a price, saves an answer, accepts a quote or pays. Not for the order of screens, which belongs to atap-user-flow, and not for looks, which belong to the kit skills.
---

# Atap front-end system design

Reference: the "Front-end system design" tab at https://claude.ai/artifact/UgNeZHd43DNjn3LPXKFRVx
The link is private to the owner. This file holds the full design, with the fixes from the engineering review. Where they differ, this file is right.

Next.js App Router, React and TypeScript. There is no backend.

## Layers

A layer uses only the layers below it.

| Layer | Folder | Rule |
| --- | --- | --- |
| Pages | app/ | Show state and send actions. Never work out a price. |
| Patterns | src/patterns/ | Combine kit components. Used on more than one page. |
| Kit | packages/ | Never edit. Read the component guide first. |
| State | src/state/ | One reducer. The only place that decides what is allowed. |
| Service and data | src/service/, src/data/ | The only place with prices, delays and forced failures. |

## State

| Part | Holds |
| --- | --- |
| status | loading or ready |
| answers | Valid saved answers. Empty at the start. |
| draft | The open page as typed, valid or not |
| completedPages | Pages that passed validation |
| answersVersion | Goes up by one with each saved change |
| quote | Id, monthly price, and the rated answers it was priced on |
| previousQuote | The quote before the current one |
| acceptance | Quote id and answersVersion |
| request | Kind, attemptId, answersVersion, and working, failed or no-demo-price |
| purchase | Reference, receipt, dates, employees and monthly price |

Rated answers: covers, equipmentCover, tradingSince, annualTurnover, employees, previousClaims, coverStart. The order of covers does not matter.

## Files in src/state/

- `reducer.ts` decides what is allowed. `rules.ts` works out what follows from the state.
- `session.ts` runs a press from start to end: it saves, asks the service and ignores a second press. It has no React, so tests can run the whole journey.
- `provider.tsx` only connects the session to React.
- The shape of saved data that the state and the service share is in `src/data/checks.ts`.

## Worked out, never stored

- Price is current: the quote's rated answers equal the saved ones.
- Price status: current, or what the request for a new price says. An old price without a request counts as failed.
- Payment is open: the price is current, the acceptance matches the quote id and answersVersion, and there is no purchase.
- Total: monthly price times 12.

## What each action does

| Action | Effect |
| --- | --- |
| Type in a field | Updates the draft only |
| Save with a change | Updates answers, raises answersVersion, clears acceptance and any old request |
| Save without a change | Nothing |
| Cancel an edit | Drops the edit. Nothing else changes. |
| Ask for a quote | Starts one attempt. Ignored while another is working. |
| Quote arrives | Moves quote to previousQuote and stores the new one |
| Quote fails | Keeps the answers and marks the request failed |
| Accept | Sent by the main button on /quote. Stores the acceptance, only when the price is current |
| Pay | Starts one attempt, only when payment is open |
| Payment succeeds | Stores the purchase once |
| Payment fails | Keeps the acceptance |
| Start again | Clears everything, also the service records |
| Another tab saves | Replaces the whole state, also after a purchase. Ignored while loading. |

Ignore a reply if its attemptId or answersVersion is no longer current.

## Simulated service

- getQuote(answers, attemptId) returns a quote, failed or no-demo-price.
- pay(quoteId, attemptId) returns a purchase or failed. It never receives card details.
- Each press makes a new attemptId. The same attemptId returns the same result.
- One quote id creates one policy at most.
- Records stay in localStorage, so a reload finds the first result.
- The delay is about 1.2 seconds. A forced failure works once.

## Storage

- The server cannot read localStorage. Read it after the page loads, and show Skeletons while status is loading. The first time in a tab, the splash screen in app/splash.tsx lies over them.
- Save with a format version. Unreadable or old data gives a fresh start and a short message.
- Open tabs share one state through the "storage" event. A tab never saves what it took over, or the tabs would keep answering each other.
- Never store card number, expiry, security code or name on card.
- `src/lib/card.ts` reads the brand from the first digits: Visa, Mastercard or American Express. It only changes the logo, the form of the number and the length of the code. Still only the test card can pay.
- PayPal and Apple Pay are only words and a logo. They ask for nothing, call `pay` directly, and never copy a sign-in of these companies.
- After a reload with a request working, continue with the same attemptId.

## Route access

| Page | Opens when |
| --- | --- |
| / | Always, before purchase |
| /business, /cover | The pages before it are complete |
| /check | All four groups of answers are complete: activity, details, business and cover. The first two share /, and /details leads there. |
| /quote | A quote exists |
| /payment | Payment is open |
| /confirmation | A purchase exists |

If a page is closed, go to the next unfinished step. With a quote and changes that are not saved, that step is /quote. A draft that says the same as the saved answers does not count. Move from / to that step only when the site first opens, so Back to / still works.

## Dummy data

Money is in pence. Dates are text. Today is always 2026-12-07.

| Item | Value |
| --- | --- |
| Activity | Retail bakery selling bread, cakes and pastries |
| Business name | Willow Bakery |
| Premises | One leased shop with equipment kept on site |
| Address | 24 Willow Lane, Bristol, BS1 4QA |
| Contact | Alex Morgan, alex@willowbakery.example |
| Covers | public-liability, business-equipment |
| Equipment cover | 1500000 |
| Trading since | 2023 |
| Annual turnover | 18000000 |
| Employees | 2, corrected to 4 |
| Previous claims | none |
| Cover start | 2026-12-07 |
| Monthly price | 6500 for 2 employees, 8200 for 4 |
| Public liability limit | 100000000 |
| Equipment excess | 25000 per equipment claim |
| Exclusion | Stock spoilage |
| Policy | DEMO-WB-001, 2026-12-07 to 2027-12-06 |
| Payments | 12, first one due at checkout, no extra fees |
| Test card | 4242 4242 4242 4242, 12/30, 123 |

The two prices apply only when the other rated answers equal this table. Never invent a price. These answers fill the form only from Demo controls.

## Kit components for each page

| Page | Components |
| --- | --- |
| Your business | Select with search, TextInput, NumberInput, RadioGroup, Button, ProgressSteps |
| Location and contact | TextInput, RadioGroup |
| Cover | CheckboxGroup, TextInput with a £ prefix, DatePicker |
| Check answers | AnswerSummary, Button, Alert |
| Quote | Card, StatusTag, Drawer, NumberInput, Alert, Button |
| Payment | Tabs, MaskedInput, TextInput, Alert, Card, Button |
| Confirmation | Card, StatusTag, Alert, Button |

- The activity must be one from src/data/activities.ts. Free text is not valid. The list is dummy data, not the official SIC codes.
- The premises must be one from src/data/premises.ts. Free text is not valid.
- NumberInput rounds 2.5 to 3 by default. Set decimals={2} for employees, and locale="en-GB".
- DatePicker needs today="2026-12-07".
- Keep AlertSlot on the page before an Alert appears, so screen readers hear it.
- Button uses loading and loadingLabel while a request works.

## Do not

- Copy a price or answer into page state.
- Use a timer in a page to fake loading. Delays belong to the service. The splash screen is the one exception: it stays for 1.9 seconds while the logo forms, and any press ends it.
- Add a state library, a UI library or a backend.

## Before you finish

- Rules have tests that run without a browser.
- Type check, tests and build pass.
- There are no hydration errors.
