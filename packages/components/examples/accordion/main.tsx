import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Accordion, type AccordionItem } from "../../accordion/accordion.tsx";
import { Card } from "../../card/card.tsx";
import { TextInput } from "../../text-input/text-input.tsx";
import { PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./accordion-example.css";

const QUESTIONS: AccordionItem[] = [
  { value: "cover", title: "What does my home insurance cover?", content: <p>Damage by fire, water and storms, and theft. Your policy lists everything, with the highest amount we pay for each.</p> },
  { value: "money", title: "When do I get my money?", content: <p>Within five days after we approve your claim. You get a message when we send it.</p> },
  { value: "change", title: "Can I change my policy during the year?", content: <p>Yes. A change starts the next day, and we send you a new price before you confirm it.</p> },
];
const WITH_ICONS: AccordionItem[] = [
  { value: "documents", title: "Your documents", icon: "file", content: <p>Your policy, your letters and the photos you sent us.</p> },
  { value: "visits", title: "Your appointments", icon: "calendar", content: <p>An expert visits you on 12 March, between 9:00 and 11:00.</p> },
  { value: "details", title: "Your details", icon: "user", content: <TextInput label="Your name" hint="What you type stays when you close this part." /> },
];
const LEVELS: AccordionItem[] = [
  { value: "claims", title: "Claims", parts: [
    { value: "claims-start", title: "How do I make a claim?", content: <p>Choose what happened, add photos, and send it. It takes about five minutes.</p> },
    { value: "claims-follow", title: "Where can I follow my claim?", content: <p>On the page of your claim. It shows every step, and what we still need from you.</p> },
    { value: "claims-stop", title: "Can I take a claim back?", content: <p>Yes, until we pay it.</p> },
  ] },
  { value: "payments", title: "Payments", parts: [
    { value: "payments-day", title: "On which day do I pay?", content: <p>On the first working day of the month.</p> },
    { value: "payments-late", title: "What if I pay late?", content: <p>We send you a reminder first. You stay insured for 30 more days.</p> },
  ] },
  { value: "contact", title: "Help", parts: [
    { value: "contact-call", title: "When can I call you?", content: <p>Every day, from 8:00 to 20:00.</p> },
    { value: "contact-write", title: "How fast do you answer a message?", content: <p>Within one working day.</p> },
  ] },
];

function Sample() {
  const [slow, setSlow] = useState(false);
  return (
    <Container className={slow ? "slow" : undefined}>
      <Stack gap="xlarge">
        <Stack>
          <h1 className="font-display">Accordion</h1>
          <PageSettings />
          <Switch label="Slow motion" on={slow} onChange={setSlow} />
        </Stack>
        <Section title="A. Plain (Accordion 1)" note="Lines between the parts, and the arrow at the end. More than one part can be open.">
          <div id="plain" className="narrow"><Accordion items={QUESTIONS} defaultValue={["cover"]} /></div>
        </Section>
        <Section title="B. Arrow at the start, with icons (Accordion 3)" note="The content starts under the words of its title.">
          <div id="start" className="narrow"><Accordion arrow="start" items={WITH_ICONS} defaultValue={["documents"]} /></div>
        </Section>
        <Section title="C. Box with two levels (Accordion 16)" note="The parts inside a part stand on a quiet fill.">
          <div id="levels" className="narrow"><Accordion variant="boxed" items={LEVELS} defaultValue={["claims", "claims-start"]} /></div>
        </Section>
        <Section title="D. One at a time" note="Opening a part closes the one that was open.">
          <div id="single" className="narrow"><Accordion single variant="boxed" items={QUESTIONS} defaultValue={["money"]} /></div>
        </Section>
        <Section title="E. In a card" note="The card has the edge already, so the accordion inside has only lines.">
          <div id="card" className="narrow"><Card title="Questions about your claim"><Accordion headingLevel={4} items={[...QUESTIONS.slice(1), LEVELS[2]!]} /></Card></div>
        </Section>
      </Stack>
    </Container>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(<StrictMode><Sample /></StrictMode>);
