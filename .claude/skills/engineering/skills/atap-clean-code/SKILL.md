---
name: atap-clean-code
description: Clean code rules for Atap, covering when to split, share, name, test and comment code, when to leave it alone, and which hot paths to protect. Use when writing, reviewing, refactoring or simplifying any TypeScript or React code in app/ or src/, when a file or component feels too large, when the same code appears again, or when someone asks for clean code. Not for what the state may do, which belongs to atap-system-design, and not for looks, which belong to the kit skills.
---

# Atap clean code

Clean means: the next person, or the next AI session, finds the right place fast, changes it once, and a test says if it broke.
It does not mean short, clever or split into many files.

## Before you change anything

1. Run `npm run typecheck` and `npm test`. Start from green.
2. Name the problem in one sentence: "To add a cover, I must edit three lists." No sentence, no refactor.
3. If the code that you move has no test, write the test with the move.
4. Keep behaviour and words the same. A bug that you find is its own change, and you report it.

## Where code goes

A file imports only from its own layer or from one below. `src/clean-code.test.ts` checks it. Types are free to cross.

| Layer | Folder | Holds |
| --- | --- | --- |
| Pages | app/ | One page: its layout, and hooks that only it uses |
| Patterns | src/patterns/ | Parts that more than one page shows |
| State | src/state/ | What is allowed, and what follows from the state |
| Service | src/service/ | The pretend server |
| Data and helpers | src/data/, src/lib/ | Facts, words, checks and pure functions |

- **A rule goes in `rules.ts`, not in a component.** Test: does the line decide something about price, payment or answers? Then it is a rule, and it gets a test.
- **Work without React stays without React.** `session.ts` runs the requests. `provider.tsx` only connects it to React.
- **packages/ is the kit.** Do not refactor it for a page.

## When to split

Split when one of these is true. The number of lines alone is not a reason.

- The file has two reasons to change, such as card rules and page layout.
- You want to test a part and cannot reach it.
- A hook of more than about 15 lines hides what the component shows.

Do not split when the new part needs nearly everything from the old one, or when its best name is "helper", "utils" or "part 2".

## When to share

- **A fact has one place, from the first copy.** Prices, limits, words, ids and the shape of saved data. Two copies become two truths.
- **Code waits for the third copy.** Two parts that look the same can still change for different reasons.
- Do not build a value and filter it out again at each use. Do not make it.

## Names, types and comments

- Name what it means, not how it works: `isPriceCurrent`, not `checkQuote`.
- Make a wrong state impossible with a union, such as `status: "working" | "failed"`. Do not add a second boolean.
- Use `Record<CoverId, …>` for a list that must be complete. Then the type check finds the missing one.
- No `any`, and no `as` to silence an error.
- Export only what another file uses. The props type of an exported component is fine.
- A comment says why: a browser quirk, a screen reader, a rule. Delete a comment that repeats the code.
- No commented-out code. Git remembers it.
- Imports: packages, then @kit, @layout, @/, and ./ last.

## Do not over-engineer

Stop when you are about to add one of these without a second real use today:

- a class, factory, event bus, or an interface with one implementation
- an option that nobody passes
- a generic component that knows every case through flags
- a state, form or validation library
- `useMemo`, `useCallback` or `memo` without a measurement

After the change, compare. If a reader now opens more files to follow one press, undo it.

## Hot paths

Here speed is first. Measure before and after, and keep the result in your report.

| Path | Runs | Rule |
| --- | --- | --- |
| Typing: `edit-draft`, `save`, the value in `provider.tsx` | Each key | No loops over the activity list, no new storage reads |
| `AmountInput` | Each key | It sets the caret before React does. Do not move that code. |
| Engines in packages/motion | Each frame | Plain loops and changed objects are right there. Leave them. |

Everywhere else, choose the version that reads best.

## Before you finish

- Type check, both test suites and `npm run build` pass.
- The journey still works in a browser: quote, change to 4 employees, a failed payment, retry, policy.
- `git diff --stat` is smaller than you feared. Each file in it answers your sentence from the start.
- Say what you left alone, and why.
