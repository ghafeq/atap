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
| `layout` | `row`, the default. Or `side`: under each other from 64rem wide, in a narrow column beside the page. Below that, a row. |
| `onSelect` | Makes the steps before this one buttons. It gives the number of the step. |
| `finishedDescription` | Under `finishedLabel` when a journey beside the page is over, such as "6 of 6 steps" |
| `doneLabel`, `countLabel`, `finishedLabel` | "Done", "Step 2 of 4" and "All steps are done", for other languages |

## States

| State | Circle | Words |
| --- | --- | --- |
| Done | A soft fill in the brand colour, with a tick in the brand colour | Quiet |
| Current | Brand colour, its number, and a ring | Name in the main colour |
| Upcoming | An empty circle with a thin edge and its number | Quiet |
| `danger` | Red, with "!" | `statusLabel` in red, in the place of the description |
| `skipped` | Pale, with a dash | `statusLabel`, such as "Skipped" |
| `disabled` | As it is | Not a button, so people cannot go back to it |

**The name is a label:** `font-body` + medium, above a description in `font-body-small` (the owner, 2026-12-26). All names have the same size and weight, so nothing moves when a step changes. Only the current one has the main colour, so it stands out. The circles say which ones are done (the owner asked for this redesign on 2026-12-26).

## Rules

1. **Going forward is the job of the Continue button (ours).** People can only press steps that they have passed.
2. **A step is done when its answers are saved,** not when people open the next one.
3. **Say it in words too:** the page has the name of the step as its `h1`. Move the focus there when the step changes. ProgressSteps announces nothing by itself.
4. **Short names,** one or two words. Each has another name.
5. **On the confirmation page only beside it,** with every step done. In a row above the page they would push the good news down. See [Page layouts](../../../docs/design-language/layout/page-layouts.md#journey).

## Little room

Below 32rem of its own width, or 48rem with five steps or more, the circles stay and only the current step has words, below them: "Step 2 of 4", its name and its description. Screen readers still get all names.

## Beside the page

`layout="side"` is for a journey with its steps in a column of their own. The owner chose it on 2026-12-26.

- The circle stands before its words, on their middle, and the line runs down to the next circle. All steps are equally high, so the circles stand equally far apart.
- **The lines touch the circles, in every layout (the owner, 2026-12-26).** At the current step they end on its ring.
- It follows the width of the screen, not its own width, because the page decides when there is a column. All names stay in view.
- Below 64rem it is the same row as always, also with its rules for little room.
- The movement is the same. The line fills from the top.
- **When all is done, the steps fold into one line (the owner, 2026-12-27):** a solid circle with a tick, `finishedLabel` and `finishedDescription`. People need the steps no more, and a long finished list takes attention from the page. The last tick draws, the words go, the circles meet at the first step, so the line stands where the list began (2026-12-27), and the solid one takes their place: 980ms in all. A page that opens finished just shows the line. With reduced motion it only fades.
- Screen readers still get the whole list, and no step is a button any more. With a `danger` step, the list stays.

## Motion

Forward, one thing leads to the next. Everything has its place after 360ms, and only the end of the pop is later.

| Starts | Ends | What happens |
| --- | --- | --- |
| 0ms | 460ms | The circle gets its soft fill and pops: 6% larger, 2% smaller, then still |
| 120ms | 300ms | The tick draws |
| 120ms | 360ms | The line fills |
| 240ms | 360ms | The next step lights up |

- **Back is one plain move (source):** all at once, 240ms at most, and no pop.
- **The first look is still.** A page that opens at step 3 just shows step 3.
- **Quicker than the source,** which takes about 830ms, because people wait for the next question.
- **Reduced motion:** only fades, all at once.
- **The pop is an exception (the owner, 2026-12-25).** [Motion](../../../docs/design-language/motion/rules.md#springs) says that only a flick and a pressed control may go too far. Here it marks the moment when a step is done.

## Changed from the sources

- **Circles, not squares,** as [Iconography](../../../docs/design-language/iconography/rules.md#size-and-line) says.
- **Done and current have one colour, the brand (the owner, 2026-12-26).** Done is soft and current is solid. The line between them is in the same colour. Green beside teal looked like two systems.
- **A stronger ring** around the current step: 2px in the brand colour, as [Borders](../../../docs/design-language/border/rules.md) says.

## Checked

- 10 tests. In one desktop browser: light, dark with the Lime brand, right to left, focus ring, reduced motion, 320px, and text at 200%.
- **Not checked:** a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:progress-steps`.
