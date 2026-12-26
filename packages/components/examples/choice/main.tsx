import { type FormEvent, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { Checkbox } from "../../choice/checkbox.tsx";
import { CheckboxGroup } from "../../choice/checkbox-group.tsx";
import { RadioGroup } from "../../choice/radio-group.tsx";
import type { Status } from "../../shared/status.ts";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "./choice.css";

const PARTS = ["Checkbox", "CheckboxGroup", "RadioGroup"] as const;
const STATUSES = ["success", "warning", "danger"] as const satisfies readonly Status[];
const RESULT: Record<Status, string> = {
  success: "Saved",
  warning: "We may reach you later than usual",
  danger: "Choose how we can reach you",
};
const WAYS = [
  { value: "email", label: "Email", hint: "We answer within a day." },
  { value: "phone", label: "Phone", hint: "On weekdays from 9 to 5." },
  { value: "post", label: "Post" },
] as const;

function Playground() {
  const [s, setS] = useState({
    part: "CheckboxGroup" as (typeof PARTS)[number], label: "How can we reach you?", hint: "Choose at least one.", all: "", status: "" as Status | "",
    row: false, hints: true, required: true, disabled: false, some: false,
  });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const result = s.status ? { status: s.status, statusLabel: RESULT[s.status] } : {};
  const shared = { label: s.label, hint: s.hint || undefined, required: s.required, disabled: s.disabled, ...result };
  const options = WAYS.map((way) => (s.hints ? way : { value: way.value, label: way.label }));
  const group = { ...shared, direction: s.row ? ("row" as const) : undefined };
  const all = s.part === "CheckboxGroup" ? s.all || undefined : undefined;
  const some = s.part === "Checkbox" && s.some;
  const code = Object.entries({ ...(s.part === "Checkbox" ? shared : group), allLabel: all, indeterminate: some })
    .filter(([, v]) => v !== undefined && v !== false)
    .map(([key, v]) => (v === true ? key : `${key}=${JSON.stringify(v)}`));
  if (s.part !== "Checkbox") code.push("options={ways}");
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage" id="stage">
          {s.part === "Checkbox" && <Checkbox {...shared} indeterminate={some} />}
          {s.part === "CheckboxGroup" && <CheckboxGroup {...group} options={options} allLabel={all} defaultValue={["email"]} />}
          {s.part === "RadioGroup" && <RadioGroup {...group} options={options} defaultValue="email" />}
        </div>
        <pre className="code font-code"><code>{`<${s.part}\n  ${code.join("\n  ")}\n/>`}</code></pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Component" value={s.part} options={PARTS} onChange={(part) => set({ part })} />
        <Choice label="Status" value={s.status} options={STATUSES} none="None" onChange={(status) => set({ status })} />
        <Words label="Label" value={s.label} onChange={(label) => set({ label })} />
        <Words label="Hint" value={s.hint} onChange={(hint) => set({ hint })} />
        <Words label="Box for all (checkboxes)" value={s.all} onChange={(all) => set({ all })} />
        <div className="switches">
          <Switch label="Next to each other" on={s.row} disabled={s.part === "Checkbox"} onChange={(row) => set({ row })} />
          <Switch label="Hints" on={s.hints} disabled={s.part === "Checkbox"} onChange={(hints) => set({ hints })} />
          <Switch label="Some of it" on={s.some} disabled={s.part !== "Checkbox"} onChange={(some) => set({ some })} />
          <Switch label="Required" on={s.required} onChange={(required) => set({ required })} />
          <Switch label="Disabled" on={s.disabled} onChange={(disabled) => set({ disabled })} />
        </div>
      </form>
    </div>
  );
}

const DRAWN = [
  { name: "A1 off", props: {} },
  { name: "A2 on", props: { defaultChecked: true } },
  { name: "A3 some", props: { indeterminate: true } },
] as const;

function States() {
  return (
    <div className="scroll">
      <table id="states">
        <thead><tr><td />{["Normal", "Disabled", "Success", "Warning", "Danger"].map((name) => <th key={name} scope="col" className="fw-medium">{name}</th>)}</tr></thead>
        <tbody>
          {DRAWN.map(({ name, props }) => (
            <tr key={name}>
              <th scope="row" className="fw-medium">{name}</th>
              <td><Checkbox label="Email" {...props} /></td>
              <td><Checkbox label="Email" disabled {...props} /></td>
              {STATUSES.map((status) => <td key={status}><Checkbox label="Email" status={status} statusLabel={{ success: "Saved", warning: "Look again", danger: "Choose this" }[status]} {...props} /></td>)}
            </tr>
          ))}
          <tr>
            <th scope="row" className="fw-medium">A4 radio</th>
            {[undefined, true].map((off) => <td key={String(off)}><RadioGroup label="Way" options={[WAYS[0], WAYS[2]].map(({ value, label }) => ({ value, label }))} defaultValue="email" disabled={off} /></td>)}
            {STATUSES.map((status) => <td key={status}><RadioGroup label="Way" options={[WAYS[0], WAYS[2]].map(({ value, label }) => ({ value, label }))} defaultValue="email" status={status} statusLabel={{ success: "Saved", warning: "Look again", danger: "Choose post" }[status]} /></td>)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Nothing is checked before people press the button. After that, a fixed answer clears its message at once. */
function FormSample() {
  const [ways, setWays] = useState<string[]>([]);
  const [time, setTime] = useState<string | null>(null);
  const [terms, setTerms] = useState(false);
  const [asked, setAsked] = useState(false);
  const wrong = (bad: boolean, words: string) => (asked && bad ? { status: "danger" as const, statusLabel: words } : {});
  const send = (event: FormEvent) => {
    event.preventDefault();
    setAsked(true);
  };
  const ready = ways.length > 0 && time !== null && terms;
  return (
    <form className="form" id="form" onSubmit={send} noValidate>
      <CheckboxGroup label="How can we reach you?" hint="Choose at least one." required options={WAYS} value={ways} onChange={setWays} {...wrong(!ways.length, "Choose how we can reach you")} />
      <RadioGroup label="When suits you best?" required direction="row" options={[{ value: "am", label: "Morning" }, { value: "pm", label: "Afternoon" }]} value={time} onChange={setTime} {...wrong(time === null, "Choose morning or afternoon")} />
      <Checkbox label={<>I accept the <a href="#form">terms</a></>} required checked={terms} onChange={(event) => setTerms(event.target.checked)} {...wrong(!terms, "Accept the terms to go on")} />
      <Row gap="medium">
        <Button type="button" onClick={() => { setAsked(false); setWays([]); setTime(null); setTerms(false); }}>Start again</Button>
        <Button type="submit" variant="primary" status={asked && ready ? "success" : undefined} statusLabel="Ready to send">Send</Button>
      </Row>
    </form>
  );
}

const POLICIES = ["Travel insurance", "Home insurance", "Pet insurance"];

function Table() {
  const [chosen, setChosen] = useState<string[]>(["Home insurance"]);
  const all = chosen.length === POLICIES.length;
  return (
    <table className="rows" id="rows">
      <thead><tr>
        <th scope="col"><Checkbox label="Choose all policies" labelHidden checked={all} indeterminate={chosen.length > 0 && !all} onChange={() => setChosen(all ? [] : POLICIES)} /></th>
        <th scope="col" className="fw-medium">Policy</th><th scope="col" className="fw-medium">Price</th>
      </tr></thead>
      <tbody>
        {POLICIES.map((name, index) => (
          <tr key={name} data-chosen={chosen.includes(name) || undefined}>
            <td><Checkbox label={`Choose ${name}`} labelHidden checked={chosen.includes(name)} onChange={(event) => setChosen(event.target.checked ? [...chosen, name] : chosen.filter((other) => other !== name))} /></td>
            <td>{name}</td><td className="font-numeric">${12 + index * 7}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const COUNTRIES = [
  { value: "th", label: "Thailand" }, { value: "vn", label: "Vietnam" }, { value: "my", label: "Malaysia" }, { value: "sg", label: "Singapore, not open yet", disabled: true },
] as const;

function Page() {
  return (
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack><h1 className="font-heading-xlarge">Checkbox and Radio</h1><PageSettings /></Stack>
        <Playground />
        <Section title="A. States" note="Hover and focus: move the pointer over one, or press Tab."><States /></Section>
        <Section title="B. All, some, none" note="Press the first box, then the others. The tick bends into a dash, because it is the same line.">
          <CheckboxGroup label="Where do you travel?" allLabel="All countries" options={COUNTRIES} defaultValue={["th"]} id="countries" />
        </Section>
        <Section title="C. In a form" note="Press Send first, then choose. Each message opens its own space, and closes when the answer is right."><FormSample /></Section>
        <Section title="D. In a table" note="The label is hidden, because the row already says it. The whole square reacts."><div className="scroll"><Table /></div></Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Page />);
