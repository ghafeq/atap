import { type ReactNode, StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { CheckboxGroup } from "../../choice/checkbox-group.tsx";
import { RadioGroup } from "../../choice/radio-group.tsx";
import { DatePicker } from "../../date-picker/date-picker.tsx";
import { Drawer, type DrawerProps } from "../../drawer/drawer.tsx";
import { Select } from "../../select/select.tsx";
import { TextInput } from "../../text-input/text-input.tsx";
import { ToggleSwitch } from "../../toggle-switch/toggle-switch.tsx";
import { PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./drawer-example.css";

type Shown = Omit<DrawerProps, "open" | "onClose" | "footer"> & { footer?: (close: () => void) => ReactNode };

/** A button and the drawer that it opens. */
function Opens({ button, footer, ...props }: Shown & { button: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{button}</Button>
      <Drawer {...props} open={open} onClose={close} footer={footer?.(close)} />
    </>
  );
}

const both = (no: string, yes: string) => (close: () => void) => <><Button onClick={close}>{no}</Button><Button variant="primary" onClick={close}>{yes}</Button></>;
const list = (...names: string[]) => names.map((name) => ({ value: name, label: name }));

const Filter = () => (
  <Stack>
    <RadioGroup label="Sort by" options={list("Newest first", "Oldest first", "Highest amount")} defaultValue="Newest first" />
    <CheckboxGroup label="Status" options={list("Draft", "Sent", "Approved", "Paid", "Not approved")} defaultValue={["Sent"]} />
    <CheckboxGroup label="Kind of insurance" options={list("Home", "Car", "Travel", "Health", "Pet", "Legal")} />
  </Stack>
);

function Form() {
  const [open, setOpen] = useState(false);
  const name = useRef<HTMLInputElement>(null);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Start a claim</Button>
      <Drawer open={open} onClose={close} size="medium" closeOnOutsidePress={false} focusFirst={name} title="Start a claim" description="You can change all of this later." footer={both("Cancel", "Start claim")(close)}>
        <Stack>
          <TextInput ref={name} label="What is damaged?" />
          <Select label="What was the cause?" options={list("Storm", "Fire", "Water", "Theft")} placeholder="Choose one" />
          <DatePicker label="When did it happen?" />
        </Stack>
      </Drawer>
    </>
  );
}

const TERMS = ["What we insure", "What we do not insure", "Your own part", "How to make a claim", "How we pay", "Changes to your policy", "How to stop", "Your data"];
const Terms = () => <Stack>{TERMS.map((term) => <section key={term}><h3 className="font-heading-small">{term}</h3><p>We explain here what this means for you, with an example. We use the words of your policy, and we keep every sentence short, so that you can read all of it.</p></section>)}</Stack>;

function Sample() {
  const [slow, setSlow] = useState(false);
  return (
    <Container className={slow ? "slow" : undefined}>
      <Stack gap="xlarge">
        <Stack>
          <h1 className="font-display">Drawer</h1>
          <PageSettings />
          <Switch label="Slow motion" on={slow} onChange={setSlow} />
        </Stack>
        <Section title="A. From the side" note="The page stays in view next to it. With a finger, swipe the title sideways to close it.">
          <Row id="side"><Opens button="Filter claims" title="Filter claims" footer={both("Clear", "Show 12 claims")}><Filter /></Opens></Row>
        </Section>
        <Section title="B. From the bottom" note="Drag the handle down to close it. Let go early and it slides back. It takes the speed of your hand.">
          <Row id="bottom">
            <Opens button="Notifications" side="bottom" title="Notifications" description="Choose what we may send you." footer={(close) => <Button variant="primary" onClick={close}>Done</Button>}>
              <Stack><ToggleSwitch label="News about your claims" defaultChecked /><ToggleSwitch label="Reminders to pay" defaultChecked /><ToggleSwitch label="Offers" /></Stack>
            </Opens>
            <Opens button="Read the terms" side="bottom" title="Terms of your insurance" footer={both("Cancel", "I agree")}><Terms /></Opens>
          </Row>
        </Section>
        <Section title="C. A form" note="It is wider, and it starts in the first field. A press beside it does nothing, so nobody loses what they typed.">
          <Row id="form"><Form /></Row>
        </Section>
        <Section title="D. From the other side" note="For what stands on that side of the page, such as a menu.">
          <Row id="start"><Opens button="Help topics" side="start" title="Help topics"><Terms /></Opens></Row>
        </Section>
      </Stack>
    </Container>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(<StrictMode><Sample /></StrictMode>);
