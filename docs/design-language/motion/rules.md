# Motion rules

Status: approved. These rules put [principles.md](principles.md) into practice.
Values live in `packages/motion/tokens.css` and `tokens.ts`. Use the token, never the raw number, so one edit changes every use.

**Two layers:** `tokens.css` starts with a raw scale, such as `--du-120`. Tokens such as `--motion-duration-feedback` point to it. Components use the tokens only. A new value goes on the raw scale first.

**Labels:** **source** means an article states the value. **ours** means a starting value to test.

**Articles**
- **Tips**: [7 Practical Animation Tips](https://emilkowal.ski/ui/7-practical-animation-tips), Emil Kowalski
- **Guidelines**: [Web Interface Guidelines](https://interfaces.rauno.me), Rauno Freiberg
- **Details**: [Details that make interfaces feel better](https://jakub.kr/writing/details-that-make-interfaces-feel-better), Jakub Krehel
- **Great**: [Great Animations](https://emilkowal.ski/ui/great-animations), Emil Kowalski, from Stage 1

We read the text, and the icon code sample in Details. We did not judge how any demo looks.

---

## Choose duration and easing

Start at the top. Stop at the first row that fits.

| What happens | Duration | Easing | Reason |
| --- | --- | --- | --- |
| A shortcut, an arrow key or a command menu starts it | `none` | none | Repeated often, so motion feels slow |
| It is seen tens of times a day or more | `none` | none | Motion turns into a burden |
| Reduced motion is on | See [Reduced motion](#reduced-motion) | | Movement can make people sick |
| A finger is dragging it | None. Follow the finger. | none | Any lag breaks the link to the hand |
| It is let go after a flick | `spring.flick` | spring | Keeps the finger's speed |
| A control is pressed | `feedback` | `enter` | It must answer at once |
| A pressed control is let go | `bounce` | `bounce` | It springs back under the finger. See [Press](specs/press.md) |
| Tooltip, icon swap, Skeleton to content | `feedback` | `enter` | Small, and must answer at once |
| The pill of Tabs slides to the chosen tab | `move` | `enter` | It is the reply to a press, so it must start fast |
| A tab under the pointer grows | `move` | `enter` | It follows the pointer calmly, and may be interrupted at any time |
| Menu, popover or select opens | `popup` | `enter` | Must feel immediate |
| Dialog, Drawer or large panel opens | `panel` | `enter` | Covers more space, so it needs a little longer |
| A toast comes, or its pile spreads | `panel` | `enter` | It comes all the way from the edge of the screen |
| The page makes room for an alert | `move` | `enter` | What stands below must not jump |
| A part of an Accordion opens or closes | `move` | `enter` | What stands below must not jump. Both ways are the reply to a press, and may be interrupted. |
| Any of these closes | matching `-exit` | `exit` | The user is done with it |
| A progress bar gets a new value | `move` | `enter` | People see at once that something happened |
| The words in a control change, and its width with them | `move` | `enter` | It is often the reply to a press, so it must start fast |
| An object already on screen moves or changes shape | `move` | `move` | It starts and ends at rest |
| The same, but it may be interrupted often | `spring.settle` | spring | Keeps its speed when the target changes |
| A Loader turns | `spin` | `steady` | Active, but not nervous |
| A Skeleton group or an indeterminate progress bar shows that work is going on | `wait` | `steady` | Slow and calm |
| Work is still going on, shown with Loop | `loop` | `steady` | A steady pace has no beat to distract people |

CSS names: `--motion-duration-popup`, `--motion-ease-enter`, and so on.

---

## Which motion to use

One movement has one name and one place (ours). Reason: when each component builds it again, the copies slowly become different, and people see one product move in several ways.

Look here first. A component sets only what differs, such as when it starts, or from which side.

| What happens | Use | Used by |
| --- | --- | --- |
| A control is pressed and let go | `press`, `press-row` with `press-part`: [Press](specs/press.md) | Every control that people press |
| Room opens for something, and what stands beside it moves along | `fold`, `fold-item` in a list, `fold-side` beside words | Accordion, messages under a field, FileUpload, SelectableTag, the logo in a MaskedInput or a Button |
| The arrow of something that opens turns | `turn` | Accordion, Select, MultiSelect, DatePicker, TagSelect |
| A tick draws itself | `draw` | Checkbox, SelectableTag, Loader, ProgressSteps |
| One small sign gives way to another | `swap` | Loader, Radio, the rules of a password, FileUpload |
| Something only fades in or out | The movements `fade-in` and `fade-out` in `fade.css` | `fold-item`, the payment, the timeline of the policy |
| Something new comes a small way into its place | `arrive` | Calendar, OtpInput, the paper of a journey |
| A menu, list or calendar opens beside its button | `popup` | Select, MultiSelect, TagSelect, DatePicker |
| The words in a control change, and its width | `Flow`, `FlowWords`: [Width of a control](#width-of-a-control) | Button and others |
| A value changes where it stands | [Roll](specs/roll.md) | NumberInput |
| A larger moment | One of the other six motions, in `specs/` | |

`press` to `Flow` are in `packages/components/shared/`. Each file says at its top how to use it.

1. **Never build one of these again under the name of a component.** `shared/shared.test.tsx` fails when somebody does.
2. **Read a time in TypeScript with `motionTime(element, "move")`,** from `packages/motion/components/page-settings.ts`. It follows reduced motion and slow playback.
3. **A movement that only one component has stays in that component,** such as the shake of OtpInput. When a second one needs it, move it to `shared/` first.
4. **The same tokens do not make the same motion.** Dialog, Drawer and Tooltip share tokens with `popup`, but each comes from another place, for its own reason.
5. **Three folds stay in TypeScript.** Flow and the toast must measure their words. The place of an alert also closes the gap of the page around it. CSS alone cannot do this.
6. **A shared style gives way to the component.** Write its first rule as `:where(.swap)`. The build can load the files in another order than `next dev`, and with `.swap` the last file would win. That once hid the Loader in every button.

---

## Duration

| Token | Value | Label |
| --- | --- | --- |
| `none` | 0ms | source: Tips sets later tooltips to 0ms |
| `feedback` | 120ms | ours. Tips uses 125ms for a tooltip |
| `popup` | 180ms | source: Tips uses 180ms for a select |
| `move` | 240ms | ours |
| `panel` | 280ms | ours |
| `bounce` | 460ms | ours: a pressed control comes back. It is at full size after about 80ms |
| `spin` | 800ms | ours: one turn of the Loader. Published code of eight systems uses 690 to 1400ms |
| `wait` | 1600ms | ours: one round of a Skeleton group or an indeterminate progress bar. Primer uses 1000ms, without a rest |
| `loop` | 12000ms | ours: one full round of Loop |
| `feedback-exit`, `popup-exit`, `panel-exit` | 100, 140, 220ms | ours: about 20% faster, in steps of 20ms |

1. **Never go to 300ms or above for UI (source: Tips).** Longer motion feels unresponsive. Only `bounce`, `spin`, `wait` and `loop` are exempt (ours), because nobody waits for them to end.
2. **Use `popup` or faster for small, direct interactions (source: Guidelines sets a 200ms limit).** They should feel immediate. Only `move` and `panel` may pass 200ms, because they cover more space (ours).
3. **Exits are faster than entrances (ours).** The user has already moved on. Details makes exits quieter but keeps the same duration.
4. **A move has no exit duration (ours).** The object stays on screen, so nothing leaves.

## Easing

| Token | Value | Label |
| --- | --- | --- |
| `enter`, `exit` | `cubic-bezier(0.23, 1, 0.32, 1)` | type is source: Tips. Exact curve is ours |
| `move` | `cubic-bezier(0.77, 0, 0.175, 1)` | ours |
| `steady` | `cubic-bezier(0, 0, 1, 1)`, the same as `linear` | ours |
| `bounce` | the `bounce` spring, as `linear()` | ours, only for Press and the box people type in of the OTP Input |

1. **Enter and exit with ease-out (source: Tips).** It starts fast, so it feels responsive. Ours is 68% done after 20% of the time.
2. **Never use ease-in (source: Tips).** It starts slowly, just when the user is watching.
3. **Use our curves, not the CSS keywords (source: Tips).** The built-in curves are too weak. For the Loader, Skeleton and Loop, use `steady` (ours).
4. **Never use `move` as the only reply to a tap (ours).** It is only 3% done after 48ms, so it looks like a delay. Show press feedback first. Or use the `enter` curve with the `move` duration, as the item in Roll does.

## Springs

| Token | Value | Label | What it does (calculated) |
| --- | --- | --- | --- |
| `settle` | 200 / 28 / 1 | ours | No overshoot. 90% there at 0.27s, at rest at 0.46s |
| `flick` | 300 / 26 / 1 | ours | About 3–4% overshoot. 90% there at 0.16s, at rest at 0.38s |
| `bounce` | 650 / 14.3 / 1 | ours | About 40% overshoot. Full size at 0.08s. The curve ends at 0.46s |

Values are stiffness / damping / mass. "At rest" means within 1%.

1. **Use a spring when a gesture or an interruption can change the target (ours).** A spring carries its speed into the new target, so nothing jerks.
2. **Give `flick` the finger's speed at release (ours, from Rauno's essay in Stage 1).** The object should move as if thrown.
3. **Judge a spring by when it is 90% there (ours).** The slow tail is hard to see. This is why `settle` may pass 300ms at rest.
4. **Only `flick` and `bounce` may overshoot (ours).** Fluid motion has almost no bounce. A flick has real speed to spend, and `bounce` is only for a control that people press themselves. What moves by itself stays calm. Two exceptions (the owner, 2026-12-25). In the [OTP Input](../../../packages/components/otp-input/otp-input.md#motion), the box people type in bounces, and the tag lands a little too wide. And in [Progress Steps](../../../packages/components/progress-steps/progress-steps.md#motion), the circle of a step that was just done pops: 6% larger, 2% smaller, then still. Going back, it does not.

## Distance

| Token | Value | Label |
| --- | --- | --- |
| `enter` | 8px | source: Details |
| `exit` | 4px | ours |

1. **Entering content moves 8px, not across the screen (source: Details).** It needs to show direction only.
2. **Exits move less than entrances (source: Details).** Leaving things need less attention.
3. **Shared objects travel their real distance (ours).** The path is the message.
4. **A toast and the [paper](#paper) are the exceptions to 8px (ours).** The paper is as large as a panel, so 8px would hardly show. A toast slides in from the edge by its own height, and leaves the same way. People see where it came from and where it goes.

## Scale

| Token | Value | Label |
| --- | --- | --- |
| `press` | 0.94 | ours, for a button with words. Tips says 0.97, where the bounce is too small to see |
| `press-small` | 0.86 | ours, for a square icon button |
| `press-wide` | 0.98 | ours, for a button as wide as a phone |
| `enter` | 0.95 | ours, inside the 0.9+ range in Tips |
| `pop` | 0.6 | ours, between 0.25 in Details and 0.9+ in Tips |
| `near` | 1.08 | ours, for the words of a tab under the pointer |
| `near-icon` | 1.32 | source: the [dock of Bencho](https://bencho.dev/blocks/dock), for a tab with only an icon |

1. **Never scale from 0 (source: Tips).** The object seems to come from nowhere.
2. **Scale from the trigger, not the center (source: Tips).** Set `transform-origin`. It shows where the object came from.
3. **Use `pop` only for small items: icons, avatars and thumbnails. Always add a fade (ours).** On a small item 0.6 is a change of a few pixels to a few dozen. On a menu or panel it would be a huge jump, so those use `enter`.
4. **Only a tab grows under the pointer, and only that one (the owner, 2026-12-25).** Its neighbours keep their size. Only the drawing grows, so nothing moves aside. It needs a real pointer, so nothing grows on touch.

## Blur

| Token | Value | Label |
| --- | --- | --- |
| `swap` | 2px | source: Tips |
| `exit` | 4px | source: Details |

1. **Try easing and duration first, then blur (source: Tips).** Blur hides a flaw. It does not fix it.
2. **Use `swap` when two states crossfade in one place (source: Tips).** It blends two objects into one, which suits continuity.
3. **Do not go above 4px (ours).** Large blurs can be slow (source: Guidelines).
4. **Do not blur text the user is reading (ours).** It stops them reading.

## Stagger

| Token | Value | Label |
| --- | --- | --- |
| `step` | 40ms | ours |
| `max` | 160ms | ours |

1. **Delay = the smaller of `index × step` and `max` (ours).** Items after the fifth arrive together, so long lists never make people wait.
2. **Stagger only on a first, rare entrance (ours).** On a frequent list it is a repeated wait.
3. **Use `popup` for each item, never `panel` (ours).** 160 + 180 = 340ms in total. With `panel` it would be 440ms.
4. **Items work before they finish moving (ours).** This is the only reason we allow a total above 300ms.
5. **Do not stagger exits (ours).** The user is waiting for them to go.

## Loading

[Interaction](../interaction/rules.md#loading) says when to show loading. These rules say how it moves. All are ours.

| Part | Motion | Tokens | With reduced motion |
| --- | --- | --- | --- |
| **Loader** | Turns at a steady speed | `spin`, `steady` | Stands still. The words stay. |
| **Skeleton group**, `sweep` (default) | One soft band crosses the whole group, then rests | `wait`, `steady` | Stands still |
| **Skeleton group**, `breathe` | The whole group fades a little and comes back | `wait`, `steady` | Stands still |
| **Skeleton group**, `still`, or a Skeleton alone | Does not move | None | The same |
| **Skeleton to content** | The placeholders fade into the content, all at once | `feedback`, `enter` | Keeps the fade |
| **Progress bar** | Grows to its new value | `move`, `enter` | Jumps to the new value |
| **Progress bar**, `indeterminate` | One piece crosses the bar in the reading direction, again and again | `wait`, `steady` | Stands still in the middle |

1. **One movement for each Skeleton group, never one for each shape.** A page has many shapes, and all of them would move at once. Use one `type` in a product. A still Skeleton can look like an empty page, so the page also says "Loading" in words, or shows one Loader. This also holds for reduced motion.
2. **Unknown progress uses a Loader for a short wait, and an indeterminate progress bar for longer work, such as syncing.** One piece crosses the bar in the reading direction, once every `wait`, with `steady`. It never slides back and forth. With reduced motion, it stands still in the middle.
3. **A progress bar with a value never moves by itself.** It shows real progress only. Only an indeterminate one moves, and when the work is done, its piece grows into the full bar.
4. **Work over five seconds next to other content uses a progress bar.** If the progress is unknown, use an indeterminate one with a Pause button, or [Loop](specs/loop.md) with its own. The button pauses the work, not only the bar. A Loader has no room for one, and people must be able to pause motion that lasts this long.
5. **A Loader turns the same way in every language.** A progress bar fills from the right in right-to-left languages.
6. **Grow the bar with `transform`, not with `width`.** It stays smooth on slow devices.

## Paper

The quote and the receipt beside the panel. The owner chose it on 2026-12-26, after [Panel reveal](https://transitions.dev/detail.html?t=panel-reveal). The numbers are ours: the original takes 400ms.

| Part | Motion | Tokens | With reduced motion |
| --- | --- | --- | --- |
| A new document | Rises by a fifth of its height, fades in and gets sharp | `arrive` with `panel`, `enter` | Keeps the fade |

1. **Only a new document moves.** The quote rises on Your quote and stays still on Payment. After the payment the receipt rises.
2. **A new price does not move it.** The numbers on the price card already roll.

## Splash screen

`app/splash.tsx` shows a shop that melts into a shield, and the shield into the Atap logo. The owner asked for it on 2026-12-27, after [Recollect](https://60fps.design/shots/recollect-icon-morph-animation). It replaced a walking dog on 2026-12-27, because the dog looked like the mascot of another brand and held up the first question.

| Part | Motion | Tokens | With reduced motion |
| --- | --- | --- | --- |
| A drawing | Gets soft and small, while the next one grows out of it. A filter keeps one hard edge around both, like a liquid | `bounce`, `steady`, `scale-pop` | Only the logo, and it stands still |
| The rest before each morph | Nothing moves | 0.6 x `bounce` | None |
| The screen leaves | Fades | `panel-exit`, `exit` | Keeps the fade |

1. **It stays for 1.9 seconds, and only the first time in a tab:** two morphs, then 0.4 seconds for the logo. With reduced motion only the 0.4 seconds are left. After a reload it leaves as soon as the page is ready.
2. **A press or a key ends it at once.** Nobody has to wait for a logo.
3. **It never waits longer than the page needs, once that time is over.**
4. **It blurs more than 4px.** Two small drawings for a moment are cheap, and without it nothing flows.

## Width of a control

From the pill in [Family Values](https://benji.org/family-values), which we measured. The numbers are ours.

| Part | Motion | Tokens |
| --- | --- | --- |
| Width | Flows from what people see now to the new size | `move`, `enter` |
| Old words | Leave first | `feedback-exit`, `exit` |
| New words | Arrive when the old ones are gone | `feedback`, `enter`, after `feedback-exit` |
| Colour of a status | Flows in with the words | `popup`, `enter` |

1. **Use `Flow` and `FlowWords` from `packages/components/shared/`.** Do not build this again for each control.
2. **`width` may move in four places only: here, in the knob of a ToggleSwitch, in a small sign or logo with `fold-side`, and in a [toast](#alert-and-toast).** The first three are one small part, right after a press or a result. The knob stretches as it crosses: its front uses `move` with `enter`, its back `move` with `move`. Scaling it would bend its round ends. A bar, a panel or a list never moves this way.
3. **The words are never cut off at rest,** only while the width moves.
4. **With reduced motion** the width changes at once, and the words fade.

## Alert and Toast

The details are in `packages/components/alert/alert.md` and `packages/components/toast/toast.md`. All are ours, after [Great](https://emilkowal.ski/ui/great-animations).

1. **The height of the space for an alert may move,** with `move` and `enter`. Otherwise the page jumps under the pointer. Use `AlertSlot`.
2. **The width and height of a toast may move,** with `panel` and `enter`. The same toast shows the work and then its result.
3. **No other `height` moves.** Ask the user first.
4. **Both can turn back halfway.** Use transitions, not keyframes.
5. **With reduced motion** everything is in its place at once, and only the fades stay.

## Price card

The owner chose this on 2026-12-26, after the [avatar join card](https://x.com/benchodev/status/2120252656820085028). The code is in `app/quote/`.

| Part | Motion | Tokens | With reduced motion |
| --- | --- | --- | --- |
| Soft colours behind the words | Go around the card once, then rest | 2 x `wait`, `move` | Stand still |
| New price: a wash of colour | Comes down the card once | `wait`, `enter` | Not seen |
| New price: the numbers | [Roll](specs/roll.md) from the old number, up or down | As Roll | Only fade |

1. **The colours never go around for ever.** Motion of more than five seconds needs a Pause button.
2. **Only a price that arrives while people look moves the numbers.** After a reload they stand still.
3. **No icons for the employees (the owner, 2026-12-26).** They only repeated the number.

## Payment

What people see after they press Pay. The owner chose it on 2026-12-26, after the [money transfer](https://x.com/benchodev/status/2120131864522268894). The colours and times are ours. The code is `app/payment/payment-veil.tsx`.

| Part | Motion | Tokens | With reduced motion |
| --- | --- | --- | --- |
| The page | Gets soft and pale | `panel`, `enter`, 2 x `blur-exit` | Fades out, so no words stand behind the message |
| A glow | Rises from the bottom, where the button is | `spin`, `enter` | Fades in, stands still |
| The colours of the glow | Drift three times, then rest | `wait`, `move` | Stand still |
| "Processing your payment" | Fades in, with a Loader | `panel`, `enter` | The same |
| Paid: the glow | Goes on, up and away | `wait`, `enter` | Fades out |
| Paid: the policy and the receipt | Get sharp | `panel`, `enter` | Fade in |
| Paid: the [steps](../../../packages/components/progress-steps/progress-steps.md#beside-the-page) beside the page | Fold into one line, "All done" | `move`, `bounce`, `feedback`, `panel` | Only fade |
| Paid: the [timeline](../layout/page-layouts.md) of the policy | The rail runs down once and each later moment fades in as it passes. On a large screen it waits until the steps have folded. After a reload it stands still. | `bounce`, `move`, `panel` | Only fades |
| Failed | The glow fades and the form comes back, with its message | `panel-exit`, `exit` | The same |

1. **It never makes the payment longer.** It follows the real state. The policy can be used while the glow still leaves.
2. **It blurs more than 4px, and blurs words.** Nobody can use the form during a payment, so nobody reads it.
3. **Only a payment looks like this.** It happens once in a journey. Other waits use a Loader.

## Reduced motion

Triggered by `prefers-reduced-motion: reduce`, or by `data-reduced-motion="true"` on any parent (ours). The attribute lets a product offer its own setting. It can only turn motion down, so it never overrides the system setting.

The attribute already changes the tokens for everything inside it. Travel, springs and WebGL also need support in each component. All seven have it.

Turning reduced motion on or off must not start a motion by itself (ours). In CSS, do not change an animation's name or use `display: none` for it, because the browser then plays the animation again.

**Slow playback (ours):** to check motion by eye, multiply the time tokens on a parent, and set `--motion-time-scale` to the same number. It is not a token, because no product should ship it. Without it, springs and WebGL run at normal speed. Move, Track, Loop and the dust in Reveal read it.

| What | Value | Reason |
| --- | --- | --- |
| Fades | Keep their duration | A simple fade is a safe replacement (source: Great) |
| `move`, `bounce`, `spin`, `wait`, `loop` | 0ms | Movement is what makes people sick |
| Scale, distance, blur, stagger | No effect | Same |
| Springs | Do not run. Set the end value. | Same. CSS cannot do this, so components must check |
| WebGL | Set moving uniforms to the end value. Stop loops. | Same |

1. **The state must still be clear (ours).** If scale was the only press feedback, change the color too.
2. **Slides that use percentages must become fades (ours).** The tokens cannot switch them off.

## When to use no motion

| Case | Label | Reason |
| --- | --- | --- |
| Shortcuts, arrow keys, command menus | ours, narrower than Great | Repeated often, so motion feels slow |
| Right-click menus opening | source: Guidelines | Frequent, with low novelty |
| Adding or deleting list items often | source: Guidelines | Same |
| Hover on trivial buttons. Tabs are an exception: see [Scale](#scale). So is a [shimmer Button](../../../packages/components/button/button.md#shimmer) (the owner, 2026-12-27) | source: Guidelines | Same |
| The next tooltip, when one is already open | source: Tips | The user is scanning |
| Switching theme | source: Guidelines | Every element would animate at once |
| Loops that are off screen | source: Guidelines | They use power and nobody sees them |

**Enter or Space on a focused button moves the same as a tap (ours).** It is the same action, done as often as a tap. Great leaves out motion for every action the keyboard starts. We do not go that far. Home and End count as arrow keys.

**One exception (ours):** if Escape arrives while something is still opening, reverse it smoothly from where it is. A jump in the middle of a move breaks continuity. If it is already open, Escape closes it with `none`.

**The component decides which (ours).** Interaction always passes `none` with Escape. Only the component can see if it is still moving, so a timer outside it is a guess. Pop, Roll, Move, Sequence, Track and Reveal work this way. Roll and Track turn back only to what they came from. A new value or item with `none` is there at once, because arrow keys have no motion.

## Building it

1. **Use CSS transitions for interactions, not keyframes (source: Details).** Transitions can turn back midway. Keyframes run on a fixed timeline.
2. **Use keyframes for sequences that run once (source: Details).** Nothing needs to interrupt them.
3. **WebGL follows its target with `webglSpeed` (ours).** Each speed is worked out from a duration, so CSS and WebGL finish together. It covers 99% of the way in that time, at any frame rate.
4. **Dust grains are 4px and drift at most 96px (ours).** `dust.grain` and `dust.drift` in `tokens.ts`. No article gives values. They were chosen on still frames, so test them at full speed.
