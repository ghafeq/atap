import { duration, spring } from "../tokens.ts";
import { type SpringState, stepSpring } from "./move-geometry.ts";
import { prefersReducedMotion, timeScale } from "./page-settings.ts";
import { positionAt } from "./track-geometry.ts";

/**
 * Who moves the row right now.
 * - `rest`: nobody.
 * - `finger`: the user. The browser does the motion.
 * - `state`: our spring, after `selectedIndex` changed.
 * - `caught`: the user stopped our spring. Snapping is still off, because
 *   turning it on between two items would make the row jump.
 */
type Leader = "rest" | "finger" | "state" | "caught";

/** Closer than this, in pixels, nobody can see the difference. */
const CLOSE_ENOUGH = 0.5;

/** Moves the row when state leads, and always knows the position. */
export class TrackEngine {
  private root: HTMLElement;
  private scroller: HTMLElement;
  private leader: Leader = "rest";
  private stops: number[] = [];
  /** The item the row rests on, or is going to. */
  private index: number;
  /** The items the row is still on its way from. Empty at rest. */
  private from: number[] = [];
  private state: SpringState = { position: 0, velocity: 0 };
  private frame = 0;
  private lastTime = 0;
  private slowdown = 1;
  private quietTimer: ReturnType<typeof setTimeout> | undefined;
  private pressed = false;
  /** The items the finger has passed in this gesture. */
  private passed: [first: number, last: number] = [0, 0];
  private sizes: ResizeObserver | undefined;
  private listeners = new AbortController();

  constructor(root: HTMLElement, scroller: HTMLElement, index: number) {
    this.root = root;
    this.scroller = scroller;
    this.index = index;

    const { signal } = this.listeners;
    const passive = { signal, passive: true };
    scroller.addEventListener("scroll", this.onScroll, passive);
    scroller.addEventListener("scrollend", this.onScrollEnd, { signal });
    scroller.addEventListener("wheel", this.onWheel, passive);
    scroller.addEventListener("pointerdown", this.onPress, passive);
    scroller.addEventListener("touchstart", this.onPress, passive);
    // The finger may lift outside the row. A touch that scrolls sends no
    // pointerup, so touch has its own pair of events.
    window.addEventListener("pointerup", this.onRelease, passive);
    window.addEventListener("touchend", this.onRelease, passive);
    window.addEventListener("touchcancel", this.onRelease, passive);

    if (typeof ResizeObserver !== "undefined") {
      this.sizes = new ResizeObserver(() => this.layOut());
    }
    this.itemsChanged();
  }

  stop() {
    this.listeners.abort();
    this.sizes?.disconnect();
    this.halt();
    this.lead("rest");
  }

  /** The row has new items, or fewer. */
  itemsChanged() {
    this.sizes?.disconnect();
    this.sizes?.observe(this.scroller);
    for (const item of this.scroller.children) this.sizes?.observe(item);
    this.layOut();
  }

  /** `selectedIndex` changed. */
  select(index: number, animate: boolean) {
    const [first, last] = this.passed;
    if (this.leader === "finger" && (this.pressed || (index >= first && index <= last))) {
      // This is the answer to the finger, which is still leading.
      this.showSelected(index);
      return;
    }
    // On its way back to where it came from, it turns around, even with `none`.
    const moves = animate || this.from.includes(index);
    if (moves) this.from.push(this.index);
    this.index = index;
    if (moves && !prefersReducedMotion(this.root)) this.spring();
    else this.jump();
    this.showSelected(index);
  }

  /** With reduced motion, linked parts change only when the choice changes. */
  private showSelected(index: number) {
    if (prefersReducedMotion(this.root)) this.writePosition(index);
  }

  private layOut() {
    const { scroller } = this;
    const items = [...scroller.children] as HTMLElement[];
    const [first, last] = [items[0], items.at(-1)];
    if (!first || !last) {
      this.stops = [];
      return;
    }
    // Room at both ends, so the first and last item can reach the middle too.
    const room = (item: HTMLElement) =>
      `${Math.max((scroller.clientWidth - item.offsetWidth) / 2, 0)}px`;
    scroller.style.paddingInlineStart = room(first);
    scroller.style.paddingInlineEnd = room(last);
    this.stops = items.map(
      (item) => item.offsetLeft + item.offsetWidth / 2 - scroller.clientWidth / 2,
    );
    this.index = Math.min(this.index, items.length - 1);
    if (this.leader === "rest") this.jump();
  }

  private jump() {
    this.halt();
    this.lead("rest");
    this.scrollTo(this.target());
    if (!prefersReducedMotion(this.root)) this.writePosition(this.index);
  }

  private spring() {
    clearTimeout(this.quietTimer);
    this.slowdown = timeScale(this.root);
    if (this.slowdown === 0) {
      this.jump();
      return;
    }
    if (this.leader !== "state") {
      this.state = { position: this.scroller.scrollLeft, velocity: 0 };
      if (Math.abs(this.target() - this.state.position) < 1) {
        this.jump();
        return;
      }
      this.lead("state");
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
    // Already moving: only the target is new. Position and speed carry on.
  }

  private tick = (time: number) => {
    const seconds = (time - this.lastTime) / 1000 / this.slowdown;
    this.lastTime = Math.max(time, this.lastTime);
    this.state = stepSpring(this.state, this.target(), seconds, spring.settle);
    const { position, velocity } = this.state;
    if (
      Math.abs(this.target() - position) < CLOSE_ENOUGH &&
      Math.abs(velocity) / 10 < CLOSE_ENOUGH
    ) {
      this.jump();
      // Tells interaction where the row came to rest, also after a catch.
      this.scroller.dispatchEvent(new Event("scrollend"));
      return;
    }
    this.scrollTo(position);
    this.follow(position);
    this.frame = requestAnimationFrame(this.tick);
  };

  private onScroll = () => {
    if (this.leader === "state") return;
    // The browser reports our own last step a moment later. That is no finger.
    if (this.leader === "rest" && Math.abs(this.scroller.scrollLeft - this.target()) < 1) return;
    const position = this.follow(this.scroller.scrollLeft);
    if (this.leader === "rest") {
      this.lead("finger");
      this.passed = [this.index, this.index];
    }
    const near = Math.round(position);
    this.passed = [Math.min(this.passed[0], near), Math.max(this.passed[1], near)];
    if (!("onscrollend" in window)) this.waitForQuiet();
  };

  private onScrollEnd = () => {
    if (this.pressed) return;
    if (this.leader === "finger") {
      this.index = Math.round(positionAt(this.scroller.scrollLeft, this.stops));
      this.lead("rest");
    } else if (this.leader === "caught") {
      this.settle();
    }
  };

  private onWheel = (event: WheelEvent) => {
    if (event.deltaX !== 0 || event.shiftKey) this.catch();
  };

  private onPress = () => {
    this.pressed = true;
    this.catch();
  };

  private onRelease = () => {
    if (!this.pressed) return;
    this.pressed = false;
    if (this.leader === "caught") this.waitForQuiet();
  };

  /** The row stops under the finger. */
  private catch() {
    if (this.leader !== "state") return;
    this.halt();
    this.lead("caught");
    if (!this.pressed) this.waitForQuiet();
  }

  /** For when no scroll follows, or the browser does not send `scrollend`. */
  private waitForQuiet() {
    clearTimeout(this.quietTimer);
    this.quietTimer = setTimeout(() => {
      if (this.pressed) return;
      if (this.leader === "caught") this.settle();
      else if (this.leader === "finger") this.scroller.dispatchEvent(new Event("scrollend"));
    }, duration.feedback);
  }

  /** Let go between two items: go to the nearest one. */
  private settle() {
    this.index = Math.round(positionAt(this.scroller.scrollLeft, this.stops));
    if (prefersReducedMotion(this.root)) this.jump();
    else this.spring();
  }

  private halt() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.quietTimer);
  }

  private lead(leader: Leader) {
    this.leader = leader;
    if (leader === "rest") this.from = [];
    this.scroller.dataset.leader = leader;
  }

  private target = () => this.stops[this.index] ?? 0;

  private scrollTo(left: number) {
    this.scroller.scrollTo({ left, behavior: "instant" });
  }

  private follow(scroll: number): number {
    const position = positionAt(scroll, this.stops);
    if (!prefersReducedMotion(this.root)) this.writePosition(position);
    return position;
  }

  private writePosition(position: number) {
    this.root.style.setProperty("--track-position", String(Math.round(position * 1000) / 1000));
  }
}

/**
 * For interaction: the item the row has come to rest on, or null while it is
 * still on its way. Read it when the scroller sends `scrollend`.
 */
export function restingIndex(scroller: HTMLElement): number | null {
  if (scroller.dataset.leader !== "rest") return null;
  const middle = scroller.scrollLeft + scroller.clientWidth / 2;
  let nearest: number | null = null;
  let shortest = Number.POSITIVE_INFINITY;
  ([...scroller.children] as HTMLElement[]).forEach((item, i) => {
    const away = Math.abs(item.offsetLeft + item.offsetWidth / 2 - middle);
    if (away < shortest) [nearest, shortest] = [i, away];
  });
  return nearest;
}
