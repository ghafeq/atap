---
name: atap-quality-review
description: Scores every Atap page on nine areas, with evidence for each score, and lists what to fix. The areas are UX, performance, accessibility, security, code quality, testing, design system, architecture and product judgment. Use before a commit, push or release, after a large change, or when someone asks to rate, score, audit, review or cross-check the pages. It finds and ranks problems. How to fix them belongs to the skill of each area.
---

# Atap quality review

A score is a claim, so it needs proof. This skill holds the scale and the checks. The rules themselves stay in the other skills.

## Nine areas

| Area | Rules are in | Proof to collect |
| --- | --- | --- |
| 1. Interaction and UX | atap-user-flow, interaction-design, motion-design | Walk each page and its recovery states. Page length on a phone, in screens. |
| 2. Performance and networking | atap-performance | JavaScript, page jumps, first paint on a slow phone |
| 3. Accessibility and inclusivity | accessibility-design and its checklist | Automatic scan in light and dark, also of errors and dialogs. Tab through each page. 320px wide, text at 200%. |
| 4. Security and privacy | atap-security | Headers, storage after a payment, requests to other sites, `npm audit` |
| 5. Code quality | atap-clean-code | Type check, `src/clean-code.test.ts`, known bugs |
| 6. Testing and reliability | atap-testing | All suites, and what they do not cover |
| 7. Design system | The design-system skills | `src/patterns/styles.test.ts` and the tests in each folder of packages/ |
| 8. Architecture | atap-system-design | Layers, one place for each rule, new dependencies |
| 9. Product judgment | atap-user-flow | Price, cover, exclusion and dates agree on every page. The README is true. |

Areas 4 to 8 are the same for every page, so score them once. Score 1, 2, 3 and 9 for each page.

## Scale

| Score | Means |
| --- | --- |
| 10 | As 9, and people outside the team confirmed it, such as real customers or an audit |
| 9 | No known gap, and a test or a check on real devices would notice if it got worse |
| 8 | Every rule that must hold does hold, with proof. What is left is small or not yet checked, and you name it. |
| 7 | It works, but there is a gap that a customer or the next developer would notice |
| 6 | Something that must be there is missing |
| 5 or less | The journey, the price or personal details can go wrong |

- **No proof, no score above 7.** Write "not checked" and say what would settle it.
- **The same proof gives the same score.** If two pages differ, name the measurement that differs.
- **A change alone does not raise a score.** Measure again first.
- Take the lower score when you hesitate. You may have written the code yourself, so say that too.
- Never take over an old score. Old numbers are only for comparison.

## Steps

1. Run the type check, both test suites and `npm run test:browser`. Run the ones that do not depend on each other at the same time.
2. Measure on a production build. `next dev` is slower and has looser security rules.
3. Look at every page yourself, on a phone and on a desktop. A scan does not see a page that is too long or unclear.
4. Make sure that a check can fail. Plant one fault and see that it is found.
5. Look at each finding before you report it. A script can miss a focus ring that is drawn on another element.
6. Score, then compare with the last review and explain each change.

## Report

- One table with the nine areas, one table with the pages.
- Each score has one line of proof: a number, a test or a file.
- Findings in order of harm to the customer: what happens, where, and how to fix it.
- What was not checked, such as real phones, Safari and screen readers.
- Report first. Fix only what the owner agrees to.
