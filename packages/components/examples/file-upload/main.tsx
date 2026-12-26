import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { FileUpload, type UploadFile } from "../../file-upload/file-upload.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "./file-upload-example.css";

const MB = 1_000_000;
const ENDS = ["success", "warning", "danger"] as const;
type End = (typeof ENDS)[number];

/** Only plays an upload. No file leaves the browser. */
function useUploads(start: UploadFile[], end: End = "success", known = true) {
  const [files, setFiles] = useState(start);
  const next = useRef(0);
  const how = useRef({ end, known });
  useEffect(() => { how.current = { end, known }; });
  const busy = files.some((file) => file.status === "uploading");
  useEffect(() => {
    if (!busy) return;
    const time = setInterval(() => setFiles((all) => all.map((file): UploadFile => {
      if (file.status !== "uploading") return file;
      const { id, name, size, progress = 0 } = file;
      const done = progress + 0.04 + Math.random() * 0.08;
      if (how.current.end === "danger" && done > 0.6) return { id, name, size, status: "danger", statusLabel: "The connection was lost. Try again." };
      if (done < 1) return { ...file, progress: done };
      return how.current.end === "warning" ? { id, name, size, status: "warning", statusLabel: "Uploaded, but the picture is blurry." } : { id, name, size, status: "success" };
    })), 200);
    return () => clearInterval(time);
  }, [busy]);
  const add = (chosen: { name: string; size: number }[], replace: boolean) =>
    setFiles((all) => [...(replace ? [] : all), ...chosen.map(({ name, size }): UploadFile => ({ id: `new-${next.current++}`, name, size, status: "uploading", progress: 0 }))]);
  return {
    files: known ? files : files.map((file): UploadFile => (file.status === "uploading" ? { ...file, progress: undefined } : file)),
    add,
    onRemove: (id: string) => setFiles((all) => all.filter((file) => file.id !== id)),
    onRetry: (id: string) => setFiles((all) => all.map((file): UploadFile => (file.id === id ? { id, name: file.name, size: file.size, status: "uploading", progress: 0 } : file))),
  };
}

const SAMPLES = [{ name: "brand-guide.pdf", size: 2.4 * MB }, { name: "kitchen.jpg", size: 4.1 * MB }, { name: "invoice-may.pdf", size: 180_000 }];

function Playground() {
  const [s, setS] = useState({ label: "Photos and documents", hint: "PNG, JPG or PDF, up to 10 MB", end: "success" as End, multiple: true, known: true, disabled: false, required: false, status: "" as "" | End });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const { add, ...list } = useUploads([], s.end, s.known);
  const count = useRef(0);
  const props = [`label=${JSON.stringify(s.label)}`, s.hint && `hint=${JSON.stringify(s.hint)}`, s.multiple && "multiple", s.multiple && "maxFiles={5}", 'accept="image/png,image/jpeg,.pdf"', "maxSize={10_000_000}", s.required && "required", s.disabled && "disabled", "files={files}", "onAdd={upload}", "onRemove={remove}", "onRetry={retry}"].filter(Boolean);
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage upload-stage" id="stage">
          <FileUpload
            {...list}
            {...{ label: s.label, hint: s.hint, multiple: s.multiple, disabled: s.disabled, required: s.required }}
            maxFiles={5}
            accept="image/png,image/jpeg,.pdf"
            maxSize={10 * MB}
            onAdd={(files) => add(files, !s.multiple)}
            status={s.status || undefined}
            statusLabel={{ "": undefined, danger: "Add at least one photo.", warning: "More photos help us decide faster.", success: "That is all we need." }[s.status]}
          />
          <Button leadingIcon="plus" onClick={() => { const file = SAMPLES[count.current++ % SAMPLES.length]; if (file) add([file], !s.multiple); }}>Add a sample file</Button>
        </div>
        <pre className="code font-code"><code>{`<FileUpload\n  ${props.join("\n  ")}\n/>`}</code></pre>
        <p className="quiet font-body-small">This page only plays an upload. Your files never leave the browser.</p>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="How an upload ends" value={s.end} options={ENDS} onChange={(end) => set({ end })} />
        <Choice label="Status of the field" value={s.status} options={ENDS as readonly ("" | End)[]} none="None" onChange={(status) => set({ status })} />
        <Words label="Label" value={s.label} onChange={(label) => set({ label })} />
        <Words label="Hint" value={s.hint} onChange={(hint) => set({ hint })} />
        <div className="switches">
          <Switch label="Several files" on={s.multiple} onChange={(multiple) => set({ multiple })} />
          <Switch label="Known progress" on={s.known} onChange={(known) => set({ known })} />
          <Switch label="Required" on={s.required} onChange={(required) => set({ required })} />
          <Switch label="Disabled" on={s.disabled} onChange={(disabled) => set({ disabled })} />
        </div>
      </form>
    </div>
  );
}

const STATES: UploadFile[] = [
  { id: "a", name: "kitchen.jpg", size: 4.1 * MB, status: "uploading", progress: 0.45 },
  { id: "b", name: "video-of-the-water-damage-in-the-kitchen-and-the-hall-2026-12-25.mov", size: 88 * MB, status: "uploading" },
  { id: "c", name: "brand-guide.pdf", size: 2.4 * MB, status: "success" },
  { id: "d", name: "receipt.png", size: 640_000, status: "warning", statusLabel: "Uploaded, but the picture is blurry." },
  { id: "e", name: "invoice-may.pdf", size: 180_000, status: "danger", statusLabel: "The connection was lost. Try again." },
];
const none = () => {};

function One() {
  const { add, ...list } = useUploads([{ id: "old", name: "passport.jpg", size: 1.2 * MB, status: "success" }]);
  return <FileUpload {...list} label="Copy of your passport" hint="PNG or JPG. A new file takes the place of the old one." accept="image/*" onAdd={(files) => add(files, true)} />;
}

function Sample() {
  return (
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack>
          <h1 className="font-heading-xlarge">File Upload</h1>
          <PageSettings />
          <Playground />
        </Stack>
        <Section title="A. Every state of a file" note="Uploading, uploading without a known progress, done, done with a warning, and failed with Retry.">
          <div className="upload-one" id="states"><FileUpload label="Files of your claim" multiple files={STATES} onAdd={none} onRemove={none} onRetry={none} /></div>
        </Section>
        <Section title="B. One file" note="Without multiple, a new file takes the place of the old one.">
          <div className="upload-one" id="one"><One /></div>
        </Section>
        <Section title="C. States of the field" note="An error, and disabled.">
          <div className="upload-two" id="field">
            <FileUpload label="Photos of the damage" hint="PNG or JPG, up to 10 MB" multiple required files={[]} onAdd={none} onRemove={none} status="danger" statusLabel="Add at least one photo of the damage." />
            <FileUpload label="Photos of the damage" hint="PNG or JPG, up to 10 MB" multiple disabled files={STATES.slice(2, 3)} onAdd={none} onRemove={none} />
          </div>
        </Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Sample />);
