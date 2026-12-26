---
name: motion-design
description: Motion rules for this design system. Use when adding, changing, reviewing or removing any animation, transition, easing, duration, spring, gesture follow-through or WebGL effect in the UI, when deciding whether something should move at all, or when handling reduced motion. Not for deciding triggers, states, cancel or errors, which belong to interaction.
---

# Motion design

Interaction decides what happens. Motion shows how the change looks.
Motion reads state. Motion never sets state.

For triggers, states, cancel, errors, focus, keyboard and announcements, use the [interaction-design](../interaction-design/SKILL.md) skill.

## Before you add motion

Read [principles.md](../../../../../docs/design-language/motion/principles.md). It covers purpose, continuity, speed, restraint and personality, with a reason and a source for each.

Then read [rules.md](../../../../../docs/design-language/motion/rules.md). It has a table for choosing duration and easing, plus rules for springs, distance, scale, blur, stagger, loading, reduced motion and no motion.

Before you write any CSS, look in "Which motion to use" in the rules. Most movements exist already, in `packages/components/shared/`. Never build one again under another name: a test fails when you do.

If the motion has a spec in `docs/design-language/motion/specs/`, follow it. Ready so far: [Pop](../../../../../docs/design-language/motion/specs/pop.md), for a small group of items arriving, [Roll](../../../../../docs/design-language/motion/specs/roll.md), for a value replaced in place, [Move](../../../../../docs/design-language/motion/specs/move.md), for a card that opens into a full screen, [Sequence](../../../../../docs/design-language/motion/specs/sequence.md), for a finished task that shows its result in order, [Track](../../../../../docs/design-language/motion/specs/track.md), for a row that follows the finger and stops on one item, [Reveal](../../../../../docs/design-language/motion/specs/reveal.md), for one full scene that gives way to another, and [Loop](../../../../../docs/design-language/motion/specs/loop.md), for work that is still going on.

A pressed control bounces: follow [Press](../../../../../docs/design-language/motion/specs/press.md), and use the classes `press`, or `press-row` with `press-part`, from `packages/components/shared/press.css`.

One spec is a draft. Do not build it until the user approves: [Menu](../../../../../docs/design-language/motion/specs/menu.md). Dialog, Drawer, Tooltip, Alert and Toast are built, and their motion is in their guides in `packages/components`.

Before you use a finished component, read its usage notes in `docs/design-language/motion/usage/`. Ready so far: [Pop](../../../../../docs/design-language/motion/usage/pop.md), [Roll](../../../../../docs/design-language/motion/usage/roll.md), [Move](../../../../../docs/design-language/motion/usage/move.md), [Sequence](../../../../../docs/design-language/motion/usage/sequence.md), [Track](../../../../../docs/design-language/motion/usage/track.md), [Reveal](../../../../../docs/design-language/motion/usage/reveal.md) and [Loop](../../../../../docs/design-language/motion/usage/loop.md).

Use tokens from `packages/motion/tokens.css` and `packages/motion/tokens.ts`. Never write raw values. Never use the raw scale, such as `--du-120`, outside `tokens.css`. When you change one file, change the other, then run `npm test` in `packages/motion`.

## Status

- The five principles are approved.
- The personality is Fluid: one connected space where things change shape and do not jump. Speed and restraint win over it when they conflict.
- The rules and tokens are approved. Values marked "ours" are still starting values to test.
- The motion of the Loader, Skeleton and progress bar is approved, also the indeterminate progress bar. All three are built and approved, in `packages/components`. A Skeleton has one movement for each group. A control's width may flow with its words: see "Width of a control" in the rules.
- Press is approved with a bounce, and built into Button, IconButton, LinkButton, Checkbox, Radio, ToggleSwitch, SelectableTag, TagSelect, Tabs, the arrow of Accordion, and the minus and plus of NumberInput. Not tested on a phone.
- The motion of Tabs is approved and built: the pill slides, the tab under the pointer grows, and the scroll bar answers to a press. Not tested on a phone.
- The motion of Dialog is approved and built: it fades and grows from its middle. Not tested on a phone.
- The motion of Drawer is approved and built: it slides in from its edge, and a finger can drag it closed. Not tested with a real finger.
- The motion of Progress Steps is approved and built: the circle pops, its tick draws, and the line leads to the next step. Not tested on a phone.
- The motion of Accordion is approved and built: the height flows and the arrow turns. Not tested on a phone.
- The motion of Alert and Toast is approved and built: see "Alert and Toast" in the rules. Not tested on a phone.
- A brand cannot change motion for now.
- All seven motions are built and approved.
- All seven have approved examples and usage notes.
- Examples share their speed control, reduced-motion switch and grey styling in `packages/motion/examples/shared/`.
- **Device-tested: none of the seven yet.** "Approved" does not mean tested on a device. Each spec has a "Device-tested" line under its status. Write "yes" there only with the device and the date of a real test, and change this list too.
  - Pop, Roll, Sequence, Loop: a phone, Safari, Firefox and the system reduced-motion setting.
  - Move and Reveal: the same, and a slow phone. For Reveal, test the full-screen wipe.
  - Track: the same, a slow phone, and above all a real finger.
- Pop, Roll, Move, Sequence, Track and Reveal notice an interruption by themselves: with `none`, they turn back midway and are instant at rest.
- Reveal keeps its speed. The user compared it with two slower starts.
- Dragging a full screen closed has no spec yet. The Drawer has a drag with `spring.flick` that may help there.
