/**
 * Gets the drawings of the icons in icons.json from Lucide, and writes lucide.json.
 * Needs the internet. Run it after adding an icon or raising the version, then run `npm run build`.
 */
import { readFileSync, writeFileSync } from "node:fs";

const VERSION = "1.96.0";
const at = (name) => new URL(name, import.meta.url);
const groups = JSON.parse(readFileSync(at("icons.json"), "utf8"));
const names = [...new Set(Object.values(groups).flatMap(Object.values).map((icon) => icon.lucide))].sort();

const get = async (path) => {
  const answer = await fetch(`https://cdn.jsdelivr.net/npm/lucide-static@${VERSION}/${path}`);
  if (!answer.ok) throw new Error(`${path}: ${answer.status}. Is the name right?`);
  return answer.text();
};

const icons = Object.fromEntries(await Promise.all(names.map(async (name) => {
  const svg = await get(`icons/${name}.svg`);
  const [, inside] = svg.match(/<svg[^>]*>([^]*)<\/svg>/);
  return [name, inside.trim().replace(/\s*\n\s*/g, "")];
})));
const licence = await get("LICENSE");

writeFileSync(at("lucide.json"), `${JSON.stringify({ version: VERSION, icons }, null, 2)}\n`);
writeFileSync(at("LICENSE-lucide.txt"), licence);
console.log(`${names.length} drawings from Lucide ${VERSION}`);
