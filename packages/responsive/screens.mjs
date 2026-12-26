/**
 * The only place that holds the screen widths. Every package that changes with the screen builds from it.
 * Change screens.json, then run `npm run build` in typography, spacing, sizing and layout.
 * CSS variables do not work in media queries, so the build writes the widths into the CSS.
 */
import { readFileSync } from "node:fs";

export const screens = JSON.parse(readFileSync(new URL("screens.json", import.meta.url), "utf8"));

/** From small to large. `base` has no width, because it is every screen. */
export const SCREENS = ["base", ...Object.keys(screens)];

/** The value on a screen. A screen with no value of its own uses the smaller screen's. */
export function on(screen, values) {
  const upTo = SCREENS.slice(0, SCREENS.indexOf(screen) + 1);
  return upTo.map((name) => values[name]).findLast((value) => value !== undefined);
}

/** `(min-width: 48rem)`, for a media query. */
export const from = (screen) => `(min-width: ${screens[screen].from})`;

/** A large screen with a mouse or trackpad. Only text and control sizes use it. */
export const MOUSE = `${from("large")} and (pointer: fine)`;

export const rem = (px) => (px === 0 ? "0" : `${px / 16}rem`);

/**
 * CSS for `:root` on every screen. `linesFor(screen)` gives the declarations.
 * Screens with no lines are left out.
 */
export function rootCss(linesFor) {
  return SCREENS.flatMap((screen) => {
    const lines = linesFor(screen);
    if (!lines.length) return [];
    if (screen === "base") return [`:root {\n${lines.map((l) => `  ${l}`).join("\n")}\n}\n`];
    return [`@media ${from(screen)} {\n  :root {\n${lines.map((l) => `    ${l}`).join("\n")}\n  }\n}\n`];
  }).join("\n");
}
