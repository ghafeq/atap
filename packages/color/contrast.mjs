/**
 * The contrast check. tokens.test.mjs uses it for our own colours, and
 * brand.mjs for every brand. Add a pair here when a token is used on a new background.
 */
import { lookUp } from "./build.mjs";

/** Red, green, blue from 0 to 255, and opacity from 0 to 1. */
function channels(path, palette) {
  const { hex } = lookUp(path, palette);
  return {
    rgb: [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
    opacity: path.includes("/Alpha/") ? Number(path.split("/")[2]) / 100 : 1,
  };
}

const over = (top, below) => ({
  rgb: top.rgb.map((c, i) => c * top.opacity + below.rgb[i] * (1 - top.opacity)),
  opacity: 1,
});

/** WCAG 2 relative luminance and contrast. */
const light = ({ rgb }) => {
  const [r, g, b] = rgb.map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

/** Linear light, 0 to 1, from and to a channel of 0 to 255. */
const linear = (c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const channel = (c) => 255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));

export function oklab([red, green, blue]) {
  const [r, g, b] = [red, green, blue].map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(channel);
}

/** 101 points along a gradient, blended in sRGB and again in OKLab. Browsers use OKLab for our oklch colours. */
function along(start, end) {
  const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
  const [from, to] = [oklab(start.rgb), oklab(end.rgb)];
  return Array.from({ length: 101 }, (_, i) => i / 100).flatMap((t) => [
    { rgb: mix(start.rgb, end.rgb, t), opacity: 1 },
    { rgb: fromOklab(mix(from, to, t)), opacity: 1 },
  ]);
}

const SURFACES = ["surface-page", "surface-shell", "surface-1", "surface-2", "surface-3", "overlay-surface"];
const SHALLOW = SURFACES.filter((s) => s !== "surface-3");
/** See-through fills. Any text can be on the first group, but only main text on the second. */
const ROWS = ["surface-hover", "surface-active"];
const FILLS = [...ROWS, "action-secondary", "action-secondary-hover", "action-secondary-active", "status-neutral-soft"];
const SELECTED = ["selection"];
const FIELD = ["input", "input-hover"];
const soft = (role) => ["", "-hover", "-active"].map((s) => `${role}-soft${s}`);
const ROLES = ["status-info", "status-success", "status-warning", "status-danger", "ai"];
const word = (role) => role.replace("status-", "");

/** [tokens in front, backgrounds, minimum, see-through fills that can lie on those backgrounds] */
const PAIRS = [
  [["text-primary"], SURFACES, 4.5, FILLS],
  [["text-primary", "text-secondary"], [...SURFACES, ...SELECTED, ...FIELD], 4.5, ROWS],
  [["text-primary"], ["highlight", ...ROLES.flatMap(soft)], 4.5],
  // The words over the glow of a payment.
  [["text-primary"], ["glow-1", "glow-2", "glow-3"], 4.5],
  // The words of a shimmer Button.
  [["text-primary"], [1, 2, 3, 4, 5, 6].map((n) => `shimmer-${n}`), 4.5],
  // A placeholder becomes text-secondary under the pointer, so not on input-hover.
  [["text-tertiary"], [...SHALLOW, "input"], 4.5],
  [["text-brand", "link", "link-hover", "link-visited"], SURFACES, 4.5, ROWS],
  // A link in a neutral Alert.
  [["link", "link-hover"], SURFACES, 4.5, ["status-neutral-soft"]],
  [["text-selected"], SURFACES, 4.5, ROWS],
  [["text-brand"], ["brand-soft"], 4.5],
  ...ROLES.map((role) => [[`text-${word(role)}`], [...SURFACES, ...soft(role)], 4.5, ROWS]),
  ...ROLES.filter((r) => r !== "ai").map((role) => [[`text-${word(role)}-strong`], [...SURFACES, ...soft(role)], 4.5, ROWS]),
  [["text-on-brand"], ["action-primary", "action-primary-hover", "action-primary-active", "brand-solid"], 4.5],
  [["text-on-color"], [
    "action-danger", "action-danger-hover", "action-danger-active",
    "status-info-solid", "status-success-solid", "status-danger-solid",
    "ai-solid", "ai-solid-hover", "ai-solid-active",
  ], 4.5],
  [["text-on-warning"], ["status-warning-solid"], 4.5],
  [["inverse-text", "inverse-link", "inverse-link-hover"], ["inverse-surface"], 4.5],
  [["control-mark"], ["control-checked", "control-checked-hover"], 4.5],
  [["code-comment", "code-keyword", "code-string", "code-number", "code-function", "code-type", "text-primary"],
    ["code-surface", "code-added", "code-removed"], 4.5],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [[`tag-${n}-text`], [`tag-${n}`], 4.5]),

  [["icon-primary"], SURFACES, 3, FILLS],
  [["icon-primary", "icon-secondary"], [...SURFACES, ...SELECTED], 3, ROWS],
  ...ROLES.map((role) => [[`border-${word(role)}`], [...SURFACES, ...soft(role)], 3]),
  // On a warning fill under the pointer, an icon has the colour of the text, as in Button. Orange 50 is too weak there.
  ...ROLES.map((role) => [[`icon-${word(role)}`], [...SURFACES, ...(role === "status-warning" ? ["status-warning-soft"] : soft(role))], 3]),
  // A field under the pointer always has the hover edge.
  [["border-strong"], [...SURFACES, "input"], 3],
  [["border-strong-hover"], [...SURFACES, ...FIELD], 3],
  [["border-info", "border-success", "border-warning", "border-danger", "border-ai"], FIELD, 3],
  [["border-brand", "border-selected", "control-checked", "control-checked-hover"], SURFACES, 3, ROWS],
  [["border-selected"], SELECTED, 3],
  [["focus"], [...SURFACES, ...SELECTED, ...FIELD], 3, FILLS],
  [["focus-inverse"], ["inverse-surface"], 3],
  [["loading-bar"], ["loading-track", ...SURFACES], 3],
  [[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `chart-${n}`), SHALLOW, 3],
  [["chart-axis"], SURFACES, 3],
];

/** What can lie on each gradient: [gradient, tokens in front, minimum, see-through fills between them]. */
const GRADIENTS = [
  ["brand-soft", ["text-primary", "text-secondary"], 4.5],
  // A ghost button in a brand Card.
  ["brand-soft", ["text-brand"], 4.5, ["surface-hover", "surface-active"]],
  ["brand-solid", ["text-on-brand"], 4.5],
  ["ai-soft", ["text-primary", "text-secondary", "text-ai"], 4.5],
  ["ai-solid", ["text-on-color"], 4.5],
  ["brand-soft", ["focus"], 3],
  ["ai-soft", ["focus", "icon-ai"], 3],
];

/** What can lie on the washes. They blend with each other and with both ends of `brand-soft`. */
const WASH = [
  [["text-primary", "text-secondary"], 4.5],
  [["text-brand"], 4.5, ["surface-hover", "surface-active"]],
  [["focus"], 3],
];

/** What can lie on glass: [tokens in front, minimum, see-through fills between them]. Any part of the page can pass under it. */
const GLASS = [
  [["text-primary"], 4.5, FILLS],
  [["text-secondary"], 4.5],
  [["focus"], 3],
];

const CODE = ["comment", "keyword", "string", "number", "function", "type"].map((part) => `code-${part}`);

/** Every pair that is too weak in one theme, in words. An empty list is a pass. */
export function weakPairs(tokens, palette, theme) {
  const token = (name) => {
    if (!tokens[`color-${name}`]) throw new Error(`color-${name} does not exist`);
    return channels(tokens[`color-${name}`][theme], palette);
  };
  const weak = [];
  const need = (front, back, label, minimum) => {
    const value = contrast(token(front), back);
    if (value < minimum) weak.push(`${front} on ${label}, ${theme}: ${value.toFixed(2)}, needs ${minimum}`);
  };

  for (const [fronts, backs, minimum, fills = []] of PAIRS) {
    for (const back of backs) {
      const solid = token(back);
      if (solid.opacity !== 1) {
        weak.push(`${back}, ${theme}: must not be see-through`);
        continue;
      }
      const versions = [[back, solid]];
      if (SURFACES.includes(back)) {
        for (const fill of fills) versions.push([`${fill} on ${back}`, over(token(fill), solid)]);
      }
      for (const [label, colour] of versions) for (const front of fronts) need(front, colour, label, minimum);
    }
  }

  for (const [name, fronts, minimum, fills = []] of GRADIENTS) {
    const ends = ["start", "end"].map((end) => token(`gradient-${name}-${end}`));
    if (ends.some((end) => end.opacity !== 1)) {
      weak.push(`gradient-${name}, ${theme}: must not be see-through`);
      continue;
    }
    const plain = along(...ends);
    const points = [...plain, ...fills.flatMap((fill) => plain.map((point) => over(token(fill), point)))];
    for (const front of fronts) {
      const value = Math.min(...points.map((point) => contrast(token(front), point)));
      if (value < minimum) weak.push(`${front} on gradient-${name}, ${theme}: ${value.toFixed(2)} at its weakest point, needs ${minimum}`);
    }
  }

  const [first, second, ...ends] = ["wash-1", "wash-2", "gradient-brand-soft-start", "gradient-brand-soft-end"].map(token);
  const washed = [along(first, second), ...ends.flatMap((end) => [along(first, end), along(second, end)])].flat();
  for (const [fronts, minimum, fills = []] of WASH) {
    const points = [...washed, ...fills.flatMap((fill) => washed.map((point) => over(token(fill), point)))];
    for (const front of fronts) {
      const value = Math.min(...points.map((point) => contrast(token(front), point)));
      if (value < minimum) weak.push(`${front} on the washes, ${theme}: ${value.toFixed(2)} at its weakest point, needs ${minimum}`);
    }
  }

  // The blur mixes what is below, so black and white are the worst that can be there.
  for (const below of ["Base/Black", "Base/White"]) {
    const glass = over(token("glass-surface"), channels(below, palette));
    for (const [fronts, minimum, fills = []] of GLASS) {
      const versions = [[`glass over ${below}`, glass], ...fills.map((fill) => [`${fill} on glass over ${below}`, over(token(fill), glass)])];
      for (const [label, colour] of versions) for (const front of fronts) need(front, colour, label, minimum);
    }
  }

  const line = over(token("code-line-highlight"), token("code-surface"));
  for (const part of CODE) need(part, line, "a marked line of code", 4.5);

  for (const surface of SURFACES) {
    const below = token(surface);
    for (const fill of [...FILLS, "surface-disabled", "loading-skeleton", "loading-track"]) {
      const value = contrast(over(token(fill), below), below);
      // Ours: about the weakest step that still showed when we looked at it on screen.
      if (value < 1.1) weak.push(`${fill} cannot be seen on ${surface}, ${theme}: ${value.toFixed(2)}`);
    }
  }
  return weak;
}
