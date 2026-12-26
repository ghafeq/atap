import { motionTime } from "../../motion/components/page-settings.ts";
import { type Bar, barsOf, type Grid, outline } from "./shape.ts";

/** Days in the grid: from the first one up to, not with, the end. */
export type Span = readonly [from: number, to: number];
/** `move`: the choice changes. `follow`: it follows the pointer. `none`: the keyboard did it, or the month is new. */
export type Pace = "move" | "follow" | "none";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** One of our curves, `cubic-bezier(…)`, as a function. */
function curve(text: string) {
  const numbers = (text.match(/-?[\d.]+/g) ?? []).map(Number);
  const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = numbers;
  const at = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return (x: number) => {
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 20; i++) {
      const middle = (low + high) / 2;
      if (at(middle, x1, x2) < x) low = middle;
      else high = middle;
    }
    return at(low, y1, y2);
  };
}

/**
 * Cuts an element to the shape of the chosen days, and lets that shape flow when the choice changes.
 * It starts from what people see at that moment, so it can be interrupted at any time.
 */
export class Region {
  private element: HTMLElement;
  private frame = 0;
  private bars: Bar[] = [];
  /** The size while it appears. */
  private scale = 1;
  /** The days it covers now. They can be between two days while an end flows. */
  private span: Span | null = null;
  private target: Span | null = null;

  constructor(element: HTMLElement) {
    this.element = element;
  }

  private read(name: string) {
    return getComputedStyle(this.element).getPropertyValue(name).trim();
  }

  private grid(): Grid {
    const rows = [...(this.element.parentElement?.children ?? [])].filter((row): row is HTMLElement => row.getAttribute("role") === "row");
    const [first, second] = rows;
    const day = first?.querySelector(".calendar-day");
    const rowHeight = first?.offsetHeight ?? 0;
    return {
      width: this.element.clientWidth,
      rowHeight,
      pitch: (second?.offsetTop ?? 0) - (first?.offsetTop ?? 0),
      // As round as one day. Over more weeks it must not get rounder than that.
      radius: Math.min(day ? Number.parseFloat(getComputedStyle(day).borderTopLeftRadius) || 0 : 0, rowHeight / 2),
    };
  }

  private draw = () => {
    this.element.style.clipPath = this.bars.length ? `path("${outline(this.bars, this.grid(), this.scale)}")` : "inset(50%)";
  };

  /** The grid got another size. */
  measure() {
    this.draw();
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  private settle = () => {
    this.span = this.target;
    this.bars = this.target ? barsOf(...this.target) : [];
    this.scale = 1;
    this.draw();
  };

  go(to: Span | null, pace: Pace) {
    this.stop();
    this.target = to;
    const duration = pace === "none" ? 0 : motionTime(this.element, pace === "move" ? "move" : "feedback");
    if (!to || !duration) return this.settle();

    const step = this.plan(to);
    if (!step) {
      this.settle();
      this.element.animate?.({ opacity: [0, 1] }, { duration: motionTime(this.element, "feedback") });
      return;
    }
    const ease = curve(this.read("--motion-ease-enter"));
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const passed = (now - start) / duration;
      if (passed >= 1) return this.settle();
      step(ease(passed));
      this.draw();
      this.frame = requestAnimationFrame(tick);
    };
    tick(performance.now());
  }

  /** How the shape gets there. Nothing: it is too different, so the new one fades in. */
  private plan(to: Span): ((t: number) => void) | undefined {
    const { bars, span, scale } = this;
    const [last, ...more] = barsOf(...to);
    const [first, ...others] = bars;
    // They share a day: the ends flow along the days, from one week into the next.
    if (span && span[0] < to[1] && to[0] < span[1]) {
      return (t) => {
        this.span = [mix(span[0], to[0], t), mix(span[1], to[1], t)];
        this.bars = barsOf(...this.span);
        this.scale = mix(scale, 1, t);
      };
    }
    if (!last || more.length || others.length) return undefined;
    // Both fit in one row: the same shape slides there.
    if (first) {
      this.span = null;
      return (t) => {
        this.bars = [{ row: mix(first.row, last.row, t), from: mix(first.from, last.from, t), to: mix(first.to, last.to, t) }];
        this.scale = mix(scale, 1, t);
      };
    }
    const small = Number(this.read("--motion-scale-pop")) || 1;
    // It is in its place already, so a quick second press can flow on from here.
    this.span = to;
    this.bars = [last];
    return (t) => {
      this.scale = mix(small, 1, t);
    };
  }
}
