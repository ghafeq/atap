import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const root = resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(resolve(root, file), "utf8").replace(/\/\*[^]*?\*\//g, "");
const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".css") && !/node_modules|^examples|^shared/.test(file));
const TOKENS = ["color", "typography", "spacing", "sizing", "shape", "icon", "motion"].map((name) => readFileSync(resolve(root, `../${name}/tokens.css`), "utf8")).join("");

test("the shared styles only use tokens that exist", () => {
  for (const file of ["field-words.css", "marker.css", "status.css", "tag-shape.css"]) {
    const css = read(`shared/${file}`);
    for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(name && (TOKENS + css).includes(`${name}:`), `${file}: ${name}`);
  }
});

test("every status has the same names", () => {
  const css = read("shared/status.css");
  const names = (status: string) => [...(css.split(`[data-status="${status}"] {`)[1]?.split("}")[0] ?? "").matchAll(/(--status-[a-z-]+):/g)].map((m) => m[1]);
  assert.equal(names("info").length, 9);
  for (const status of ["success", "warning", "danger"]) assert.deepEqual(names(status), names("info"), status);
});

test("a look is always called `variant`", () => {
  for (const file of files) assert.doesNotMatch(read(file), file.startsWith("skeleton") ? /data-appearance/ : /data-(appearance|type)/, file);
});

test("no component builds again what is shared", () => {
  assert.ok(files.length > 20);
  for (const file of files) {
    const css = read(file);
    assert.doesNotMatch(css, /outline: var\(--focus-ring-width\)/, `${file}: use var(--focus-ring)`);
    assert.doesNotMatch(css, /color-status-(info|success|warning|danger)-soft/, `${file}: use shared/status.css`);
    assert.doesNotMatch(css, /\.[a-z-]+-(hint|required)\b(?<!\.field-(hint|required))/, `${file}: use shared/field-words.css`);
    assert.doesNotMatch(css, /inset 0 0 0 calc\(var\(--border-width-emphasis/, `${file}: use var(--edge-inside)`);
    assert.doesNotMatch(css, /z-index: [1-9]/, `${file}: use a layer token`);
    assert.doesNotMatch(css, /background: var\(--color-overlay-surface\)/, `${file}: use shared/overlay.css`);
    // ProgressSteps hides its words only when there is little room, so there it cannot use the class.
    if (!file.startsWith("progress-steps")) assert.doesNotMatch(css, /width: 1px;/, `${file}: use shared/visually-hidden.css`);
    assert.doesNotMatch(css, /appearance: none/, `${file}: use shared/bare.css`);
    assert.doesNotMatch(css, /list-style: none/, `${file}: use shared/bare.css`);
    assert.doesNotMatch(css, /SelectedItem/, `${file}: use shared/on.css`);
    assert.doesNotMatch(css, /height: 100dvh/, `${file}: use the class overlay-layer in shared/overlay.css`);
    assert.doesNotMatch(css, /space-page-margin\) \+ env\(/, `${file}: use the layout-edge tokens`);
    assert.doesNotMatch(css, /opacity: 0?\.\d/, `${file}: use an opacity token`);
    if (!file.startsWith("button")) assert.doesNotMatch(css, /--button-/, `${file}: these are private. Use a variant of Button`);
  }
});

test("a shared style gives way to the component, also when the build loads it later", () => {
  // Each stands on the same element as a class of a component, which changes some of what it sets.
  const MIXED = { arrive: ["arrive"], draw: ["draw"], fold: ["fold", "fold-item", "fold-side"], marker: ["marker"], press: ["press", "press-part"], swap: ["swap"], "tag-shape": ["tag-shape"], turn: ["turn"] };
  for (const [sheet, names] of Object.entries(MIXED)) {
    const css = read(`shared/${sheet}.css`);
    for (const name of names) {
      assert.ok(css.includes(`:where(.${name}) {`), `${sheet}.css: write :where(.${name})`);
      assert.doesNotMatch(css.replace(/@media[^{]*\{[^]*?\n\}/g, ""), new RegExp(`(^|\\n)\\.${name} \\{`), `${sheet}.css: write :where(.${name})`);
    }
  }
});

test("only CutOut cuts lines out of a shape", () => {
  for (const file of readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx") && !/node_modules|^examples|\.test\./.test(file))) {
    if (file !== "icon/cut-out.tsx") assert.doesNotMatch(read(file), /<mask/, `${file}: use icon/cut-out.tsx`);
  }
});

test("what uses a shared class also imports its CSS", () => {
  const CLASSES = { bare: "bare", "on-colors": "on", marker: "marker", "tag-target": "tag-shape", "overlay-layer": "overlay", overlay: "overlay" };
  for (const file of readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx") && !/node_modules|^examples|\.test\./.test(file))) {
    const code = read(file);
    assert.doesNotMatch(code, /[^e] ?(?<!bare )(select-trigger|select-part) /, `${file}: also needs the class bare`);
    for (const [name, sheet] of Object.entries(CLASSES)) {
      if (new RegExp(`["\`]([a-z- ]* )?${name}[ "\`]`).test(code.replace(/import .*/g, ""))) assert.ok(code.includes(`shared/${sheet}.css"`), `${file}: import shared/${sheet}.css for "${name}"`);
    }
  }
});

/** Movements that only one component has, so there is nothing to share. Before you add one here, read "Which motion to use" in the motion rules. */
const OWN = ["button-shimmer", "loader-spin", "otp-caret", "otp-dip-even", "otp-dip-odd", "otp-land", "otp-shake", "otp-wave", "progress-cross", "skeleton-breathe", "skeleton-sweep", "steps-fade", "steps-fold", "steps-pop"];

test("no component builds a shared motion again under its own name", () => {
  const keyframes: string[] = [];
  for (const file of files) {
    const css = read(file);
    assert.doesNotMatch(css, /@keyframes [a-z-]+ \{\s*(from|to) \{\s*opacity: 0;\s*\}\s*\}/, `${file}: use shared/fade.css`);
    assert.doesNotMatch(css, /grid-template(-rows)?: [01]fr;|grid-template: 0fr/, `${file}: use shared/fold.css`);
    assert.doesNotMatch(css, /rotate: 180deg/, `${file}: use shared/turn.css`);
    assert.doesNotMatch(css, /stroke-dashoffset/, `${file}: use shared/draw.css`);
    assert.doesNotMatch(css, /motion-scale-pop/, `${file}: use shared/swap.css`);
    assert.doesNotMatch(css, /scale var\(--motion-duration-bounce\)/, `${file}: use shared/press.css`);
    assert.doesNotMatch(css, /motion-distance-enter\) \* -1|motion-blur-swap/, `${file}: use shared/arrive.css, or Roll`);
    keyframes.push(...[...css.matchAll(/@keyframes ([a-z-]+)/g)].map(([, name]) => name ?? ""));
  }
  assert.deepEqual(keyframes.sort(), OWN);
});

test("the time of a motion is read in one way only", () => {
  const scripts = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file) && !/node_modules|^examples|\.test\./.test(file));
  assert.ok(scripts.length > 50);
  for (const file of scripts) assert.doesNotMatch(read(file), /endsWith\("ms"\)|"--motion-duration-/, `${file}: use motionTime()`);
});
