# Motion principles

Status: approved. Personality: Fluid.

**Labels**
- **source**: an article states it.
- **ours**: we wrote it or combined it. Test it.

**Articles**
- **Benji**: [Family Values](https://benji.org/family-values), Benji Taylor, 2024
- **Emil**: [Great Animations](https://emilkowal.ski/ui/great-animations), Emil Kowalski
- **Rauno**: [Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design), Rauno Freiberg, 2023

We read the text of all three. We did not watch their videos or try their demos. Nothing here relies on how a demo looks.

**Boundary**
Interaction decides what happens. Motion shows how the change looks. Motion reads state and never sets it.

---

## 1. Purpose

**Principle (ours):** Something moves only when the movement tells the user something about a change.

**Reason (source):** Motion added everywhere overwhelms people and loses its impact (Emil). Good transitions help people understand how they got from A to B (Benji).

**Good example (source: Benji):** After a send is confirmed, the spinner moves to the activity tab. It shows where to find the pending transaction.

**Bad example (ours):** Every card on a settings page floats up on load. Nothing changed, so the movement says nothing.

**Check (ours):** Finish the sentence "This moves to show that…". If you can't, remove the motion.

**Source:** Emil, "Great animations have a purpose". Benji, "Fluidity through seamless transitions".

---

## 2. Continuity

**Principle (ours):** If an object exists before and after a change, it stays one object on screen the whole time.

**Reason (source):** A visible link between two views keeps people oriented. Without it, the connection between the action and its result is lost (Benji).

**Good example (source: Benji):** A wallet card travels from one screen to the next. It is the same card, not a copy.

**Bad example (ours):** A thumbnail stays in the list while a second copy grows into the detail view. The user now sees two of one thing.

**Also (source: Rauno):** Where something enters from has meaning. An app that opens from its icon shows which app the sound comes from.

**Limit (ours):** Only connect things that really are the same object. A false link teaches the wrong map of the product.

**Source:** Benji, "Fluidity through seamless transitions". Rauno, "Spatial Consistency".

---

## 3. Speed

**Principle (ours):** Motion never makes people wait: it responds at once, ends soon, and can be interrupted.

**Reason (source):** Fast motion makes a product feel faster and more connected to the user's action (Emil). Motion that must finish first blocks the user's next move (Rauno).

**Good example (source: Emil):** The user opens a card, then presses Escape while it is still opening. It turns back smoothly from where it is.

**Bad example (source: Rauno):** The user opens an iOS Settings page by mistake and swipes back at once. They must wait for the slide to end.

**Values the articles state**

| Value | Label | Reason |
| --- | --- | --- |
| Usually shorter than 300ms | source: Emil | Short motion feels responsive |
| Ease-out for responsive UI | source: Emil | It starts fast, so the reply feels quick, then settles |
| 60 frames per second | source: Emil | Dropped frames undo all other care |
| Prefer `transform` and `opacity` | source: Emil | The browser can skip layout and paint |

These are not tokens yet.

**Boundary (ours):** Interaction decides that the user cancelled. Motion follows the new state from its current position. Interaction must never wait for motion to end before it accepts input.

**Source:** Emil, "Great animations are fast", "performant" and "interruptible". Rauno, "Metaphors" and "Responsive Gestures".

---

## 4. Restraint

**Principle (ours):** The more often people do something, the less it moves, and some things do not move at all.

**Reason (source):** Motion seen hundreds of times a day becomes a burden, and its novelty fades (Rauno). It makes repeated actions feel slow (Emil).

**Good example (source: Rauno):** The macOS app switcher appears with no animation. Moving between apps feels quick.

**Bad example (source: Rauno):** A command menu fades and scales in each time, though people open it hundreds of times a day.

**Use no motion when**

| Case | Label | Reason |
| --- | --- | --- |
| A shortcut, an arrow key or a command menu started it | ours, narrower than Emil | These actions repeat often, and motion makes them feel slow. Emil leaves out motion for every action the keyboard starts. |
| The action is very frequent and has low novelty | source: Rauno | The motion turns into a burden |
| The motion has no purpose under principle 1 | ours | It takes attention and gives nothing back |

**Enter or Space on a focused button moves the same as a tap (ours).** It is the same action, done as often as a tap. Keyboard users should get the same help to follow a change.

**Reduced motion (source: Emil):** Motion can make people feel sick or distracted. When the user asks for reduced motion, use a simple fade in place of movement.

**Where to spend more (source: Benji):** Rare moments can carry more delight. Family shows brief confetti after a wallet backup.

**Source:** Emil, "Great animations have a purpose" and "accessible". Rauno, "Frequency & Novelty". Benji, "Delight through selective emphasis".

---

## 5. Personality: Fluid

**Principle (ours):** Our motion feels like one connected space where things change shape and do not jump.

**Reason (ours, drawn from Benji):** In products with many steps, people most need to know where they are.

**Feel (ours):** Shared objects travel and morph. Soft settle, almost no bounce. A control that people press is the main exception: it bounces back under the finger. The [rules](rules.md#springs) name two small ones.

**Good example (ours):** A button grows into the panel it opens, then shrinks back into the button.

**Bad example (ours):** The button vanishes and an unrelated panel slides in from the far side.

**Risk (ours):** It is the hardest to build. Too much morphing can feel slow. Principles 3 and 4 win when they conflict with this one, because a fluid move that makes people wait has failed.

**Why only one personality (source: Emil):** Motion feels right when it fits the rest of the product.

**Not chosen:** Crisp (quick and exact, no bounce) and Lively (warm and springy). Do not mix them in.

**Source:** Benji, "Fluidity through seamless transitions". Emil, "Great animations feel right".

---

## Where the articles pull apart

1. **Avoid static changes, or avoid motion?** Benji avoids static transitions, even in small details. Emil and Rauno remove motion from frequent actions. **Our rule:** frequency decides first. If an action is very frequent, or starts from a shortcut, an arrow key or a command menu, use no motion. Otherwise, connect the change. **Reason:** Benji also says that added delight is worth less in features people use often.
2. **Fast, or in character?** Emil advises ease-out and under 300ms. He also praises a toast that is slower and uses `ease`. **Our rule:** start from the fast default. Leave it only for a reason of personality, and write that reason down. **Reason:** the exception then stays a choice and does not become a habit.
