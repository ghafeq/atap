import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { ProgressSteps, type Step } from "../../progress-steps/progress-steps.tsx";
import { PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./progress-steps.css";

const STEPS: Step[] = [
  { name: "Trip", description: "Where and when" },
  { name: "Travellers", description: "Who is going" },
  { name: "Cover", description: "Choose a plan" },
  { name: "Payment", description: "Card or bank" },
];
const MANY = ["Trip", "Travellers", "Cover", "Extras", "Review", "Payment"].map((name): Step => ({ name }));

function Playground() {
  const [current, setCurrent] = useState(1);
  const [s, setS] = useState({ about: true, press: true, many: false, wrong: false, slow: false });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const all = s.many ? MANY : STEPS;
  const steps = all.map((step, index): Step => {
    const { name, description } = step;
    if (s.wrong && index === Math.min(current, all.length - 1)) return { name, status: "danger", statusLabel: "Check your answers" };
    return s.about ? { name, description } : { name };
  });
  const go = (to: number) => { setCurrent(Math.max(0, Math.min(all.length, to))); set({ wrong: false }); };
  const parts = { "aria-label": "Buy a policy", steps, current, onSelect: s.press ? go : undefined };
  return (
    <div className="playground">
      <div className="stage-side" data-slow={s.slow || undefined}>
        <div className="stage" id="stage">
          <ProgressSteps {...parts} />
          <Row>
            <Button disabled={current === 0} onClick={() => go(current - 1)}>Back</Button>
            <Button variant="primary" disabled={current === all.length} onClick={() => go(current + 1)}>{current >= all.length - 1 ? "Finish" : "Next"}</Button>
          </Row>
          <div className="narrow" id="narrow"><ProgressSteps {...parts} aria-label="Buy a policy, on a phone" /></div>
        </div>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <div className="switches">
          <Switch label="Slow motion" on={s.slow} onChange={(slow) => set({ slow })} />
          <Switch label="Descriptions" on={s.about} onChange={(about) => set({ about })} />
          <Switch label="Go back by pressing a step" on={s.press} onChange={(press) => set({ press })} />
          <Switch label="Error on this step" on={s.wrong} onChange={(wrong) => set({ wrong })} />
          <Switch label="Six steps" on={s.many} onChange={(many) => { set({ many }); setCurrent(1); }} />
        </div>
      </form>
    </div>
  );
}

const STATES: Step[] = [
  { name: "Trip", description: "Done, and paid", disabled: true },
  { name: "Travellers", status: "danger", statusLabel: "Add a birth date" },
  { name: "Extras", status: "skipped", statusLabel: "Skipped" },
  { name: "Payment", description: "Current" },
];

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack><h1 className="font-heading-xlarge">ProgressSteps</h1><PageSettings /></Stack>
        <Section title="A. Try it" note="Press Next and Back. The one in the frame is as wide as a phone."><Playground /></Section>
        <Section title="B. All states" note="Done and cannot be opened, an error, skipped, and current. Press Travellers or Extras: they are buttons.">
          <div id="states"><ProgressSteps aria-label="States" steps={STATES} current={3} onSelect={() => {}} /></div>
        </Section>
        <Section title="C. Everything is done" note="No step is current any more."><div id="done"><ProgressSteps aria-label="Finished" steps={STEPS} current={4} /></div></Section>
      </Stack>
    </Container>,
  );
}
