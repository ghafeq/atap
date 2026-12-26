import { type ReactNode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../elevation/tokens.css";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import type { DayKind, DayMark } from "../../calendar/calendar.tsx";
import { DateInput, type DateProblem } from "../../date-picker/date-input.tsx";
import { DatePicker, type DateValue, type FullRange } from "../../date-picker/date-picker.tsx";
import { Choice, PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./date-picker.css";

const LEGEND: DayKind[] = [{ kind: "public", label: "Public holiday" }, { kind: "state", label: "State holiday" }];
const DAYS: Record<DateValue, DayMark[]> = {
  "2026-12-11": [{ kind: "state", name: "Birthday of the Sultan of Selangor" }],
  "2026-12-25": [{ kind: "public", name: "Christmas" }],
  "2027-01-01": [{ kind: "public", name: "New Year" }],
};
const marks = (date: DateValue) => DAYS[date];
const freeDays = (date: DateValue) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay()) || date in DAYS;
const TODAY = "2026-12-09";
const base = { today: TODAY, locale: "en-GB" } as const;

function Typed() {
  const [value, setValue] = useState<DateValue | null>(null);
  const [problem, setProblem] = useState<DateProblem>();
  return (
    <>
      <DateInput {...base} label="Date of the accident" hint="For example 5/12/2026" max={TODAY} value={value} onValueChange={(day, wrong) => { setValue(day); setProblem(wrong); }} />
      <span className="quiet font-body-small">The form gets: {value ?? "nothing"}{problem ? ` (${problem})` : ""}</span>
    </>
  );
}

function Playground() {
  const [s, setS] = useState({ look: "picker", locale: "en-GB", size: "medium", state: "none", limits: false, holidays: true, overlap: false });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const [day, setDay] = useState<DateValue | null>(null);
  const [range, setRange] = useState<FullRange | null>(null);
  const shared = {
    today: TODAY, locale: s.locale, size: s.size as "medium", label: "Start of your cover",
    labelPosition: s.overlap ? "overlap" as const : undefined,
    disabled: s.state === "disabled",
    status: s.state === "danger" ? "danger" as const : undefined, statusLabel: s.state === "danger" ? "Choose a day after today" : undefined,
    min: s.limits ? "2026-12-07" : undefined, max: s.limits ? "2027-02-12" : undefined,
    ...(s.holidays && { legend: LEGEND, marks, freeDays }),
  };
  const name = s.look === "input" ? "DateInput" : "DatePicker";
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage stage-field">
          {s.look === "input" ? <DateInput {...shared} value={day} onValueChange={(next) => setDay(next)} />
            : s.look === "range" ? <DatePicker {...shared} range value={range} onValueChange={setRange} />
            : <DatePicker {...shared} value={day} onValueChange={setDay} />}
        </div>
        <pre className="code scroll font-code" tabIndex={0}>{`<${name} label="Start of your cover"${s.look === "range" ? " range" : ""}${s.size === "medium" ? "" : ` size="${s.size}"`}${s.limits ? ' min="2026-12-07" max="2027-02-12"' : ""}${s.holidays ? " legend={…} marks={…} freeDays={…}" : ""} locale="${s.locale}" />`}</pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Kind" value={s.look} options={["picker", "range", "input"]} onChange={(look) => set({ look })} />
        <Choice label="Language" value={s.locale} options={["en-GB", "en-US", "de", "nl", "ms", "ar", "ja"]} onChange={(locale) => set({ locale })} />
        <Choice label="Size" value={s.size} options={["small", "medium", "large"]} onChange={(size) => set({ size })} />
        <Choice label="State" value={s.state} options={["none", "danger", "disabled"]} onChange={(state) => set({ state })} />
        <div className="switches">
          <Switch label="Limits" on={s.limits} onChange={(limits) => set({ limits })} />
          <Switch label="Holidays" on={s.holidays} onChange={(holidays) => set({ holidays })} />
          <Switch label="Overlapping label" on={s.overlap} onChange={(overlap) => set({ overlap })} />
        </div>
      </form>
    </div>
  );
}

const Cell = ({ id, name, wide, children }: { id: string; name: string; wide?: boolean; children: ReactNode }) => (
  <div id={id} className={wide ? "wide" : undefined}><span className="quiet fw-medium">{id} · {name}</span>{children}</div>
);

function Page() {
  return (
    <Container className="page">
      <Stack gap="section">
        <Stack><h1 className="font-heading-xlarge">Date Picker</h1><PageSettings /></Stack>
        <Section title="A. Looks as a Select" note="Press anywhere in a field. The calendar grows out of the place you pressed.">
          <div className="cells">
            <Cell id="A1" name="Pick a date"><DatePicker {...base} label="Start of your cover" /></Cell>
            <Cell id="A2" name="Range"><DatePicker {...base} range label="Your trip" /></Cell>
            <Cell id="A3" name="Range with holidays"><DatePicker {...base} range label="Your leave" defaultValue={{ from: "2026-12-14", to: "2026-12-17" }} freeDays={freeDays} legend={LEGEND} marks={marks} /></Cell>
            <Cell id="A4" name="A wide field: press left, then right" wide><DatePicker {...base} label="Inspection" defaultValue="2026-12-16" /></Cell>
          </div>
        </Section>
        <Section title="B. Text field with a calendar button" note="Type 5/3/2027, or paste a date. Or press the calendar.">
          <div className="cells">
            <Cell id="B1" name="Type or choose"><Typed /></Cell>
            <Cell id="B2" name="American order"><DateInput {...base} locale="en-US" label="Start of your cover" defaultValue="2026-12-25" /></Cell>
            <Cell id="B3" name="Can be emptied"><DateInput {...base} label="End of your cover" defaultValue="2027-12-25" clearLabel="Clear the date" /></Cell>
          </div>
        </Section>
        <Section title="C. Sizes and states" note="Each one as DatePicker, and below it as DateInput.">
          <div className="cells">
            <Cell id="C1" name="Small"><DatePicker {...base} size="small" label="Date" defaultValue={TODAY} /><DateInput {...base} size="small" label="Date" defaultValue={TODAY} /></Cell>
            <Cell id="C2" name="Large"><DatePicker {...base} size="large" label="Date" defaultValue={TODAY} /><DateInput {...base} size="large" label="Date" defaultValue={TODAY} /></Cell>
            <Cell id="C3" name="Wrong"><DatePicker {...base} required label="Start" status="danger" statusLabel="Pick a date" /><DateInput {...base} label="End" defaultValue="2026-11-30" status="danger" statusLabel="The end must be after the start" /></Cell>
            <Cell id="C4" name="Disabled"><DatePicker {...base} disabled label="Date" defaultValue={TODAY} /><DateInput {...base} disabled label="Date" defaultValue={TODAY} /></Cell>
            <Cell id="C5" name="Read only"><DateInput {...base} readOnly label="Date" defaultValue={TODAY} /></Cell>
          </div>
        </Section>
        <Section title="D. Controls" note="Try a language: the order and the letters change."><Playground /></Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Page />);
