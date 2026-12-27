---
name: atap-user-flow
description: The journey of Alex through Atap, from the first question to purchase confirmation. Use when building or changing any Atap page, route, button, message, error or recovery state, or when deciding what happens next. Not for how state is stored, which belongs to atap-system-design, and not for looks, which belong to the kit skills.
---

# Atap user flow

Reference: the swim-lane at https://claude.ai/artifact/6Y6yGAqyuJxe3WY3Hmm1JW
This file holds the full flow in words, so you do not need to open the link. If the two differ, stop and ask.

Alex Morgan owns Willow Bakery and buys insurance for the business as a visitor. There is no sign-in, email link, approval page, file upload or list of other quotes.

## Part 1. Get the quote

| Alex | System | If something goes wrong |
| --- | --- | --- |
| Opens /. Sees the logo form for about 2 seconds. Any press ends it. | Saved draft in this browser? No: start here. | Yes: Leave and resume. Restore the answers and open the next unfinished step. |
| Answers one page at a time: activity, business, cover, details with 2 employees | Complete and valid? Yes: save, then open the next page. | No: Validation. Show the error by the field and keep all entries. |
| Checks answers. Edits a section, or presses Get my quote. | Prepares the quote, shows progress, ignores repeat clicks. | Generation failure. Show no price, keep the answers, offer retry. |
| Sees £65 a month | Saves the answers and the quote | |

## Part 2. Correct the quote

| Alex | System | If something goes wrong |
| --- | --- | --- |
| Reviews price, cover, excess, exclusion and answers | Answers correct? Yes: go to Part 3, also at £65. No: open the edit drawer. | |
| Changes employees from 2 to 4 | Save or cancel? | Cancel: Cancelled edit. Change nothing. Keep 2 employees and £65. |
| Saves | Whole number above 0? | No: Invalid count. Show an error for blank, -1 or 2.5 and keep the input. |
| | Price supplied for this count? | No: No demo price. Keep the count and offer edit. |
| | Marks £65 out of date and recalculates | Recalculation failure. Keep 4, block checkout, offer retry. |
| Sees £82 with "Before: £65 a month" below it, £17 more, with the same cover | | |

## Part 3. Accept and pay

| Alex | System | If something goes wrong |
| --- | --- | --- |
| On /quote, reviews cover, dates, 12 payments of £82 and the £984 total | Accepts this quote? No: back to the edit drawer in Part 2. | |
| Presses "Accept £82 a month" on /quote | Price current? Yes: stores the acceptance for this quote only, then opens /payment. A later edit clears it. | No: there is no button. "You can continue when you have a new price." |
| Chooses Card, PayPal or Apple Pay. With Card, enters the test card. Sees £82 due today and 11 payments left. | Card details valid? | No: Validation. Show the error by the field and keep all entries. |
| Presses Pay | Processes one payment, shows progress, ignores repeat clicks | Payment failure. Keep the acceptance and the card, offer retry. |
| Sees the policy, receipt, dates, 4 employees and £82 a month. Saves or prints a copy. | Closes the journey | |

## Pages

| Page | Address | Part |
| --- | --- | --- |
| Your business | / | 1 |
| Location and contact | /business | 1 |
| Cover | /cover | 1 |
| Check answers | /check | 1 |
| Quote | /quote | 2 and 3 |
| Payment | /payment | 3 |
| Confirmation | /confirmation | 3 |

## Rules

1. Alex types each answer once.
2. Back keeps every answer.
3. Before the first quote, Edit opens the question page and returns to /check. After it, Edit opens the drawer on /quote. "Edit employees" in the price card shows only that field, unless other details have changes that are not saved.
4. Any saved edit ends the acceptance.
5. Price, cover, excess, exclusion and dates read the same on every page. /cover already names the exclusion, so nobody first meets it on the quote (2026-12-27).
6. Loading and errors stay on the page where they start.
7. After purchase, every address opens /confirmation until Alex starts again.
8. Do not warn about 2 employees. It is a valid count.
9. The staff claims note only informs. It never changes the price, blocks payment or sells cover. It stands on /quote and again on /confirmation, where it says "This policy" (2026-12-27).
10. No demo price is our addition. All other recovery states come from the assignment.
11. On /quote, Alex sees when he has changes that are not saved. He can continue editing or discard them. A draft that says the same as the saved answers is not a change. This never blocks Accept.
12. Back and the main button of a page stand in the navigation footer of its panel. /quote has no Back. Its main button accepts the quote, and there is no separate Accept page. Back on /payment goes to /quote, and /confirmation has no footer.
13. Five steps show the whole journey: Your business, Location and contact, Cover, Quote and Payment. Your business asks for the activity and the details, because both describe the business: the year, the employees, the turnover and earlier claims (the owner, 2026-12-27). The start of the cover stands on Cover, because it is about the policy. On /check and /quote they are still two groups, "Activity" and "Size and claims", each with its own Edit. /check belongs to Quote. Alex can press a step he has passed. Once he has a quote, the question steps on /check, /quote and /payment only show that they are done, because answers then change in the drawer.
14. On a large screen, the quote stands as a document beside /quote and /payment, and the receipt beside /confirmation. On smaller screens the page itself says the same. There, the price card also names what is not covered, because Accept is always in sight, and each group of answers is one line until Alex presses "Show all answers".

## Copy that must stay exact

- "£17 more than before, for 4 employees instead of 2. Same cover."
- "This quote does not cover claims from your staff. That needs employers' liability insurance, which most UK employers must have by law."
- "Not covered: Stock spoilage, such as food that goes bad"
- "Enter the test card number 4242 4242 4242 4242", as the error of the card number. The field has no hint: the test card is also in its example and in Demo controls (the owner, 2026-12-27).
- "Policy for a business with 4 employees." Never "covered for 4 employees": claims from staff are not covered.
- "Keep your policy reference DEMO-WB-001. You need it to make a claim."

## Before you finish a page

- Every decision and recovery state for this page works.
- The next action is easy to find.
- Each state is clear in words, not by colour alone.
