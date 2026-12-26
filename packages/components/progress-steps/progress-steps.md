# ProgressSteps

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see "Checked".

Shows where people are in a task with a fixed order. "Source" is Stepper 3 of [shadcn/studio](https://shadcnstudio.com/docs/components/stepper?base=base) for the look, and [Stepper progress](https://transitions.dev/detail.html?t=stepper-progress) of Transitions.dev for the movement. We watched its public demo and wrote our own code. "Ours" is our own choice.

```tsx
<ProgressSteps
  aria-label="Buy a policy"
  steps={[
    { name: "Trip", description: "Where and when" },
    { name: "Travellers", description: "Who is going" },
    { name: "Payment" },
  ]}
  current={1}
  onSelect={goTo}
/>
```

## When to use it

| Need | Use |
| --- | --- |
| A task of 3 to 6 steps in a fixed order | ProgressSteps |
| How much of one piece of work is done | [ProgressBar](../progress-bar/progress-bar.md) |
| Views in any order | Tabs |
| Two steps, or one page | Nothing |

## Props

| Prop | What it does |
| --- | --- |
| `aria-label` | Required. What the steps lead to. |
| `steps` | Each has a `name`, and may have a `description`, a `status` with its `statusLabel`, and `disabled` |
| `current` | The step people are at. The first is 0. As many as there are steps: all are done. |
| `onSelect` | Makes the steps before this one buttons. It gives the number of the step. |
| `doneLabel`, `countLabel`, `finishedLabel` | "Done", "Step 2 of 4" and "All steps are done", for other languages |

## States

| State | Circle | Words |
| --- | --- | --- |
| Done | Green, with a tick | Name in the main colour |
| Current | Brand colour, its number, and a ring | The same |
| Upcoming | Pale, with its number | Quiet |
| `danger` | Red, with "!" | `statusLabel` in red, in the place of the description |
| `skipped` | Pale, with a dash | `statusLabel`, such as "Skipped" |
| `disabled` | As it is | Not a button, so people cannot go back to it |

**The name is a title:** `font-heading-small`, 16px bold and 18 on phones, above a description in `font-body`. All names have the same size and weight, so nothing moves when a step changes. Only the colour says which ones are still to come.

## Rules

1. **Going forward is the job of the Continue button (ours).** People can only press steps that they have passed.
2. **A step is done when its answers are saved,** not when people open the next one.
3. **Say it in words too:** the page has the name of the step as its `h1`. Move the focus there when the step changes. ProgressSteps announces nothing by itself.
4. **Short names,** one or two words. Each has another name.
5. **Not on the confirmation page,** as [Page layouts](../../../.claude/skills/layout-design/references/page-layouts.md#question) says.

## Little room

Below 32rem of its own width, or 48rem with five steps or more, the circles stay and only the current step has words, below them: "Step 2 of 4", its name and its description. Screen readers still get all names.

## Motion

Forward, one thing leads to the next. Everything has its place after 360ms, and only the end of the pop is later.

| Starts | Ends | What happens |
| --- | --- | --- |
| 0ms | 460ms | The circle turns green and pops: 6% larger, 2% smaller, then still |
| 120ms | 300ms | The tick draws |
| 120ms | 360ms | The line fills |
| 240ms | 360ms | The next step lights up |

- **Back is one plain move (source):** all at once, 240ms at most, and no pop.
- **The first look is still.** A page that opens at step 3 just shows step 3.
- **Quicker than the source,** which takes about 830ms, because people wait for the next question.
- **Reduced motion:** only fades, all at once.
- **The pop is an exception (the owner, 2026-12-25).** [Motion](../../../.claude/skills/motion-design/references/rules.md#springs) says that only a flick and a pressed control may go too far. Here it marks the moment when a step is done.

## Changed from the sources

- **Circles, not squares,** as [Iconography](../../../.claude/skills/iconography-design/references/rules.md#size-and-line) says.
- **Done is green.** In the source, done and current have one colour.
- **A stronger ring** around the current step: 2px in the brand colour, as [Borders](../../../.claude/skills/border-design/references/rules.md) says.

## Checked

- 8 tests. In one desktop browser: light, dark with the Lime brand, right to left, focus ring, reduced motion, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:progress-steps`.
