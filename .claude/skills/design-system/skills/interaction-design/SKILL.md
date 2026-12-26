---
name: interaction-design
description: Interaction rules for this design system. Use when deciding what starts a change, which states exist, how cancel, Escape, errors or loading work, where the focus goes, how keyboard, touch and gestures work, what a screen reader announces, or when long motion needs a pause. Also use when connecting Pop, Roll, Move, Sequence, Track, Reveal or Loop to real state. Not for timing, easing or how a change looks, which belong to motion.
---

# Interaction design

Status: approved. Rules marked "ours" are still to be tested, above all with a screen reader.

Interaction decides what happens. Motion shows how the change looks.
Interaction sets state. It never waits for motion, and never asks if motion has finished.

For timing, easing and movement, use the [motion-design](../motion-design/SKILL.md) skill. This skill does not repeat its values.

## Before you connect a component

1. Read [rules.md](../../../../../docs/design-language/interaction/rules.md). It covers triggers, states, cancel and Escape, errors, loading, focus, keyboard, touch, announcements and pausing, with a reason for each rule.
2. Find the component in [patterns.md](../../../../../docs/design-language/interaction/patterns.md). It has one table for each of the seven patterns.
3. Read the component's usage notes in `docs/design-language/motion/usage/`. They have its props and a correct example.

[duties.md](../../../../../docs/design-language/interaction/duties.md) lists every duty that the motion documents give to interaction, and where this skill covers it. When a motion document gives interaction a new duty, add it there.

For a dialog, use [Dialog](../../../../../packages/components/dialog/dialog.md) from `packages/components`. For a full screen that opens with Move, use the hook `packages/motion/interaction/use-modal.ts`. It handles focus, the page behind, scroll and Escape.

## Decisions to revisit

The user approved the "For now" answers. Follow them. Only the user changes them.

| # | Question | For now | Why it may change |
| --- | --- | --- | --- |
| 1 | How long may work take before we show that it is loading? | No fixed time. Say it in words at once. | No source we read gives a number |
| 2 | Where does the focus go when Move opens a long text: the Close button, or the title? | Close | [Dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) suggests a static element at the top for long or structured content |
| 3 | In Track, do arrow keys stop at the ends, or go around? | They stop | [Radio pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) goes around. A row has a visible first and last item, so going around may confuse. |
| 4 | Does the browser's Back button close a full screen opened by Move? | No | People on phones may expect it. It needs a decision about routing. |
| 5 | Do we announce that something was cancelled? | Yes, if work was running. No, if a view only closed. | Ours. Not tested with a screen reader. |
| 6 | May a message outside a dialog be announced while the dialog is open? | No. Show it inside the dialog. | The page behind is `inert`, so its live regions may stay silent |
| 7 | Can one dialog open another? | No | `useModal` handles one at a time. Escape would close both. |
| 8 | Does `useModal` stay in the motion package? | Yes, in its own folder | An own package is cleaner, but it is one small file today |
| 9 | Must Roll and Sequence also turn back when `none` arrives midway? | Yes. Built on 2026-12-26. | The user asked for it. In Roll, a new value with `none` stays instant, because of the keyboard rule. |
| 10 | How is a full screen closed by dragging? | It is not | Motion has no spec for it. It would also need a button that does the same. |
