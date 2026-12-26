// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { checkFiles, fitsAccept } from "./check.ts";
import { FileUpload, type FileUploadProps, type UploadFile } from "./file-upload.tsx";
import { formatSize, LABELS } from "./labels.ts";
import { nextRows } from "./use-rows.ts";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let page: HTMLElement;
let root: Root;
beforeEach(() => {
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
});

const show = (element: ReactElement) => act(() => root.render(element));
const find = <E extends HTMLElement = HTMLElement>(selector: string) => {
  const found = page.querySelector<E>(selector);
  assert.ok(found, selector);
  return found;
};

const none = () => {};
const Field = (props: Partial<FileUploadProps>) => <FileUpload label="Photos" files={[]} onAdd={none} onRemove={none} {...(props as object)} />;
const make = (name: string, type = "", size = 10) => new File([new Uint8Array(size)], name, { type });
const up = (id: string, progress = 0.5): UploadFile => ({ id, name: `${id}.png`, size: 2_400_000, status: "uploading", progress });
const input = () => find<HTMLInputElement>("input");
const choose = (...files: File[]) => act(() => {
  Object.defineProperty(input(), "files", { value: files, configurable: true });
  input().dispatchEvent(new Event("change", { bubbles: true }));
});
const drag = (type: string, files: File[], target: EventTarget = find(".file-upload-area")) => {
  const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), { dataTransfer: { types: ["Files"], files, items: [], dropEffect: "" } });
  act(() => void target.dispatchEvent(event));
  return event;
};
const names = () => [...page.querySelectorAll(".file-upload-item:not([data-state=leaves]) .file-upload-name")].map((name) => name.textContent);

test("the input has the label and the instruction as its name, and the hint as its description", () => {
  show(<Field hint="PNG only" required />);
  const text = (attribute: string) => input().getAttribute(attribute)?.split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
  assert.match(text("aria-labelledby") ?? "", /^Photos \* Choose a file or drop it here$/);
  assert.equal(text("aria-describedby"), "PNG only");
  assert.equal(input().required, true);
  show(<Field required files={[up("a")]} />);
  assert.equal(input().required, false, "it has a file, although the input is empty");
});

test("only files that fit are added, and the others are named with the reason", () => {
  const added: string[] = [];
  show(<Field multiple maxFiles={2} accept="image/*" maxSize={100} onAdd={(files) => added.push(...files.map((file) => file.name))} />);
  choose(make("a.png", "image/png"), make("b.exe", "application/x-msdownload"), make("c.png", "image/png", 101), make("d.png", "image/png"), make("e.png", "image/png"));
  assert.deepEqual(added, ["a.png", "d.png"]);
  const words = find("[role=alert]").textContent ?? "";
  for (const part of ["b.exe (wrong type)", "c.png (larger than 100 bytes)", "e.png (only 2 files fit)"]) assert.ok(words.includes(part), words);
  assert.equal(input().getAttribute("aria-invalid"), "true");
  choose(make("f.png", "image/png"));
  assert.equal(input().getAttribute("aria-invalid"), null, "the next choice clears it");
});

test("without multiple there is always room for one, which takes the place of the old one", () => {
  let added: File[] = [];
  show(<Field files={[up("old")]} onAdd={(files) => { added = files; }} />);
  choose(make("a.png"), make("b.png"));
  assert.deepEqual(added.map((file) => file.name), ["a.png"]);
});

test("dropped files are added, and a drop beside the area does not leave the page", () => {
  let added = 0;
  show(<Field onAdd={(files) => { added += files.length; }} />);
  drag("dragover", []);
  assert.equal(find(".file-upload-area").dataset.over, "true");
  drag("drop", [make("a.png")]);
  assert.equal(find(".file-upload-area").dataset.over, undefined);
  assert.equal(added, 1);
  assert.equal(drag("drop", [make("b.png")], document.body).defaultPrevented, true);
  show(<Field disabled onAdd={() => { added++; }} />);
  assert.equal(drag("drop", [make("c.png")]).defaultPrevented, true);
  assert.equal(added, 1);
});

test("accept is read as the browser reads it, and an unknown type is left to the server", () => {
  assert.equal(fitsAccept({ name: "A.PDF", type: "" }, ".pdf, image/*"), true);
  assert.equal(fitsAccept({ name: "a.png", type: "image/png" }, ".pdf,image/*"), true);
  assert.equal(fitsAccept({ name: "a.mov", type: "video/quicktime" }, ".pdf,image/*"), false);
  assert.equal(fitsAccept({ name: "a.heic", type: "" }, "image/*"), true);
  const folder = make("Holiday");
  assert.equal(checkFiles([folder], new Set([folder]), { room: 1 }).rejected[0]?.reason, "folder");
});

test("a result is announced once, and progress is not", () => {
  show(<Field multiple files={[up("a"), up("b")]} />);
  const said = () => [...page.querySelectorAll(":scope > div > [role]:not(ul)")].map((region) => region.textContent).filter(Boolean);
  assert.deepEqual(said(), [], "what is there from the start is no news");
  show(<Field multiple files={[up("a", 0.9), up("b")]} />);
  assert.deepEqual(said(), []);
  show(<Field multiple files={[{ ...up("a"), status: "success", progress: undefined }, { ...up("b"), status: "danger", statusLabel: "Try again.", progress: undefined }]} onRetry={none} />);
  assert.deepEqual(said(), ["a.png uploaded", "b.png: Try again."]);
  assert.equal(page.querySelectorAll(".file-upload-fold[data-open] button").length, 1, "only the failed one has Retry");
});

test("a removed file stays at its place until it has left, and the focus goes to the next one", () => {
  let files = [up("a"), up("b"), up("c")];
  const render = () => show(<Field multiple files={files} onRemove={(id) => { files = files.filter((file) => file.id !== id); }} />);
  render();
  const button = () => [...page.querySelectorAll<HTMLElement>(".file-upload-item:not([inert]) .file-upload-remove")];
  button()[1]?.focus();
  act(() => button()[1]?.click());
  render();
  assert.deepEqual(names(), ["a.png", "c.png"]);
  assert.deepEqual([...page.querySelectorAll<HTMLElement>("li")].map((row) => row.dataset.state), ["there", "leaves", "there"]);
  assert.equal(document.activeElement?.getAttribute("aria-label"), "Remove c.png");
  // React listens to the prefixed name in jsdom.
  for (const type of ["animationend", "webkitAnimationEnd"]) {
    act(() => void page.querySelector("[data-state=leaves]")?.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { animationName: "fold-close" })));
  }
  assert.equal(page.querySelectorAll("li").length, 2);
});

test("Retry keeps the focus on its file, because the button folds away", () => {
  let again = "";
  show(<Field files={[{ id: "a", name: "a.png", size: 1, status: "danger", statusLabel: "Try again." }]} onRetry={(id) => { again = id; }} />);
  act(() => find(".file-upload-fold[data-open] button").click());
  assert.equal(again, "a");
  assert.equal(document.activeElement?.getAttribute("aria-label"), "Remove a.png");
});

test("a file that comes back does not leave", () => {
  const rows = nextRows([{ file: up("a"), state: "leaves" }], [up("a"), up("b")]);
  assert.deepEqual(rows.map((row) => row.state), ["there", "arrives"]);
});

test("sizes are short, and a long list of refused files too", () => {
  assert.deepEqual([999, 1500, 999_600, 2_400_000, 88_000_000].map((size) => formatSize(size, "en")), ["999 bytes", "1.5 kB", "1 MB", "2.4 MB", "88 MB"]);
  const words = LABELS.rejected(["a", "b", "c", "d", "e"].map((name) => ({ file: make(name), reason: "type" as const })), { maxFiles: 5 });
  assert.match(words, /c \(wrong type\) and 2 more$/);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("file-upload.css").replace(/\/\*[^]*?\*\/|@container.*/g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion", "elevation"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/status.css") + read("../shared/swap.css");
  for (const [, name] of css.matchAll(/var\((--(?!file-upload-)[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
