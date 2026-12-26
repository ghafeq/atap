import { duration, webglSpeed } from "../tokens.ts";
import { createDrift, type DriftRenderer } from "../webgl/drift.ts";
import { type Rgb, toRgb } from "../webgl/css-colors.ts";
import { prefersReducedMotion, timeScale } from "./page-settings.ts";

/** Below 1% of full speed nobody can see the drift. */
const STILL = 0.01;
/** Longer gaps are a stall, not a frame. Counting them would show as a jump. */
const LONGEST_FRAME = 0.1;

/**
 * Drifts the colors while work goes on. It is told when, and never decides it.
 * `data-webgl` on the layer tells the CSS fallback to stand still.
 */
export class LoopEngine {
  private layer: HTMLElement;
  private colors: readonly Rgb[] = [];
  private renderer: DriftRenderer | null = null;
  private running = false;
  /** Place in the round, 0 to 1. Kept, so the colors never jump. */
  private phase = 0;
  /** 0 is still, 1 is full speed. */
  private speed = 0;
  private frame = 0;
  private lastTime = 0;
  private slowdown = 1;
  private inView = true;
  private listeners = new AbortController();
  private views: IntersectionObserver | undefined;
  private sizes: ResizeObserver | undefined;
  private settings: MutationObserver;

  constructor(layer: HTMLElement) {
    this.layer = layer;
    const { signal } = this.listeners;
    // loop.css gives the colors a transition, so any change of theme tells us.
    layer.addEventListener("transitionrun", this.colorChanged, { signal });
    // Work can last for minutes, so a change of the setting must count at once.
    window
      .matchMedia?.("(prefers-reduced-motion: reduce)")
      .addEventListener?.("change", this.settingChanged, { signal });
    this.settings = new MutationObserver(this.settingChanged);
    this.settings.observe(document.documentElement, {
      attributeFilter: ["data-reduced-motion"],
      subtree: true,
    });
    document.addEventListener("visibilitychange", this.update, { signal });
    if (typeof IntersectionObserver !== "undefined") {
      this.views = new IntersectionObserver((entries) => {
        this.inView = entries.at(-1)?.isIntersecting ?? true;
        this.update();
      });
      this.views.observe(layer);
    }
    if (typeof ResizeObserver !== "undefined") {
      this.sizes = new ResizeObserver(this.resize);
      this.sizes.observe(layer);
    }
  }

  setRunning(running: boolean) {
    this.slowdown = timeScale(this.layer);
    this.running = running && this.slowdown > 0;
    if (this.slowdown === 0) this.speed = 0;
    // One try each time work starts. A failed or lost canvas may work now.
    this.create();
    this.update();
  }

  /**
   * Reads the colors as the browser sees them now, so variables and themes work.
   * The CSS picture gets the same result back, so both always match.
   */
  readColors() {
    const style = getComputedStyle(this.layer);
    this.colors = [1, 2, 3].map((n) =>
      toRgb(
        style.getPropertyValue(`--loop-color-${n}`).trim().replace(/\bcurrentcolor\b/gi, style.color),
      ),
    );
    this.colors.forEach((color, i) => {
      const channels = color.map((channel) => Math.round(channel * 255));
      this.layer.style.setProperty(`--loop-drawn-${i + 1}`, `rgb(${channels.join(" ")})`);
    });
    this.renderer?.setColors(this.colors);
    this.renderer?.draw(this.phase);
  }

  stop() {
    this.listeners.abort();
    this.views?.disconnect();
    this.sizes?.disconnect();
    this.settings.disconnect();
    this.free();
  }

  private colorChanged = (event: TransitionEvent) => {
    const { propertyName, target } = event;
    if (target === this.layer && /^(--loop-color-\d|color)$/.test(propertyName)) this.readColors();
  };

  private settingChanged = () => {
    if (prefersReducedMotion(this.layer)) this.free();
    else this.create();
    this.update();
  };

  /** Only while work goes on, and never with reduced motion. */
  private create() {
    if (!this.running || this.renderer || prefersReducedMotion(this.layer)) return;
    this.renderer = createDrift(this.free);
    if (!this.renderer) return;
    this.speed = 0;
    this.renderer.setColors(this.colors);
    this.resize();
    this.layer.append(this.renderer.canvas);
    this.layer.dataset.webgl = "";
  }

  /** Draws only when there is something to see. */
  private update = () => {
    const moving = this.running || this.speed > 0;
    const draws = this.renderer && moving && this.inView && !document.hidden;
    if (!draws) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    } else if (this.frame === 0) {
      // From now, so the time away does not count.
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  };

  private tick = (time: number) => {
    const seconds = Math.min(Math.max(time - this.lastTime, 0) / 1000, LONGEST_FRAME) / this.slowdown;
    this.lastTime = Math.max(time, this.lastTime);
    const target = this.running ? 1 : 0;
    const change = (target - this.speed) * (1 - Math.exp(-webglSpeed.panel * seconds));
    // The exact distance while the speed changes, so every frame rate agrees.
    const moved = target * seconds - change / webglSpeed.panel;
    this.speed += change;
    this.phase = (this.phase + (moved * 1000) / duration.loop) % 1;
    this.renderer?.draw(this.phase);

    this.frame = 0;
    if (!this.running && this.speed < STILL) this.speed = 0;
    else this.frame = requestAnimationFrame(this.tick);
  };

  private resize = () => {
    this.renderer?.setSize(this.layer.clientWidth, this.layer.clientHeight);
    this.renderer?.draw(this.phase);
  };

  /** Also runs when the browser takes the context away. */
  private free = () => {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.speed = 0;
    this.renderer?.destroy();
    this.renderer = null;
    delete this.layer.dataset.webgl;
  };
}
