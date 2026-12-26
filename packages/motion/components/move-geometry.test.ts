import assert from "node:assert/strict";
import { test } from "vitest";
import { spring } from "../tokens.ts";
import { sharedAt, stepSpring, type SurfaceFrame, surfaceAt } from "./move-geometry.ts";

const near = (a: number, b: number, within = 0.01) =>
  assert.ok(Math.abs(a - b) <= within, `${a} is not near ${b}`);

/** The part of the surface that shows on screen, after the crop. */
const visible = (f: SurfaceFrame, screen: { width: number; height: number }) => ({
  x: f.x + f.cropX * f.scale,
  y: f.y,
  width: (screen.width - 2 * f.cropX) * f.scale,
  height: (screen.height - f.cropY) * f.scale,
});

const phone = { width: 400, height: 800 };
const desktop = { width: 1400, height: 900 };
const card = { x: 30, y: 200, width: 300, height: 300 };

for (const [name, screen] of Object.entries({ phone, desktop })) {
  test(`starts exactly over the card on a ${name}`, () => {
    const box = visible(surfaceAt(0, card, 16, screen), screen);
    near(box.x, card.x); near(box.y, card.y); near(box.width, 300); near(box.height, 300);
  });
  test(`fills a ${name} at the end, with no crop, scale or radius`, () => {
    const f = surfaceAt(1, card, 16, screen);
    assert.deepEqual(
      [f.x, f.y, f.scale, f.cropX, f.cropY, f.radius].map((n) => Math.abs(n)),
      [0, 0, 1, 0, 0, 0],
    );
  });
}

test("the corner radius on screen matches the card", () => {
  const f = surfaceAt(0, card, 16, desktop);
  near(f.radius * f.scale, 16);
});

test("a shared part goes from its place on the card to its place in the detail", () => {
  const inCard = { x: 50, y: 220, height: 20 };
  const inDetail = { x: 100, y: 90, height: 40 };
  const f = surfaceAt(0, card, 16, desktop);
  const at = sharedAt(0, inCard, inDetail, f);
  near(f.x + (inDetail.x + at.x) * f.scale, 50);
  near(f.y + (inDetail.y + at.y) * f.scale, 220);
  near(inDetail.height * at.scale * f.scale, 20);
  const end = sharedAt(1, inCard, inDetail, surfaceAt(1, card, 16, desktop));
  near(end.x, 0); near(end.y, 0); near(end.scale, 1);
});

const run = (seconds: number, frame: number, start = { position: 0, velocity: 0 }, target = 1) => {
  let state = start;
  let highest = 0;
  for (let t = 0; t < seconds - 1e-9; t += frame) {
    state = stepSpring(state, target, frame, spring.settle);
    highest = Math.max(highest, state.position);
  }
  return { state, highest };
};

test("the spring is 90% there at 0.27s, 99% at 0.46s, and has no visible overshoot", () => {
  near(run(0.27, 0.01).state.position, 0.9, 0.02);
  near(run(0.46, 0.01).state.position, 0.99, 0.005);
  assert.ok(run(2, 0.01).highest < 1.0005);
});

test("the motion is the same at 60 Hz and 120 Hz", () => {
  near(run(0.2, 1 / 60).state.position, run(0.2, 1 / 120).state.position, 0.001);
});

test("turning back keeps the speed, so it goes on a little before it returns", () => {
  const mid = run(0.1, 0.01).state;
  const next = stepSpring(mid, 0, 0.01, spring.settle);
  assert.ok(next.position > mid.position);
  near(run(2, 0.01, mid, 0).state.position, 0, 0.001);
});

test("a long stall ends at rest and does not explode", () => {
  near(stepSpring({ position: 0, velocity: 0 }, 1, 60, spring.settle).position, 1, 0.001);
});
