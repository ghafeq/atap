import { type SpringState, stepSpring } from "../../motion/components/move-geometry.ts";
import { prefersReducedMotion, timeScale } from "../../motion/components/page-settings.ts";
import { spring } from "../../motion/tokens.ts";

/* Lets a finger drag the drawer closed. Not for use outside our components. */

/** The speed of the hand is measured over this time, in milliseconds. People often slow down before they let go. */
const LAST_MOVES = 80;
/** A drawer that is let go would slide on for about this long, in seconds. */
const SLIDES_ON = 0.2;
/** Closer than this, in pixels, nobody can see the difference. */
const CLOSE_ENOUGH = 0.5;

/** `away` is how far it is from its open place, `speed` is in pixels a second. It closes if it would slide past half its size. */
export const wouldClose = (away: number, speed: number, size: number) => away + speed * SLIDES_ON > size / 2;

interface DragOptions {
  panel: HTMLElement;
  backdrop: HTMLElement;
  isOpen: () => boolean;
  /** The hand wants it closed. The product decides: if it stays open, it slides back. */
  onClose: () => void;
}

/** Moves the drawer while a finger holds it, and until it is at rest again. CSS does everything else. */
export class Drag {
  private options: DragOptions;
  private axis: "x" | "y" = "y";
  /** Which way it closes: 1 is down or right. */
  private way = 1;
  private size = 1;
  private strip = 0;
  private start = 0;
  private moves: { at: number; time: number }[] = [];
  private state: SpringState = { position: 0, velocity: 0 };
  private pull: (typeof spring)["flick" | "settle"] = spring.flick;
  private wanted = false;
  private frame = 0;
  private lastTime = 0;
  private held = false;
  private done: (() => void) | undefined;

  constructor(options: DragOptions) {
    this.options = options;
  }

  /** True until it is at rest. */
  get active() {
    return this.held || this.frame !== 0;
  }

  press(x: number, y: number, time: number) {
    const { panel } = this.options;
    const box = panel.getBoundingClientRect();
    const side = panel.parentElement!.dataset.side;
    const layer = panel.parentElement!.getBoundingClientRect();
    this.axis = side === "bottom" ? "y" : "x";
    // Its open place, whatever moves it right now.
    const rest = this.axis === "y" ? layer.top + panel.offsetTop : layer.left + panel.offsetLeft;
    this.way = this.axis === "y" || rest + box.width / 2 > layer.left + layer.width / 2 ? 1 : -1;
    this.size = Math.max(this.axis === "y" ? box.height : box.width, 1);
    const end = this.axis === "y" ? rest + box.height - layer.bottom : this.way === 1 ? rest + box.width - layer.right : layer.left - rest;
    this.strip = Math.max(end, 0);
    const away = ((this.axis === "y" ? box.top : box.left) - rest) * this.way;
    this.stop();
    this.held = true;
    panel.parentElement!.dataset.held = "";
    this.show(away);
    const at = this.along(x, y);
    this.start = at - away;
    this.moves = [{ at, time }];
  }

  move(x: number, y: number, time: number) {
    if (!this.held) return;
    const at = this.along(x, y);
    this.moves = [...this.moves.filter((move) => time - move.time < LAST_MOVES), { at, time }];
    // It cannot go further than its open place.
    this.show(Math.max(0, at - this.start));
  }

  /** The finger lifts. `cancelled`: the system took the touch away. */
  release(time: number, cancelled = false) {
    if (!this.held) return;
    this.held = false;
    const first = this.moves.find((move) => time - move.time < LAST_MOVES);
    const last = this.moves.at(-1);
    const speed = first && last && last.time > first.time ? ((last.at - first.at) / (last.time - first.time)) * 1000 : 0;
    this.state = { position: this.state.position, velocity: this.state.position > 0 ? speed : 0 };
    this.moves = [];
    const closes = !cancelled && this.state.position > 0 && wouldClose(this.state.position, speed, this.size);
    if (prefersReducedMotion(this.options.panel)) {
      // Back at once. Or it stays where the finger left it, and CSS fades it out.
      if (!closes) return this.rest();
      this.handOver();
      this.options.onClose();
      requestAnimationFrame(() => { if (this.options.isOpen()) this.rest(); });
      return;
    }
    this.pull = spring.flick;
    this.wanted = !closes;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
    if (closes) this.options.onClose();
  }

  /** The state says closed. Resolves when it is gone, or gives nothing if CSS has to move it. */
  leaving(): Promise<void> | undefined {
    if (this.held) {
      // The page closed it under the finger.
      this.held = false;
      if (prefersReducedMotion(this.options.panel)) {
        this.handOver();
        return undefined;
      }
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
    if (!this.frame) return undefined;
    return new Promise((done) => { this.done = done; });
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.held = false;
  }

  /** It stays where the finger left it, and CSS fades it out. */
  private handOver() {
    this.options.backdrop.style.removeProperty("opacity");
    delete this.options.panel.parentElement?.dataset.held;
  }

  /** At its open place. CSS has it again. */
  private rest() {
    this.stop();
    const { panel, backdrop } = this.options;
    panel.style.removeProperty("translate");
    backdrop.style.removeProperty("opacity");
    delete panel.parentElement?.dataset.held;
    this.state = { position: 0, velocity: 0 };
  }

  private tick = (time: number) => {
    const slowdown = timeScale(this.options.panel);
    const open = this.options.isOpen();
    // The page changed its mind: another target, at the speed it has now.
    if (open !== this.wanted) {
      this.wanted = open;
      this.pull = spring.settle;
    }
    const target = open ? 0 : this.size;
    this.state = slowdown === 0
      ? { position: target, velocity: 0 }
      : stepSpring(this.state, target, Math.max(0, time - this.lastTime) / 1000 / slowdown, this.pull);
    this.lastTime = Math.max(time, this.lastTime);
    // A hard flick may carry it further than the strip that hangs over the edge. It stops there, so no gap shows.
    if (this.state.position < -this.strip) this.state = { position: -this.strip, velocity: 0 };
    const { position, velocity } = this.state;
    if (!open && position >= this.size - CLOSE_ENOUGH) {
      this.show(this.size);
      this.stop();
      this.done?.();
      return;
    }
    if (open && Math.abs(position) < CLOSE_ENOUGH && Math.abs(velocity) / 10 < CLOSE_ENOUGH) {
      this.rest();
      return;
    }
    this.show(position, velocity);
    this.frame = requestAnimationFrame(this.tick);
  };

  private along(x: number, y: number) {
    return (this.axis === "y" ? y : x) * this.way;
  }

  private show(position: number, velocity = 0) {
    this.state = { position, velocity };
    const { panel, backdrop } = this.options;
    const px = `${Math.round(position * this.way * 100) / 100}px`;
    panel.style.translate = this.axis === "y" ? `0 ${px}` : px;
    backdrop.style.opacity = String(Math.min(1, Math.max(0, 1 - position / this.size)));
  }
}
