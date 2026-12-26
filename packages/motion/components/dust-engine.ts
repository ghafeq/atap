import { webglSpeed } from "../tokens.ts";
import { createDust, type DustRenderer } from "../webgl/dust.ts";
import { prefersReducedMotion, timeScale } from "./page-settings.ts";

/** At 99% nobody can see what is left. */
const CLOSE_ENOUGH = 0.01;

/**
 * Runs the dust on top of a picture. When it cannot, it does nothing, and the
 * CSS fade on the same element is the fallback.
 *
 * `data-dust` on the cover tells the CSS what to do:
 * - none: the CSS fade is in charge.
 * - `canvas`: the canvas stands in for the picture.
 * - `gone`: the dust has blown away, so the CSS must not fade again.
 */
export class DustEngine {
  private cover: HTMLElement;
  private image: HTMLImageElement;
  /** A second copy, asked for with CORS. The visible one must always load. */
  private source: HTMLImageElement | null = null;
  private renderer: DustRenderer | null = null;
  private progress = 0;
  private target = 0;
  private frame = 0;
  private lastTime = 0;
  private slowdown = 1;
  private size = "";
  private sizes: ResizeObserver | undefined;

  constructor(cover: HTMLElement, image: HTMLImageElement) {
    this.cover = cover;
    this.image = image;
  }

  load(src: string) {
    this.source = new Image();
    this.source.crossOrigin = "anonymous";
    this.source.src = src;
  }

  change(revealed: boolean, animate: boolean) {
    this.target = revealed ? 1 : 0;
    this.slowdown = timeScale(this.cover);
    if (this.renderer) {
      // Already running: only the target is new, even without a transition.
      if (this.slowdown === 0) this.finish();
      else if (prefersReducedMotion(this.cover)) this.handOver();
    } else if (!animate || this.slowdown === 0 || prefersReducedMotion(this.cover)) {
      delete this.cover.dataset.dust;
    } else {
      this.start();
    }
  }

  stop() {
    this.free();
    delete this.cover.dataset.dust;
    this.source = null;
  }

  private start() {
    const { cover, image, source } = this;
    const before = cover.dataset.dust;
    // First, so that reading sizes below does not start the CSS fade.
    cover.dataset.dust = before === "gone" ? "gone" : "canvas";

    const { width, height, top, left, bottom, right } = cover.getBoundingClientRect();
    const inView = bottom > 0 && right > 0 && top < innerHeight && left < innerWidth;
    const loaded = source?.complete && source.naturalWidth > 0;
    this.renderer =
      loaded && inView
        ? createDust(source, cover.clientWidth, cover.clientHeight, getComputedStyle(image).objectFit, this.handOver)
        : null;
    if (!this.renderer) {
      delete cover.dataset.dust;
      return;
    }

    this.progress = 1 - this.target;
    this.renderer.draw(this.progress);
    cover.append(this.renderer.canvas);
    cover.dataset.dust = "canvas";
    void cover.offsetWidth; // Or a very short effect would end in a CSS fade.

    this.size = `${width} ${height}`;
    if (typeof ResizeObserver !== "undefined") {
      this.sizes = new ResizeObserver(this.resized);
      this.sizes.observe(cover);
    }
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (time: number) => {
    const seconds = Math.max(time - this.lastTime, 0) / 1000 / this.slowdown;
    this.lastTime = Math.max(time, this.lastTime);
    this.progress += (this.target - this.progress) * (1 - Math.exp(-webglSpeed.panel * seconds));
    if (Math.abs(this.target - this.progress) <= CLOSE_ENOUGH) {
      this.finish();
      return;
    }
    this.renderer?.draw(this.progress);
    this.frame = requestAnimationFrame(this.tick);
  };

  private finish() {
    if (this.target === 1) this.cover.dataset.dust = "gone";
    else delete this.cover.dataset.dust;
    this.free();
  }

  /** The canvas no longer fits the picture, so go to the end. */
  private resized = () => {
    const { width, height } = this.cover.getBoundingClientRect();
    if (`${width} ${height}` !== this.size) this.finish();
  };

  /** The CSS fades what is left. Also runs when the browser takes the context away. */
  private handOver = () => {
    const { cover } = this;
    const left = 1 - this.progress;
    this.free();
    cover.style.transition = "none";
    cover.style.opacity = String(left);
    cover.style.visibility = "visible"; // Or it would hide before it can fade.
    delete cover.dataset.dust;
    void cover.offsetWidth; // Makes the browser take the start of the fade.
    cover.style.transition = "";
    cover.style.opacity = "";
    cover.style.visibility = "";
  };

  private free() {
    cancelAnimationFrame(this.frame);
    this.sizes?.disconnect();
    this.sizes = undefined;
    this.renderer?.destroy();
    this.renderer = null;
  }
}
