---
name: atap-testing
description: How Atap is tested, covering which kind of test to write, which journeys must always have one, how to write a browser test that stays stable, and how to prove that a test can fail. Use when adding or changing a rule, page, message or recovery state, when fixing a bug, when a test fails or is flaky, when changing e2e/, playwright.config.ts or the GitHub checks, or when someone asks about tests or reliability.
---

# Atap testing

A test earns its place when it fails for a problem that a customer or the next developer would care about.

## Which test

Take the first row that fits. It is the fastest one.

| What changed | Test | Where |
| --- | --- | --- |
| Price, dates, what is allowed, storage, words with a rule | Without a browser | Beside the file in src/, `npm test` |
| A whole request, such as a double press or a second tab | Without a browser | `src/state/session.test.ts` |
| A component of the kit | With a pretend page | packages/components |
| Something only a real browser shows: moving between pages, focus, a reload, headers, layout | In Chromium, on a production build | e2e/, `npm run test:browser` |

## Always covered

- 2 employees give £65, 4 give £82, with £65 beside it
- Wrong counts: blank, -1 and 2.5
- Cancel an edit: nothing changes
- A quote, a new price and a payment that fail, then work
- One payment gives one policy, also after two presses or a reload
- Answers are there after the tab was closed
- Card details are never in storage
- The error pages and the 404 page have a way out

## Rules

1. **See it fail first.** Break the code in a copy, never in the project, and check that the test notices. A test that never failed proves nothing.
2. **A bug gets a test with its fix.**
3. **Find things as people do:** by role, label and words, not by class. Then the test also checks the names that screen readers use.
4. **Wait for something that people can see,** not for a number of seconds.
5. **Each browser test starts from an empty browser** and does not need another test.
6. **Do not hide a flaky test** behind a retry or a longer limit. Find the cause.
7. Put steps that two tests share in `e2e/steps.ts`.
8. When the words on a page change on purpose, change the test in the same commit.

## Checks on GitHub

`.github/workflows/checks.yml` runs on every push: the type check, the app tests, the component tests and the browser tests. A push with a failed check is not finished.

`packages/responsive` is not in it. Its test fails, because `tabs.css` uses a max-width query. Add it once that is fixed.

## Not covered

Safari, real phones and screen readers. Say so in a report. Do not write "tested" without saying where.

## Before you finish

- Type check, app tests, component tests and browser tests pass.
- The number of tests in the README is right.
