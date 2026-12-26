import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { Checkbox } from "../../choice/checkbox.tsx";
import type { Status } from "../../shared/status.ts";
import { ToggleSwitch } from "../../toggle-switch/toggle-switch.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "./toggle-switch.css";

const STATUSES = ["success", "warning", "danger"] as const satisfies readonly Status[];
const RESULT: Record<Status, string> = {
  success: "Saved",
  warning: "On, but your email is not confirmed yet",
  danger: "Not saved. Check your connection and try again.",
};

function Playground() {
  const [s, setS] = useState({
    label: "Email reminders", hint: "A week before a policy ends.", on: "On", off: "Off", position: "end" as "start" | "end", status: "" as Status | "", loading: false, disabled: false,
  });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const props = {
    label: s.label, hint: s.hint || undefined, onLabel: s.on === "On" ? undefined : s.on, offLabel: s.off === "Off" ? undefined : s.off,
    position: s.position, disabled: s.disabled, loading: s.loading, loadingLabel: "Saving", ...(s.status ? { status: s.status, statusLabel: RESULT[s.status] } : {}),
  };
  const code = Object.entries(props)
    .filter(([key, v]) => v !== undefined && v !== false && v !== "end" && !(key === "loadingLabel" && !s.loading))
    .map(([key, v]) => (v === true ? key : `${key}=${JSON.stringify(v)}`));
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage" id="stage"><ToggleSwitch {...props} defaultChecked /></div>
        <pre className="code font-code"><code>{`<ToggleSwitch\n  ${code.join("\n  ")}\n/>`}</code></pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Words label="Label" value={s.label} onChange={(label) => set({ label })} />
        <Words label="Hint" value={s.hint} onChange={(hint) => set({ hint })} />
        <Choice label="Status" value={s.status} options={STATUSES} none="None" onChange={(status) => set({ status })} />
        <Choice label="Position" value={s.position} options={["end", "start"]} onChange={(position) => set({ position })} />
        <Words label="Word for on" value={s.on} onChange={(on) => set({ on })} />
        <Words label="Word for off" value={s.off} onChange={(off) => set({ off })} />
        <div className="switches">
          <Switch label="Saving" on={s.loading} onChange={(loading) => set({ loading })} />
          <Switch label="Disabled" on={s.disabled} onChange={(disabled) => set({ disabled })} />
        </div>
      </form>
    </div>
  );
}

const ENDINGS = ["works", "fails"] as const;

/** It turns at once and saves. If that fails, it goes back and says why. */
function Saves({ label, hint, start, ends }: { label: string; hint?: string; start: boolean; ends: (typeof ENDINGS)[number] }) {
  const [on, setOn] = useState(start);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const change = (next: boolean) => {
    setOn(next);
    setSaving(true);
    setFailed(false);
    timer.current = window.setTimeout(() => {
      setSaving(false);
      if (ends === "fails") {
        setOn(!next);
        setFailed(true);
      }
    }, 1200);
  };
  return <ToggleSwitch label={label} hint={hint} checked={on} onChange={change} loading={saving} loadingLabel="Saving" {...(failed ? { status: "danger", statusLabel: RESULT.danger } : {})} />;
}

/** Five times slower, to judge the movement by eye. Never in a product. */
const SLOW = Object.fromEntries(Object.entries({ move: 240, feedback: 120, "feedback-exit": 100 }).map(([name, ms]) => [`--motion-duration-${name}`, `${ms * 5}ms`]));

function Settings() {
  const [slow, setSlow] = useState(false);
  const [ends, setEnds] = useState<(typeof ENDINGS)[number]>("works");
  return (
    <Stack>
      <Row gap="medium"><Choice label="Saving" value={ends} options={ENDINGS} onChange={setEnds} /><Switch label="Slow motion" on={slow} onChange={setSlow} /></Row>
      <div className="settings" id="settings" style={slow ? SLOW : undefined}>
        <Saves label="Email reminders" hint="A week before a policy ends." start ends={ends} />
        <Saves label="Text messages" start={false} ends={ends} />
        <ToggleSwitch label="Phone calls" hint="Add a phone number first." disabled />
      </div>
    </Stack>
  );
}

function More() {
  const [on, setOn] = useState(false);
  return (
    <div className="settings" id="more">
      <ToggleSwitch label="Quiet hours" hint="We send nothing at these times." checked={on} onChange={setOn} />
      {on && <Checkbox label="Also at the weekend" />}
    </div>
  );
}

function Page() {
  return (
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack><h1 className="font-heading-xlarge">Toggle Switch</h1><PageSettings /></Stack>
        <Playground />
        <Section title="A. Settings that save at once" note="Press and hold: the knob swells. Let go: it stretches across and pulls itself together. Then choose that saving fails.">
          <Settings />
        </Section>
        <Section title="B. States" note="Hover and focus: move the pointer over one, or press Tab.">
          <div className="states" id="states">
            <ToggleSwitch label="B1 off" />
            <ToggleSwitch label="B2 on" defaultChecked />
            <ToggleSwitch label="B3 off, disabled" disabled />
            <ToggleSwitch label="B4 on, disabled" disabled defaultChecked />
            <ToggleSwitch label="B5 off, saving" loading loadingLabel="Saving" />
            <ToggleSwitch label="B6 on, saving" loading loadingLabel="Saving" defaultChecked />
            {STATUSES.map((status, index) => <ToggleSwitch key={status} label={`B${index + 7} ${status}`} defaultChecked={status !== "danger"} status={status} statusLabel={RESULT[status]} />)}
            <ToggleSwitch label="B10 before the label" position="start" defaultChecked />
          </div>
        </Section>
        <Section title="C. Shows more" note="What it opens always stands after it."><More /></Section>
        <Section title="D. Not a switch" note="shadcn calls this a toggle: a button that stays pressed. We have it already, as a ghost Button.">
          <Pressed />
        </Section>
      </Stack>
    </Container>
  );
}

function Pressed() {
  const [on, setOn] = useState(true);
  return <Row><Button variant="ghost" leadingIcon="bookmark" pressed={on} onClick={() => setOn(!on)}>Bookmark</Button></Row>;
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Page />);
