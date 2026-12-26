# Track

Status: approved. Built and approved.
Device-tested: not yet. Left to test: a real finger, above all on a phone. A slow phone, where linked parts may trail behind the row. Also Safari, Firefox and the system reduced-motion setting.
Follows [principles.md](../principles.md) and [rules.md](../rules.md). Everything here is **ours** unless a line names a source.

## Job

Show where you are in a row of items. The row follows the finger, stops on one item, and linked parts move with it.

There is one number behind it all: the **position**. 0 is the first item, 1 is the second, and 0.5 is halfway. Every linked part reads this number, so nothing can drift apart.

**Use for:** a row of cards, an icon picker, a timeline above some cards.

**Do not use for:**
- A list the user reads. Let it scroll freely.
- Rows that move by themselves. Nothing changed, so there is nothing to show.

**Not covered yet:** dragging a full screen closed. [Move](move.md) points here for it, but none of the links show it. It needs its own spec. `spring.flick` is kept for that.

## Start

The selected item is at rest in its snap place. `position` equals `selectedIndex`.

## End

One item is at rest in its snap place. `position` is a whole number and equals `selectedIndex`.

## Order of steps

**The finger leads**
1. The row follows the finger exactly. There is no easing, because any lag breaks the link to the hand.
2. Linked parts follow the position in the same frame. A timeline marker slides. An item grows as it gets close.
3. The finger lifts. The row keeps its speed, slows down and stops on one item.
4. Interaction sees which item is selected and sets `selectedIndex`. Text, prices and charts change at once.

**State leads** (a tap on an item, a next button, or a first arrival)
1. `selectedIndex` changes. Content changes at once and does not wait for the row.
2. The row moves to the new item with `spring.settle`. It is 90% there in 0.27s and 99% there in 0.46s (calculated). The last pixel lands a little later.
3. Linked parts follow the position, as above.

For a first arrival, such as a recap, interaction starts on an item two or three places away and then selects the real one. More items than that would only be a blur.

**Why content changes at once:** each item is a different thing. Rolling one company's price into another would link two things that are not the same.

## Tokens used

| Part | Token |
| --- | --- |
| Row, when the finger leads | None. The finger and the browser set the speed. |
| Row, when state leads | `spring.settle` |
| Linked parts | None. They follow the position. |

The size of an item that is not selected is a look, not a motion. It comes in as `unselectedScale`. Track only blends between that size and full size.

## When interrupted

- **A finger lands while the row is moving:** the row stops under the finger and follows it.
- **A new item is selected midway:** the spring gets a new target. It keeps its position and speed.
- **The window changes size:** the selected item stays in its snap place, with no motion.

## When cancelled

- **The swipe is too short:** the row returns to the same item. `selectedIndex` does not change.
- **The system takes the touch away:** the same.
- **Interaction rejects the choice:** it sets `selectedIndex` back. The row returns with `spring.settle`.
- **Escape passes `none`:** midway, the row turns around and keeps its speed. At rest, it is back at once.

## Reduced version

- The row still follows the finger. The user makes that movement, so it does not come as a surprise.
- When state leads, the row jumps to the item at once.
- Items do not grow little by little, and the marker does not slide. Both change when `selectedIndex` changes.
- The selected item must also differ in something other than size, such as an outline.

It turns on with the system setting, or with `data-reduced-motion="true"` on a parent.

## Technique

**CSS does the finger part.** Scroll with `scroll-snap` already follows the finger, keeps its speed, stops on an item and can be caught midway. It also works with a trackpad and stays smooth when the page is busy. So we do not rebuild it.

The cost: each browser sets its own slowing-down, so the settle time will differ a little between devices.

**TypeScript does what CSS cannot do everywhere:**
1. Turn the scroll place into `position`, and write it once per frame to `--track-position` on the root. Linked parts use it in their own CSS. This does not go through React state (source: [Guidelines](https://interfaces.rauno.me)).
2. Give each item its number, `--track-index`. CSS then works out its scale from its distance to `--track-position`.
3. Run `spring.settle` when state leads. CSS smooth scrolling cannot use our spring. Turn snapping off during the spring and on again at rest.

We did not use CSS scroll-driven animations for points 1 and 2. They read the scroll place, not the item number, so uneven items and `linked` parts would still need TypeScript.

**Risk to test:** linked parts run on the main thread and the row does not. On a slow phone they may trail by a frame.

**Boundary:** Track gives interaction access to the scrolling element with `scrollerRef`. Interaction listens to its `scrollend` event, reads `restingIndex(scroller)`, and chooses the item. Track never sets `selectedIndex`.

**Keyboard:** arrow keys pass `transition="none"`, so the row jumps. In right-to-left rows, ArrowLeft is "next". Interaction decides this.

Code: `packages/motion/components/track.tsx`, `track-engine.ts`, `track-geometry.ts`, `track.css` and `track.types.ts`. It shares `move-geometry.ts` and `page-settings.ts` with Move.

**To use it:** see [usage/track.md](../usage/track.md). Example: `packages/motion/examples/track/`. Track loads its own CSS. It needs no CSS tokens, because the spring is TypeScript only. Interaction does this:

```tsx
scroller.addEventListener("scrollend", () => {
  const index = restingIndex(scroller);
  if (index !== null) setSelected(index);
});
```

`restingIndex` gives `null` while the row is still on its way. Do not skip that check: browsers also send `scrollend` in the middle of our spring, and the row would stop on the wrong item.

## Changed while building

| Change | Reason |
| --- | --- |
| New `restingIndex` function | Interaction needs a safe way to know where the row stopped |
| Track sends `scrollend` itself when a browser does not, and after its own spring | Interaction then has one event to listen to everywhere |
| After a finger stops our spring, the row settles with `spring.settle`, not with browser snapping | Snapping is off during the spring. Turning it on between two items makes the row jump. |
| A choice the finger has already passed does not move the row | Interaction may choose while the row still slides. The row must not be pulled back under the hand. |
| Space is added at both ends of the row | The first and last item could not reach the middle without it |
| The items no longer affect the width of the row | In a grid or flex parent, the row and the space at its ends made each other grow without end |
| Reduced motion also works from `data-reduced-motion="true"` on a parent | The system setting was the only way in, so an in-app switch could not turn it on |
| `--motion-time-scale` on a parent slows the spring, and 0 skips it | The spring comes from `tokens.ts`, so changing the CSS tokens could not slow it for checking |
| With `none`, the row turns around when it goes back to where it came from. At rest, or for a new item, it jumps. | Escape made a moving row jump, unless interaction guessed with a timer. Only Track knows if it is still moving. Arrow keys must keep having no motion. |
| New `className` prop, and `--track-gap` for the space between items | The page needs a way to set the layout |

**Known limits**
- The space at the ends is measured in the browser. Before React starts, the server's page shows the row from its beginning.
- If interaction never answers a swipe, the row stays where the finger left it. To reject a choice, set the new index and then the old one.
- After a finger stops our spring and swipes on, the row slows down first and then settles. A normal swipe does both in one move.
- In right-to-left rows, `linked` parts must turn around in their own CSS.
- If a page changes direction while Track is open, the row keeps its old places until its size changes. Give Track a new `key` when the direction changes.

## Links studied

We read all three descriptions and tags. We also stepped through still frames of the videos, 33–67ms apart in the key parts. We did not judge them at full speed, so all times are estimates.

**[Swipe Interaction](https://60fps.design/shots/monogram-rich-chat-response-card-swipe-interaction)**
- Tags include Card, Carousel, Drag, Progress, Slider, Spring Physics, Swipe.
- Cards follow the swipe and settle in about 350–450ms. This fits the notes.
- The timeline above stretches a line towards the next point, then shrinks into it. Nearby cards show at the edges.

**[Scroll & Select](https://60fps.design/shots/kuvera-stock-selection-interaction)**
- Tags include Carousel, Fade, Graph, Grow, Icon, Picker, Spring Physics, Tap.
- **The page and the video disagree.** The page says the name and chart crossfade and slide. In the frames, the name, price and chart change in a single frame, as the notes say. We followed the frames.
- One colored card below fades to its new color in about 70–100ms.
- The growth of the selected icon is small and hard to measure in the frames.

**[Spinning Animation](https://60fps.design/shots/duolingo-year-in-review-league-trophy-carousel-animation)**
- Tags include Carousel, Gamification, Recap, Reveal, Reward, Spring Physics.
- About nine trophies slide past in about 2s, slow down and stop on one. None of them rotates. This matches the notes.
- About half a second later, the last one grows a little and a blue light spreads behind it.

## What we changed

| Reference | Ours | Reason |
| --- | --- | --- |
| The timeline line stretches and shrinks | One marker slides with the position | One object keeps one shape, and always shows the true place |
| Trophies pass for about 2s | Two or three items, at rest in 0.46s | People should not wait |
| A late growth and glow at the end | The row just stops | Stopping already says "this one" |
| Icons and trophies with brand art | No set look | That is their design, not motion |
