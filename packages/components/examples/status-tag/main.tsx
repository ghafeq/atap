import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { SelectableTag } from "../../selectable-tag/selectable-tag.tsx";
import { type TagOption, TagSelect } from "../../tag-select/tag-select.tsx";
import { StatusTag, type TagSize, type TagStatus } from "../../status-tag/status-tag.tsx";
import type { Status } from "../../shared/status.ts";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "../../../elevation/tokens.css";
import "./status-tag.css";

const STATUSES = ["neutral", "info", "success", "warning", "danger"] as const satisfies readonly TagStatus[];
const SIZES = ["small", "medium", "large"] as const satisfies readonly TagSize[];
const ENDS = ["success", "warning", "danger"] as const satisfies readonly Status[];
const PAID: Record<Status, string> = { success: "Paid", warning: "Partly paid", danger: "Payment failed" };

/** Work that ends by itself after a moment. */
function useWork(time: number) {
  const [phase, setPhase] = useState<"rest" | "loading" | "ended">("rest");
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => setPhase("ended"), time);
    return () => clearTimeout(timer);
  }, [phase, time]);
  return [phase, setPhase] as const;
}

function Live() {
  const [end, setEnd] = useState<Status>("success");
  const [phase, setPhase] = useWork(1800);
  const ended = phase === "ended";
  return (
    <Stack id="live">
      <Row gap="medium" className="page-settings">
        <Choice label="How it ends" value={end} options={ENDS} onChange={setEnd} />
        <Button onClick={() => setPhase("loading")}>Check payment</Button>
        <Button variant="ghost" onClick={() => setPhase("rest")}>Start again</Button>
      </Row>
      <Row gap="medium">
        <StatusTag loading={phase === "loading"} status={ended ? end : "neutral"}>
          {phase === "rest" ? "Unpaid" : ended ? PAID[end] : "Checking payment"}
        </StatusTag>
      </Row>
    </Stack>
  );
}

const CLAIMS = [
  { name: "Broken window", time: 900, end: "success", words: "Approved" },
  { name: "Water damage", time: 1500, end: "warning", words: "Needs a photo" },
  { name: "Lost suitcase", time: 2100, end: "danger", words: "Declined" },
] as const;

function Claim({ claim, run }: { claim: (typeof CLAIMS)[number]; run: number }) {
  const [phase, setPhase] = useWork(claim.time);
  useEffect(() => { if (run) setPhase("loading"); }, [run, setPhase]);
  return (
    <tr>
      <td>{claim.name}</td>
      <td>
        <StatusTag loading={phase === "loading"} status={phase === "ended" ? claim.end : "info"}>
          {phase === "rest" ? "New" : phase === "loading" ? "In review" : claim.words}
        </StatusTag>
      </td>
    </tr>
  );
}

function Claims() {
  const [run, setRun] = useState(0);
  return (
    <Stack>
      <Button onClick={() => setRun(run + 1)}>Review all claims</Button>
      <div className="scroll" tabIndex={0} role="region" aria-label="Claims">
        <table>
          <thead><tr><th scope="col" className="fw-medium">Claim</th><th scope="col" className="fw-medium">Status</th></tr></thead>
          <tbody>{CLAIMS.map((claim) => <Claim key={claim.name} {...{ claim, run }} />)}</tbody>
        </table>
      </div>
    </Stack>
  );
}

function Playground() {
  const [s, setS] = useState({ words: "Paid", status: "success" as TagStatus, size: "medium" as TagSize, loading: false });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const props = [s.status !== "neutral" && `status="${s.status}"`, s.size !== "medium" && `size="${s.size}"`, s.loading && "loading"].filter(Boolean);
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage"><StatusTag status={s.status} size={s.size} loading={s.loading}>{s.words}</StatusTag></div>
        <pre className="code font-code"><code>{`${["<StatusTag", ...props].join(" ")}>${s.words}</StatusTag>`}</code></pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Status" value={s.status} options={STATUSES} onChange={(status) => set({ status })} />
        <Choice label="Size" value={s.size} options={SIZES} onChange={(size) => set({ size })} />
        <Words label="Words" value={s.words} onChange={(words) => set({ words })} />
        <div className="switches"><Switch label="Loading" on={s.loading} onChange={(loading) => set({ loading })} /></div>
      </form>
    </div>
  );
}

const CLAIM_LIST = [
  { name: "Broken window", topic: "Home" }, { name: "Water damage", topic: "Home" }, { name: "Lost suitcase", topic: "Travel" },
  { name: "Missed flight", topic: "Travel" }, { name: "Flat tyre", topic: "Car" }, { name: "Broken tooth", topic: "Health" },
];
const TOPICS = ["Home", "Travel", "Car", "Health"];

function Filter() {
  const [on, setOn] = useState<string[]>(["Travel"]);
  const found = CLAIM_LIST.filter(({ topic }) => on.length === 0 || on.includes(topic));
  return (
    <Stack id="filter">
      <Row role="group" aria-label="Show claims about">
        {TOPICS.map((topic) => (
          <SelectableTag key={topic} checked={on.includes(topic)} onChange={(event) => setOn(event.target.checked ? [...on, topic] : on.filter((other) => other !== topic))}>
            {topic}
          </SelectableTag>
        ))}
      </Row>
      <p role="status" className="quiet">{found.length} of {CLAIM_LIST.length} claims</p>
      <ul>{found.map(({ name }) => <li key={name}>{name}</li>)}</ul>
    </Stack>
  );
}

const STATES: TagOption[] = [
  { value: "new", label: "New", status: "info" },
  { value: "review", label: "In review" },
  { value: "photo", label: "Needs a photo", status: "warning" },
  { value: "approved", label: "Approved", status: "success" },
  { value: "declined", label: "Declined", status: "danger" },
];

/** Saves for a moment, as a real product would. */
function ClaimState({ claim, start }: { claim: string; start: string }) {
  const [state, setState] = useState(start);
  const [phase, setPhase] = useWork(1200);
  return (
    <TagSelect
      label={`Status of ${claim}`} options={STATES} value={state}
      onValueChange={(next) => { setState(next); setPhase("loading"); }}
      loading={phase === "loading"} loadingLabel="Saving"
    />
  );
}

function Sample() {
  return (
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack>
          <h1 className="font-heading-xlarge">Tags</h1>
          <PageSettings />
          <Playground />
        </Stack>
        <Section title="A. From work to a result" note="Press Check payment. The circle becomes the sign, the words change and the width flows, as in the Button.">
          <Live />
        </Section>
        <Section title="B. In a list" note="Each tag ends in its own time and its own way.">
          <Claims />
        </Section>
        <Section title="C. Every status" note="Neutral and info have no sign. The words always say the status.">
          <Row id="all">
            <StatusTag>Draft</StatusTag>
            <StatusTag status="info">Changed</StatusTag>
            <StatusTag loading>In review</StatusTag>
            <StatusTag status="success">Paid</StatusTag>
            <StatusTag status="warning">Expires soon</StatusTag>
            <StatusTag status="danger">Declined</StatusTag>
          </Row>
        </Section>
        <Section title="D. Little room" note="Long words wrap, and the sign stays on the first line.">
          <div className="narrow"><StatusTag status="warning">Waiting for your signature</StatusTag></div>
        </Section>
        <Section title="E. Sizes" note="Small for dense tables, medium almost everywhere, large next to a title. The large one grows on touch.">
          <Stack id="sizes">
            {SIZES.map((size) => (
              <Row key={size}>
                <StatusTag size={size}>Draft</StatusTag>
                <StatusTag size={size} status="info">Changed</StatusTag>
                <StatusTag size={size} loading>In review</StatusTag>
                <StatusTag size={size} status="success">Paid</StatusTag>
                <StatusTag size={size} status="warning">Expires soon</StatusTag>
                <StatusTag size={size} status="danger">Declined</StatusTag>
              </Row>
            ))}
            <Row><h3 className="font-heading-xlarge">Travel policy</h3><StatusTag size="large" status="success">Active</StatusTag><Button size="small">Edit</Button></Row>
          </Stack>
        </Section>
        <Section title="F. Selectable, as a filter" note="Press a tag to turn it on or off. With none on, everything shows.">
          <Filter />
        </Section>
        <Section title="G. Selectable: sizes and states" note="The part that reacts is larger than what you see, above all on touch.">
          <Stack id="selectable">
            {SIZES.map((size) => (
              <Row key={size}>
                <SelectableTag size={size}>Off</SelectableTag>
                <SelectableTag size={size} defaultChecked>On</SelectableTag>
                <SelectableTag size={size} disabled>Disabled</SelectableTag>
                <SelectableTag size={size} disabled defaultChecked>Disabled, on</SelectableTag>
              </Row>
            ))}
            <div className="narrow"><SelectableTag defaultChecked>Everything about my travel insurance</SelectableTag></div>
          </Stack>
        </Section>
        <Section title="H. Change a tag" note="Press a tag, then choose another one. It saves for a moment, then shows the new status.">
          <div className="scroll" tabIndex={0} role="region" aria-label="Change claims">
            <table id="change">
              <thead><tr><th scope="col" className="fw-medium">Claim</th><th scope="col" className="fw-medium">Status</th></tr></thead>
              <tbody>
                {[["Broken window", "new"], ["Water damage", "review"], ["Lost suitcase", "photo"]].map(([claim = "", start = ""]) => (
                  <tr key={claim}><td>{claim}</td><td><ClaimState {...{ claim, start }} /></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="I. Change a tag: sizes and states" note="Nothing chosen yet, disabled, and an option with a second line.">
          <Stack id="tag-select">
            {SIZES.map((size) => (
              <Row key={size}>
                {STATES.map(({ value, label }) => <TagSelect key={value} size={size} label={`${size} ${label}`} options={STATES} defaultValue={value} />)}
              </Row>
            ))}
            <Row>
              <TagSelect label="Nothing yet" options={STATES} placeholder="Set status" />
              <TagSelect label="Disabled" options={STATES} defaultValue="approved" disabled />
              <TagSelect label="With hints" defaultValue="open" options={[{ value: "open", label: "Open", status: "info", hint: "Anyone can apply" }, { value: "closed", label: "Closed", hint: "Nobody can apply" }, { value: "paid", label: "Paid", status: "success", disabled: true, hint: "Close it first" }]} />
            </Row>
          </Stack>
        </Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Sample />);
