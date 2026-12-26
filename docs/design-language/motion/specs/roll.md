# Roll

Status: approved. Built and approved.
Device-tested: not yet. Left to test: a phone, Safari, Firefox and the system reduced-motion setting.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show that the value in one place was replaced by another, and which way it went.

Two variants:
- **`digits`**: a number or short code. Only the characters that changed roll.
- **`item`**: one small picture, such as a flag or icon. It turns like a small wheel.

**Use for:** an amount entered on an on-screen keypad, a total that updates, a selected currency.

**Do not use for:** typing on a real keyboard, values that change tens of times a day, or numbers that tick all the time. Pass `transition="none"`. The motion would become a burden.

## Start

The old value is at rest. Then `value` or `itemKey` changes.

| New part starts at | `digits` | `item` |
| --- | --- | --- |
| Position | `--motion-distance-enter` away | One full item height away |
| Opacity | 0 | 0 |
| Blur | `--motion-blur-swap` | `--motion-blur-swap` |
| Reason | A small hint of direction is enough | Old and new sit on one wheel, so they must travel together |

**Direction:** `up` when the value goes up, `down` when it goes down. With `up`, the new part comes from below and the old part leaves at the top. Interaction passes the direction, because motion cannot know what "more" means for a flag.

## End

The new value is at rest, sharp and in its final place. The old value is gone.

## Order of steps

**`digits`**
1. All parts start at once. Nothing waits.
2. Characters that did not change stay. They never fade or blur, so the number stays readable.
3. Each old character moves `--motion-distance-exit`, blurs and fades out.
4. Each new character moves in, sharpens and fades in.
5. If the number gets wider, the kept characters glide to their new places.

Done in **120ms**.

**`item`**
1. The old and new items move together by one item height. The small window clips them.
2. The old one blurs and fades as it leaves. The new one sharpens and fades in.

Done in **240ms**. A jump over several items is still one step, because passing each one would make people wait.

**Errors:** an error message or a changed button belongs to interaction. It appears at once and never waits for Roll.

## Tokens used

| Part | Token |
| --- | --- |
| New character, and kept characters gliding | `--motion-duration-feedback`, `--motion-ease-enter` |
| Old character | `--motion-duration-feedback-exit`, `--motion-ease-exit` |
| Character travel | `--motion-distance-enter`, `--motion-distance-exit` |
| Item, old and new | `--motion-duration-move`, `--motion-ease-enter` |
| Blur | `--motion-blur-swap` |

**Two exceptions to rules.md.** Both parts are objects that move, so they would normally use the `move` tokens. After a tap, the `move` curve starts so slowly that it looks like a delay.
- **The item** uses the `enter` curve, and keeps the `move` duration. After 42ms it is now 62% of the way, not 2%. Old and new share one duration and one curve, so they stay exactly one item apart, also when interrupted.
- **Kept characters** use `feedback` and `enter`. The whole number should also land together.

## When interrupted

A new value arrives while Roll is running.

- The latest value always wins. Roll never queues values.
- A character that is still right keeps going.
- A character that is now wrong leaves from where it is.
- Each place shows at most one leaving character. An older one is removed at once, so fast typing leaves no pile of ghosts.
- An item turns from its current position to the newest item. If the old item comes back, the wheel turns back.

## When cancelled

Cancel belongs to interaction. It sets the value back and flips the direction. Roll treats this as any new value.

## Reduced version

- **`digits`:** old and new crossfade in place. The distance and blur tokens already switch off. The component must also stop the glide.
- **`item`:** the component must use a crossfade with `--motion-duration-feedback`. The `move` token becomes 0ms, so without this the item would jump.

Both turn on with the system setting, or with `data-reduced-motion="true"` on a parent.

## Technique

**CSS moves everything. TypeScript only prepares it.** CSS alone cannot do these three jobs:
1. Find which characters changed.
2. Keep an old character on the page until it has faded out.
3. Measure how far a kept character must glide.

Also:
- Use CSS transitions, so a change midway continues from the current position.
- Animate only `opacity`, `translate` and `filter`. The blur stays at 2px, so it is cheap.
- Use `tabular-nums`, so digits have equal width and do not shake (source: [Guidelines](https://interfaces.rauno.me)).
- Give screen readers one plain copy of the value. Hide the split characters from them.

Match characters by `align`:
- **`start`** for typing. In 2 → 25, the 2 is the same 2.
- **`end`** for totals. In 125 → 130, the ones, tens and hundreds stay in their places.

Code: `packages/motion/components/roll.tsx`, `roll-state.ts`, `roll.css` and `roll.types.ts`

**To use it:** see [usage/roll.md](../usage/roll.md). Example: `packages/motion/examples/roll/`.

## Changed while building

| Change | Reason |
| --- | --- |
| `align` counts digits only. Signs in front stay in front. Commas and signs behind count from the end. | Counting every character made the $ and the comma roll when a number got longer |
| A character that comes back midway turns around, just like an item | It then starts from where it is, not from the beginning |
| Coming back ignores `direction` | The part must return the way it left |
| When a third item arrives midway, it starts one full height from where the second one is now | The wheel keeps even spacing, so items do not overlap |
| Items may have more than one leaving at a time | Removing one midway would be a visible jump. The window clips them, and each is gone within 240ms. |
| Numbers always read left to right | Split characters would show in reverse order inside right-to-left text |
| The item uses the `enter` curve, not `move` | It is often the only reply to a tap, and rules.md says never to use `move` for that |
| Reduced motion also works from `data-reduced-motion="true"` on a parent | The system setting was the only way in, so an in-app switch could not turn it on |
| With `none`, a value that is still leaving turns back. At rest, or for a new value, `none` is instant. | Escape cut the motion off in one frame. Only Roll knows if it is still moving. Arrow keys must keep having no motion. |
| `transition` is read only when the value changes | Passing `none` later stopped a roll that was still running |
| Parts stay in the page in the order they were made | If React moves an element, the browser restarts its motion |

**Known limits**
- With `align="end"`, keep the same number of decimals. From 1.5 to 1.25, the digits no longer line up.
- Split characters lose the font's special spacing between pairs of letters.

## Links studied

We read both descriptions and tags. We also stepped through still frames of both videos, 17–33ms apart in the key parts. We did not judge them at full speed, so all times are estimates.

**[Digit Input Animation](https://60fps.design/shots/plasma-button-color-error-animation)**
- Tags: Button, Color, Error State, Input, Liquid.
- Each new digit drops in from above with blur, in about 160–200ms. This fits the notes.
- The other characters glide sideways as the number gets wider.
- The error text changes in a single frame, just before the digit moves. This matches the notes.
- The page describes a slow moving gradient inside the red button. We did not study it, because it is not part of Roll.

**[Circle Shuffle Spin](https://60fps.design/shots/plasma-flags-circle-shuffle-spin-interaction)**
- Tags: Badge, Button, Icon, Idle Animation, Orbit, Reveal, Sequence, Spin.
- **The page and the video disagree.** The page says the flags turn sideways. In the frames they move upwards, as the notes say. We followed the frames.
- One turn takes about 350–400ms. A new flag comes about every 2 seconds, with no user action.
- The old flag stays partly visible at the top edge, blurred.

## What we changed

| Reference | Ours | Reason |
| --- | --- | --- |
| Every digit drops from above | Direction follows the value | The movement then carries meaning |
| About 160–200ms a digit | 120ms | It must keep up with fast tapping |
| About 400ms a turn | 240ms | People should not wait |
| Flags turn all the time | Turns only when the value changes | A loop that shows no change has no purpose |
| Old flag stays at the edge | Old item leaves fully | Only one value is true at a time |
| Flags follow a curved path | A straight path | The curve is part of their design |
