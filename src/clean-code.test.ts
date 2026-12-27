import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { expect, test } from "vitest";

/** The rules of the skill atap-clean-code that a machine can check. */

const root = resolve(import.meta.dirname, "..");
const files = ["app", "src"]
  .flatMap((folder) => readdirSync(join(root, folder), { recursive: true, encoding: "utf8" }).map((file) => join(root, folder, file)))
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => ({ path: relative(root, file), text: readFileSync(file, "utf8") }));

const linesWith = (pattern: RegExp) =>
  files.flatMap(({ path, text }) => text.split("\n").flatMap((line, index) => (pattern.test(line) ? [`${path}:${index + 1} ${line.trim()}`] : [])));

/** From the bottom up. A layer uses only itself and what is below it. */
const layers = [["src/data", "src/lib"], ["src/service"], ["src/state"], ["src/patterns"], ["app"]];
const layerOf = (path: string) => layers.findIndex((folders) => folders.some((folder) => path.startsWith(`${folder}/`)));

test("a layer imports only from itself and from below. Types are free to cross", () => {
  const wrong = files.flatMap(({ path, text }) =>
    [...text.matchAll(/^(?:import|export)(?! type\b)[^;]*?"((?:\.|@\/)[^"]+)";/gm)].flatMap(([, from = ""]) => {
      const target = from.startsWith("@/") ? from.replace("@/", "src/") : relative(root, resolve(root, path, "..", from));
      return layerOf(target) > layerOf(path) ? [`${path} imports ${target}`] : [];
    }));
  expect(files.length).toBeGreaterThan(50);
  expect(wrong).toEqual([]);
});

test("there is no commented-out code", () => {
  expect(linesWith(/^\s*\/\/\s*(?:[\w-]+=["{]|(?:const|let|import|export|return)\s.*[;{(]$|<\/?[A-Z]\w*[\s/>])/)).toEqual([]);
});

test("there is no `any`, no silenced error and no console", () => {
  expect(linesWith(/(?::|\bas|<)\s*any\b|@ts-(?:ignore|expect-error|nocheck)|\bconsole\./)).toEqual([]);
});
