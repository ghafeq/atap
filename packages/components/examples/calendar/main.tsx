import { type ReactNode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../elevation/tokens.css";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { Calendar, type DateRange, type DateValue, type DayKind, type DayMark, stretch } from "../../calendar/calendar.tsx";
import { Choice, PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./calendar.css";

const LEGEND: DayKind[] = [
  { kind: "public", label: "Public holiday" },
  { kind: "state", label: "State holiday" },
  { kind: "company", label: "Company day" },
];
const DAYS: Record<DateValue, DayMark[]> = {
  "2026-12-11": [{ kind: "state", name: "Birthday of the Sultan of Selangor" }, { kind: "company", name: "Year-end party" }],
  "2026-12-24": [{ kind: "company", name: "Office closes at noon" }],
  "2026-12-25": [{ kind: "public", name: "Christmas" }],
  "2027-01-01": [{ kind: "public", name: "New Year" }],
};
const marks = (date: DateValue) => DAYS[date];
const isWeekend = (date: DateValue) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay());
const freeDays = (date: DateValue) => isWeekend(date) || Boolean(DAYS[date]?.some(({ kind }) => kind !== "company"));
const TODAY = "2026-12-09";
const base = { label: "Date", today: TODAY, defaultMonth: "2026-12-01", locale: "en-GB" } as const;

function Leave() {
  const [value, setValue] = useState<DateRange | null>({ from: "2026-12-14", to: "2026-12-17" });
  const all = value?.to ? stretch(value, freeDays) : null;
  const short = (date: DateValue) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
  return (
    <div className="leave">
      <Calendar {...base} label="Your leave" range value={value} onValueChange={setValue} freeDays={freeDays} legend={LEGEND} marks={marks} />
      <div className="leave-end">
        <div>
          <p className="font-heading-small">{all ? `${all.days} days off` : "Choose the last day"}</p>
          <p className="quiet font-body-small">{all ? `${short(all.from)} to ${short(all.to)}, for ${all.spent} days of leave` : "Then you see how long you are away"}</p>
        </div>
        <Button variant="primary" disabled={!all}>Request</Button>
      </div>
    </div>
  );
}

function Playground() {
  const [s, setS] = useState({ locale: "en-GB", range: true, free: true, marks: true, limits: false });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const shared = { ...base, locale: s.locale, freeDays: s.free ? freeDays : undefined, legend: s.marks ? LEGEND : undefined, marks: s.marks ? marks : undefined, min: s.limits ? "2026-12-07" : undefined, max: s.limits ? "2027-02-12" : undefined };
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage stage-field">
          {s.range ? <Calendar key="range" {...shared} range defaultValue={{ from: "2026-12-14", to: "2026-12-17" }} /> : <Calendar key="one" {...shared} defaultValue="2026-12-16" />}
        </div>
        <pre className="code scroll font-code" tabIndex={0}>{`<Calendar label="Date"${s.range ? " range" : ""}${s.free ? " freeDays={…}" : ""}${s.marks ? " legend={…} marks={…}" : ""}${s.limits ? ' min="2026-12-07" max="2027-02-12"' : ""} locale="${s.locale}" />`}</pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Language" value={s.locale} options={["en-GB", "en-US", "de", "nl", "ms", "ar", "ja"]} onChange={(locale) => set({ locale })} />
        <div className="switches">
          <Switch label="First and last day" on={s.range} onChange={(range) => set({ range })} />
          <Switch label="Free days" on={s.free} onChange={(free) => set({ free })} />
          <Switch label="Dots and legend" on={s.marks} onChange={(marks) => set({ marks })} />
          <Switch label="Limits" on={s.limits} onChange={(limits) => set({ limits })} />
        </div>
      </form>
    </div>
  );
}

const Cell = ({ id, name, children }: { id: string; name: string; children: ReactNode }) => (
  <div id={id}><span className="quiet fw-medium">{id} · {name}</span>{children}</div>
);

function Page() {
  return (
    <Container className="page">
      <Stack gap="section">
        <Stack><h1 className="font-heading-xlarge">Calendar</h1><PageSettings /></Stack>
        <Section title="A. Days off, as in the video" note="Drag the range to 28 December, or press the first and the last day. Point at a day with dots.">
          <div className="cells"><div id="A1"><Leave /></div></div>
        </Section>
        <Section title="B. Every form" note="Press the arrows to change the month. Press a day, and then another one.">
          <div className="cells">
            <Cell id="B1" name="One day"><Calendar {...base} defaultValue="2026-12-16" /></Cell>
            <Cell id="B2" name="First and last day"><Calendar {...base} range defaultValue={{ from: "2026-12-10", to: "2026-12-22" }} /></Cell>
            <Cell id="B3" name="Two parts that do not touch"><Calendar {...base} range defaultValue={{ from: "2026-12-18", to: "2026-12-22" }} /></Cell>
            <Cell id="B4" name="Nothing yet"><Calendar {...base} range /></Cell>
            <Cell id="B5" name="Limits, and days that are full"><Calendar {...base} min="2026-12-07" max="2027-02-12" unavailable={(date) => ["2026-12-15", "2026-12-16", "2026-12-23"].includes(date)} /></Cell>
            <Cell id="B6" name="Dots, tooltips and a legend"><Calendar {...base} freeDays={freeDays} legend={LEGEND} marks={marks} defaultValue={TODAY} /></Cell>
          </div>
        </Section>
        <Section title="C. Controls" note="Try a language: its week can start on another day."><Playground /></Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Page />);
