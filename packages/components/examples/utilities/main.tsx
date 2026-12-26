import { type ReactNode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { Icon } from "../../icon/icon.tsx";
import { Loader, type LoaderSize, type Status } from "../../loader/loader.tsx";
import { ProgressBar } from "../../progress-bar/progress-bar.tsx";
import { SkeletonAvatar } from "../../skeleton/skeleton-avatar.tsx";
import { SkeletonBox, type SkeletonBoxProps } from "../../skeleton/skeleton-box.tsx";
import { SkeletonGroup, type SkeletonGroupType } from "../../skeleton/skeleton-group.tsx";
import { SkeletonText, type SkeletonTextSize } from "../../skeleton/skeleton-text.tsx";
import { NumberInput } from "../../text-input/number-input.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "./utilities.css";

const SIZES = ["small", "medium", "large"] as const satisfies readonly LoaderSize[];
const TEXTS = ["heading-xlarge", "heading-large", "heading-medium", "heading-small", "body-large", "body", "body-small", "value-large", "value"] as const satisfies readonly SkeletonTextSize[];
const RADII = ["none", "detail", "button", "field", "container", "dialog", "round"] as const satisfies readonly NonNullable<SkeletonBoxProps["radius"]>[];
const AVATARS = ["16", "20", "24", "28", "32", "40", "48", "56", "64"] as const;
type AvatarSize = 16 | 20 | 24 | 28 | 32 | 40 | 48 | 56 | 64;

function Playground({ name, code, controls, children, strong }: { name: string; code: string; controls: ReactNode; children: ReactNode; strong?: boolean }) {
  return (
    <div className="playground" id={name}>
      <div className="stage-side">
        <div className="stage" data-strong={strong || undefined}>{children}</div>
        <pre className="code font-code"><code>{code}</code></pre>
      </div>
      <form className="controls" aria-label={`Controls for ${name}`} onSubmit={(event) => event.preventDefault()}>{controls}</form>
    </div>
  );
}

const tag = (name: string, props: (string | false)[]) => `<${[name, ...props.filter(Boolean)].join(" ")} />`;

const STATUSES = ["success", "warning", "danger"] as const satisfies readonly Status[];
const LOADED: Record<Status, string> = { success: "Policies loaded", warning: "Some policies are missing", danger: "Not loaded" };
const SAVED: Record<Status, string> = { success: "Saved", warning: "Saved, but check the name", danger: "Not saved" };

function LoaderSample() {
  const [size, setSize] = useState<LoaderSize>("large");
  const [label, setLabel] = useState("Loading your policies");
  const [hidden, setHidden] = useState(false);
  const [status, setStatus] = useState<Status | "">("");
  return (
    <Stack>
      <Playground name="Loader" code={tag("Loader", [`label=${JSON.stringify(label)}`, size !== "large" && `size="${size}"`, hidden && "labelHidden", status && `status="${status}" statusLabel="${LOADED[status]}"`])} controls={<>
        <Choice label="Size" value={size} options={SIZES} onChange={setSize} />
        <Words label="Words" value={label} onChange={setLabel} />
        <Choice label="Status" value={status} options={STATUSES} none="None" onChange={setStatus} />
        <div className="switches"><Switch label="Hide the words" on={hidden} onChange={setHidden} /></div>
      </>}>
        <Loader size={size} label={label} labelHidden={hidden} status={status || undefined} statusLabel={status ? LOADED[status] : ""} />
      </Playground>
      <h3 className="font-heading-small">The line is as thick as the icons</h3>
      <Row gap="large" id="lines">
        {SIZES.map((s) => (
          <Row key={s} className="font-body">
            <Icon name="search" size={s} /><Icon name="success" size={s} /><Loader size={s} label="Loading" labelHidden /><span className="quiet">{s}</span>
          </Row>
        ))}
        <Button loading loadingLabel="Saving">Save</Button>
      </Row>
      <h3 className="font-heading-small">In a button: choose how it ends, press Save, then change the name</h3>
      <SaveSample />
    </Stack>
  );
}

/** The result stays until there is something new to save. */
function SaveSample() {
  const [name, setName] = useState("My policy");
  const [ends, setEnds] = useState<Status>("success");
  const [work, setWork] = useState<"idle" | "saving" | Status>("idle");
  useEffect(() => {
    if (work !== "saving") return;
    const timer = setTimeout(() => setWork(ends), 1500);
    return () => clearTimeout(timer);
  }, [work, ends]);
  const status = work === "idle" || work === "saving" ? undefined : work;
  return (
    <Row gap="medium" id="save">
      <Words label="Name" value={name} onChange={(next) => { setName(next); setWork("idle"); }} />
      <Choice label="It ends with" value={ends} options={STATUSES} onChange={(next) => { setEnds(next); setWork("idle"); }} />
      <Button variant="primary" loading={work === "saving"} loadingLabel="Saving" status={status} statusLabel={status && SAVED[status]} onClick={() => setWork("saving")}>Save changes</Button>
    </Row>
  );
}

function SkeletonSamples() {
  const [width, setWidth] = useState("200");
  const [height, setHeight] = useState("120");
  const [radius, setRadius] = useState<(typeof RADII)[number]>("container");
  const [size, setSize] = useState<SkeletonTextSize>("body");
  const [lines, setLines] = useState("3");
  const [maxWidth, setMaxWidth] = useState("320");
  const [avatar, setAvatar] = useState<(typeof AVATARS)[number]>("40");
  const [square, setSquare] = useState(false);
  const number = (words: string) => (Number(words) > 0 ? Number(words) : undefined);
  const count = Math.min(Math.max(Math.round(Number(lines)) || 1, 1), 8);
  const prop = (name: string, words: string) => number(words) !== undefined && `${name}={${number(words)}}`;
  return (
    <Stack gap="large">
      <Playground name="SkeletonBox" code={tag("SkeletonBox", [prop("width", width), prop("height", height), radius !== "detail" && `radius="${radius}"`])} controls={<>
        <Words label="Width" value={width} onChange={setWidth} />
        <Words label="Height" value={height} onChange={setHeight} />
        <Choice label="Corners" value={radius} options={RADII} onChange={setRadius} />
      </>}>
        <SkeletonBox width={number(width)} height={number(height)} radius={radius} />
      </Playground>
      <Playground name="SkeletonText" code={tag("SkeletonText", [size !== "body" && `size="${size}"`, count > 1 && `lines={${count}}`, prop("maxWidth", maxWidth)])} controls={<>
        <Choice label="Text style" value={size} options={TEXTS} onChange={setSize} />
        <Words label="Lines, 1 to 8" value={lines} onChange={setLines} />
        <Words label="Widest" value={maxWidth} onChange={setMaxWidth} />
      </>}>
        <SkeletonText size={size} lines={count} maxWidth={number(maxWidth)} />
      </Playground>
      <Playground name="SkeletonAvatar" code={tag("SkeletonAvatar", [avatar !== "20" && `size={${avatar}}`, square && "square"])} controls={<>
        <Choice label="Size" value={avatar} options={AVATARS} onChange={setAvatar} />
        <div className="switches"><Switch label="Square" on={square} onChange={setSquare} /></div>
      </>}>
        <SkeletonAvatar size={Number(avatar) as AvatarSize} square={square} />
      </Playground>
    </Stack>
  );
}

const PEOPLE = [
  { name: "Travel insurance", text: "Covers you from the first day of your trip until you are home again, also when you change your plans." },
  { name: "Home insurance", text: "Covers your home and what is in it, with the same price for the whole first year of your policy." },
];

const cardSkeletons = PEOPLE.map(({ name }) => (
  <div key={name} className="card">
    <SkeletonAvatar size={40} square />
    <Stack gap="xsmall"><SkeletonText size="heading-small" maxWidth={140} /><SkeletonText lines={3} /></Stack>
  </div>
));

const cards = PEOPLE.map(({ name, text }) => (
  <div key={name} className="card">
    <span className="logo font-heading-small" aria-hidden="true">{name[0]}</span>
    <Stack gap="xsmall"><h3 className="font-heading-small">{name}</h3><p>{text}</p></Stack>
  </div>
));

const TYPES = [
  { id: "E1", type: "sweep", note: "The default. One soft band crosses the whole group, then rests." },
  { id: "E2", type: "breathe", note: "The whole group fades a little and comes back, as one." },
  { id: "E3", type: "still", note: "Nothing moves." },
] as const satisfies readonly { id: string; type: SkeletonGroupType; note: string }[];

function TypeSample() {
  const [loading, setLoading] = useState(true);
  return (
    <Stack gap="large">
      <Row gap="medium">
        <Button onClick={() => setLoading(!loading)}>{loading ? "Show all three" : "Load all again"}</Button>
      </Row>
      {TYPES.map(({ id, type, note }) => (
        <Stack key={id} id={id}>
          <h3 className="font-heading-small">{id} {type} <span className="quiet font-body">{note}</span></h3>
          <SkeletonGroup loading={loading} label={null} type={type} className="cards" skeleton={cardSkeletons}>{cards}</SkeletonGroup>
        </Stack>
      ))}
    </Stack>
  );
}

function SwapSample() {
  const [loading, setLoading] = useState(true);
  return (
    <Stack>
      <Row gap="medium">
        <Button onClick={() => setLoading(!loading)}>{loading ? "Show the content" : "Load again"}</Button>
        {loading && <Loader size="medium" label="Loading your policies" />}
      </Row>
      <SkeletonGroup
        loading={loading}
        label="Loading your policies"
        className="cards"
        skeleton={cardSkeletons}
      >
        {cards}
      </SkeletonGroup>
    </Stack>
  );
}

const VARIANTS = ["default", "inverse"] as const;
const RESULTS = ["none", "success", "warning", "danger"] as const;

function ProgressSample() {
  const [value, setValue] = useState(0.4);
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]>("default");
  const [result, setResult] = useState<(typeof RESULTS)[number]>("none");
  const look = variant === "inverse" ? { variant } : result === "none" ? {} : { status: result };
  const [unknown, setUnknown] = useState(false);
  const [paused, setPaused] = useState(false);
  const [files, setFiles] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setFiles((n) => Math.min(n + 1, 10)), 600);
    return () => clearInterval(timer);
  }, [running]);
  const done = files === 10;
  if (done && running) setRunning(false);
  const state = done ? "All 10 files uploaded" : `${files} of 10 files uploaded`;
  return (
    <Stack>
      <Playground name="ProgressBar" strong={variant === "inverse"} code={tag("ProgressBar", ['aria-label="Uploading files"', unknown ? "indeterminate" : `value={${value}}`, unknown && paused && "paused", ...Object.entries(look).map(([name, is]) => `${name}="${is}"`)])} controls={<>
        <NumberInput className="control" label="Value" min={0} max={1} step={0.05} value={value} onValueChange={(next) => setValue(next ?? 0)} />
        <Choice label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <Choice label="Status" value={result} options={RESULTS} onChange={setResult} />
        <div className="switches">
          <Switch label="Indeterminate" on={unknown} onChange={setUnknown} />
          <Switch label="Paused" on={paused} onChange={setPaused} disabled={!unknown} />
        </div>
      </>}>
        <ProgressBar aria-label="Uploading files" value={value} indeterminate={unknown} paused={paused} {...look} />
      </Playground>
      <h3 className="font-heading-small">With words, as in a real upload</h3>
      <Stack gap="small" className="upload">
        <p id="upload-state" className="font-numeric">{state}</p>
        <ProgressBar aria-label="Uploading files" valueText={state} value={files / 10} status={done ? "success" : undefined} />
        <Button onClick={() => { setFiles(0); setRunning(true); }} loading={running} loadingLabel="Uploading">{done ? "Upload again" : "Upload"}</Button>
      </Stack>
      <h3 className="font-heading-small">Indeterminate, as in syncing</h3>
      <SyncSample />
    </Stack>
  );
}

/** It syncs for six seconds. Pausing stops the work and the bar together. */
function SyncSample() {
  const [sync, setSync] = useState<"syncing" | "paused" | "done">("syncing");
  const [left, setLeft] = useState(6);
  useEffect(() => {
    if (sync !== "syncing") return;
    const timer = setInterval(() => setLeft((n) => Math.max(n - 1, 0)), 1000);
    return () => clearInterval(timer);
  }, [sync]);
  if (left === 0 && sync === "syncing") setSync("done");
  const words = { syncing: "Syncing your policies", paused: "Sync paused", done: "All policies are up to date" }[sync];
  const press = () => {
    if (sync === "done") setLeft(6);
    setSync(sync === "syncing" ? "paused" : "syncing");
  };
  return (
    <Stack gap="small" className="upload" id="sync">
      <p role="status">{words}</p>
      <ProgressBar aria-label="Syncing your policies" value={1} indeterminate={sync !== "done"} paused={sync === "paused"} status={sync === "done" ? "success" : undefined} />
      <Button onClick={press}>{{ syncing: "Pause", paused: "Continue", done: "Sync again" }[sync]}</Button>
    </Stack>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(
  <Container as="main" className="page">
    <Stack gap="section">
      <Stack>
        <h1 className="font-heading-xlarge">Loading utilities</h1>
        <PageSettings />
      </Stack>
      <Section title="A. Loader" note="Work is going on, and nobody knows how long it takes."><LoaderSample /></Section>
      <Section title="B. Progress bar" note="Shows real progress. If nobody knows it, such as while syncing, use indeterminate."><ProgressSample /></Section>
      <Section title="C. Skeleton" note="Keeps the place of content that is still loading. Alone, a placeholder does not move. A group can: see E."><SkeletonSamples /></Section>
      <Section title="D. Skeleton to content" note="Nothing should jump when the content arrives."><SwapSample /></Section>
      <Section title="E. SkeletonGroup: type" note="How the placeholders show that work is going on. Use one type in a product."><TypeSample /></Section>
    </Stack>
  </Container>,
);
