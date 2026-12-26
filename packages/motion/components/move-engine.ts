import { spring } from "../tokens.ts";
import {
  type Anchor,
  type Box,
  sharedAt,
  type SpringState,
  stepSpring,
  surfaceAt,
} from "./move-geometry.ts";
import { prefersReducedMotion, timeScale } from "./page-settings.ts";

export interface MoveElements {
  /** Holds the card's place in the page. */
  readonly slot: HTMLElement;
  /** Wraps the real card. */
  readonly card: HTMLElement;
  /** Fills the screen. Holds the detail and the copy. */
  readonly surface: HTMLElement;
  readonly detail: HTMLElement;
  /** An empty box for a copy of the card, which fades out on the surface. */
  readonly copy: HTMLElement;
}

interface SharedPart {
  readonly element: HTMLElement;
  readonly source: HTMLElement;
  readonly rightToLeft: boolean;
  inCard: Anchor;
  inDetail: Anchor;
}

/** Closer than this, in pixels, nobody can see the difference. */
const CLOSE_ENOUGH = 0.5;

/**
 * Draws the way between card and detail. It is told where to go and never
 * decides it. It writes to the elements directly, so React does not render
 * on every frame.
 */
export class MoveEngine {
  private mode: "rest" | "spring" | "fade" = "rest";
  private elements: MoveElements | null = null;
  private state: SpringState = { position: 0, velocity: 0 };
  private target = 0;
  private frame = 0;
  private lastTime = 0;
  private slowdown = 1;
  private fade = 0;
  private shared: SharedPart[] = [];
  private cardBox: Box = { x: 0, y: 0, width: 0, height: 0 };
  private onClosed: () => void = () => {};

  change(elements: MoveElements, open: boolean, animate: boolean, onClosed: () => void) {
    this.elements = elements;
    this.onClosed = onClosed;
    this.target = open ? 1 : 0;
    this.slowdown = timeScale(elements.slot);

    if (this.mode === "spring") {
      // Only the target changes. Position and speed carry on.
      this.showContent(open);
    } else if (this.mode === "fade") {
      this.runFade(open);
    } else if (!animate || this.slowdown === 0) {
      if (!open) onClosed();
    } else if (prefersReducedMotion(elements.slot) || !isInView(cardRoot(elements))) {
      this.startFade(open);
    } else {
      this.startSpring(open);
    }
  }

  /** Stops everything. Safe to call at any time. */
  stop() {
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.measure);
    this.fade++;
    if (this.elements) this.clear(this.elements);
    this.mode = "rest";
    this.elements = null;
  }

  private startSpring(open: boolean) {
    if (!this.elements) return;
    const { surface, copy } = this.elements;
    this.mode = "spring";
    this.state = { position: open ? 0 : 1, velocity: 0 };
    // No transitions while setting up, or the start values would fade in too.
    surface.dataset.motion = "start";
    copy.replaceChildren(copyOf(cardRoot(this.elements)));
    this.findParts();
    this.measure();
    this.showContent(!open);
    void surface.offsetWidth; // Makes the browser take the start of the fades.
    surface.dataset.motion = "spring";
    this.showContent(open);

    window.addEventListener("resize", this.measure);
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (time: number) => {
    if (!this.elements) return;
    const passed = Math.max(time - this.lastTime, 0) / 1000;
    const seconds = this.slowdown > 0 ? passed / this.slowdown : Number.POSITIVE_INFINITY;
    this.lastTime = Math.max(time, this.lastTime);
    this.state = stepSpring(this.state, this.target, seconds, spring.settle);

    const { offsetWidth, offsetHeight } = this.elements.surface;
    const left = Math.abs(this.target - this.state.position) * Math.max(offsetWidth, offsetHeight);
    const speed = Math.abs(this.state.velocity) * Math.max(offsetWidth, offsetHeight);
    // The second test asks: would it still move that far in a tenth of a second?
    if (left < CLOSE_ENOUGH && speed / 10 < CLOSE_ENOUGH) {
      this.finish();
      return;
    }
    this.draw();
    this.frame = requestAnimationFrame(this.tick);
  };

  private finish() {
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.measure);
    this.mode = "rest";
    if (!this.elements) return;
    if (this.target === 1) {
      this.clear(this.elements);
    } else {
      // React removes the surface now. Clearing it first could show the detail
      // at full size for one frame.
      delete this.elements.slot.dataset.motion;
      this.onClosed();
    }
  }

  private clear({ slot, surface, copy, detail }: MoveElements) {
    for (const element of [slot, surface]) delete element.dataset.motion;
    delete surface.dataset.content;
    delete surface.dataset.shown;
    surface.style.transform = "";
    surface.style.clipPath = "";
    copy.replaceChildren();
    copy.removeAttribute("style");
    for (const part of detail.querySelectorAll<HTMLElement>("[data-move-fades]")) {
      delete part.dataset.moveFades;
    }
    for (const { element } of this.shared) {
      delete element.dataset.moveTravels;
      element.style.transform = "";
      element.style.transformOrigin = "";
    }
    this.shared = [];
  }

  private showContent(open: boolean) {
    if (this.elements) this.elements.surface.dataset.content = open ? "detail" : "card";
  }

  /** Sorts the detail into parts that travel and parts that fade. */
  private findParts() {
    if (!this.elements) return;
    const { slot, card, surface, detail, copy } = this.elements;
    const sources = new Map(
      sharedIn(card, slot).map((element) => [element.dataset.moveShared, element]),
    );
    this.shared = [];
    for (const element of sharedIn(detail, surface)) {
      const source = sources.get(element.dataset.moveShared);
      if (!source) continue;
      sources.delete(element.dataset.moveShared);
      const none = { x: 0, y: 0, height: 0 };
      element.dataset.moveTravels = "";
      this.shared.push({
        element,
        source,
        rightToLeft: getComputedStyle(element).direction === "rtl",
        inCard: none,
        inDetail: none,
      });
      // The part on the surface stands in for the one on the copy.
      for (const double of copy.querySelectorAll<HTMLElement>("[data-move-shared]")) {
        if (double.dataset.moveShared === element.dataset.moveShared) {
          double.style.visibility = "hidden";
        }
      }
    }

    const travelling = this.shared.map((part) => part.element);
    const markFading = (element: Element) => {
      if (travelling.includes(element as HTMLElement)) return;
      if (travelling.some((part) => element.contains(part))) {
        for (const child of element.children) markFading(child);
      } else {
        (element as HTMLElement).dataset.moveFades = "";
      }
    };
    // The outer element of the detail is the surface itself, so it never fades.
    for (const outer of detail.children) {
      if (outer.childElementCount === 0) markFading(outer);
      else for (const child of outer.children) markFading(child);
    }
  }

  /** Reads all resting places. Runs at the start and when the window changes size. */
  private measure = () => {
    if (!this.elements) return;
    const { surface } = this.elements;
    surface.style.transform = "";
    for (const { element } of this.shared) element.style.transform = "";

    const card = cardRoot(this.elements).getBoundingClientRect();
    const screen = surface.getBoundingClientRect();
    for (const part of this.shared) {
      part.inCard = anchorOf(part.source.getBoundingClientRect(), card, part.rightToLeft);
      part.inDetail = anchorOf(part.element.getBoundingClientRect(), screen, part.rightToLeft);
    }
    this.draw();
  };

  private draw() {
    if (!this.elements) return;
    const { surface, copy } = this.elements;
    const root = cardRoot(this.elements);
    // Read the card on every frame. The page may scroll while the card returns.
    const { x, y, width, height } = root.getBoundingClientRect();
    if (width > 0 && height > 0) this.cardBox = { x, y, width, height };
    const card = this.cardBox;
    const cardWidth = root.offsetWidth || card.width;
    const cardHeight = root.offsetHeight || card.height;
    const screen = { width: surface.offsetWidth || 1, height: surface.offsetHeight || 1 };
    const { position } = this.state;
    const now = surfaceAt(position, card, radiusOf(root), screen);

    surface.style.transform = `translate(${now.x}px, ${now.y}px) scale(${now.scale})`;
    surface.style.clipPath = `inset(0 ${now.cropX}px ${now.cropY}px round ${now.radius}px)`;
    copy.style.width = `${cardWidth}px`;
    copy.style.height = `${cardHeight}px`;
    copy.style.transform = `translate(${now.cropX}px) scale(${now.width / cardWidth / now.scale})`;

    for (const { element, inCard, inDetail, rightToLeft } of this.shared) {
      if (inDetail.height === 0) continue;
      const onScreen = { x: card.x + inCard.x, y: card.y + inCard.y, height: inCard.height };
      const part = sharedAt(position, onScreen, inDetail, now);
      element.style.transformOrigin = rightToLeft ? "100% 0" : "0 0";
      element.style.transform = `translate(${part.x}px, ${part.y}px) scale(${part.scale})`;
    }
  }

  private startFade(open: boolean) {
    if (!this.elements) return;
    const { slot, surface } = this.elements;
    this.mode = "fade";
    slot.dataset.motion = "fade";
    surface.dataset.motion = "start";
    surface.dataset.shown = String(!open);
    void surface.offsetWidth; // Makes the browser take the start of the fade.
    surface.dataset.motion = "fade";
    this.runFade(open);
  }

  private runFade(open: boolean) {
    if (!this.elements) return;
    const { surface } = this.elements;
    surface.dataset.shown = String(open);
    const turn = ++this.fade;
    const running = surface.getAnimations?.().map((animation) => animation.finished) ?? [];
    void Promise.allSettled(running).then(() => {
      if (turn === this.fade) this.finish();
    });
  }
}

const cardRoot = ({ card }: MoveElements): HTMLElement =>
  card.firstElementChild instanceof HTMLElement ? card.firstElementChild : card;

/** Shared parts that belong to this Move, not to another Move inside it. */
const sharedIn = (container: HTMLElement, owner: HTMLElement): HTMLElement[] =>
  [...container.querySelectorAll<HTMLElement>("[data-move-shared]")].filter(
    (part) => part.closest(".motion-move, .motion-move-surface") === owner,
  );

function copyOf(card: HTMLElement): HTMLElement {
  const copy = card.cloneNode(true) as HTMLElement;
  for (const element of [copy, ...copy.querySelectorAll("*")]) {
    // Two of the same id break labels. Two of the same name uncheck radios.
    element.removeAttribute("id");
    element.removeAttribute("name");
  }
  return copy;
}

const anchorOf = (part: DOMRect, from: DOMRect, rightToLeft: boolean): Anchor => ({
  x: (rightToLeft ? part.right : part.left) - from.left,
  y: part.top - from.top,
  height: part.height,
});

function radiusOf(element: HTMLElement): number {
  const radius = getComputedStyle(element).borderTopLeftRadius;
  const size = Number.parseFloat(radius) || 0;
  return radius.includes("%") ? (size / 100) * element.offsetWidth : size;
}

function isInView(element: HTMLElement): boolean {
  const { top, right, bottom, left, width, height } = element.getBoundingClientRect();
  return (
    width > 0 && height > 0 && bottom > 0 && right > 0 && top < innerHeight && left < innerWidth
  );
}
