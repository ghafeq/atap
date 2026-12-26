import { type ReactNode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Grid } from "../../../layout/components/grid.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { IconButton } from "../../button/icon-button.tsx";
import { Card, type CardVariant } from "../../card/card.tsx";
import { CardGroup } from "../../card/card-group.tsx";
import { Icon } from "../../icon/icon.tsx";
import { StatusTag } from "../../status-tag/status-tag.tsx";
import { Tabs } from "../../tabs/tabs.tsx";
import { PasswordInput } from "../../text-input/password-input.tsx";
import { TextInput } from "../../text-input/text-input.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "../../../elevation/tokens.css";
import "./card-example.css";

const PLAIN = ["default", "filled", "brand", "outline"] as const;
const PICTURES = ["picture-top", "picture-bottom", "picture-side", "picture-cover"] as const;
const VARIANTS = [...PLAIN, ...PICTURES] as const satisfies readonly CardVariant[];
const PRESS = ["nothing", "link", "button"] as const;
const isPlain = (variant: CardVariant): variant is (typeof PLAIN)[number] => (PLAIN as readonly string[]).includes(variant);

/** A drawn picture, so that the sample needs no file. */
const draw = (sky: string, hill: string, className?: string) => (
  <img alt="" className={className} src={`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${sky}"/><circle cx="236" cy="56" r="24" fill="white"/><path d="M0 180 96 72l64 72 48-44 112 80Z" fill="${hill}"/></svg>`)}`} />
);
const lake = draw("#9fd3e6", "#2d6a74");
const desert = draw("#f6cfa8", "#8a4b3c");
const snow = draw("#ffffff", "#cdd6f4");
const More = ({ of }: { of: string }) => <IconButton size="small" variant="ghost" icon="more" aria-label={`More for ${of}`} />;
const Avatar = ({ name }: { name: string }) => <span className="avatar font-body-small" aria-hidden="true">{name.split(" ").map((word) => word[0]).join("")}</span>;

function Star({ of }: { of: string }) {
  const [on, setOn] = useState(false);
  return <IconButton size="small" variant="ghost" icon="favourite" aria-label={`Favourite: ${of}`} pressed={on} onClick={() => setOn(!on)} />;
}

function Playground() {
  const [s, setS] = useState({
    variant: "picture-top" as CardVariant, press: "nothing" as (typeof PRESS)[number], title: "Travel insurance", description: "Covers trips of up to 60 days.",
    body: "", action: true, footer: true, disabled: false,
  });
  const [presses, setPresses] = useState(0);
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const look = isPlain(s.variant) ? { variant: s.variant } : { variant: s.variant, picture: lake };
  const parts = {
    ...look, title: s.title, description: s.description, children: s.body || undefined,
    action: s.action && <More of={s.title} />,
    footer: s.footer && <><Button variant="primary">Renew</Button><Button>Download</Button></>,
  };
  const props = [
    s.variant !== "default" && `variant="${s.variant}"`, !isPlain(s.variant) && 'picture={<img src="/lake.jpg" alt="" />}',
    s.press === "link" && 'href="/travel"', s.press === "button" && "onClick={open}", s.press === "button" && s.disabled && "disabled",
    `title=${JSON.stringify(s.title)}`, s.description && `description=${JSON.stringify(s.description)}`, s.action && "action={<IconButton … />}", s.footer && "footer={<Button … />}",
  ].filter(Boolean);
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage" id="stage">
          {s.press === "link" ? <Card {...parts} href="#stage" />
            : s.press === "button" ? <Card {...parts} disabled={s.disabled} onClick={() => setPresses(presses + 1)} />
            : <Card {...parts} />}
        </div>
        <pre className="code font-code"><code>{["<Card", ...props].join("\n  ") + (s.body ? `\n>\n  ${s.body}\n</Card>` : "\n/>")}</code></pre>
        <p className="quiet font-body-small font-numeric">Presses on the whole card: {presses}</p>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Variant" value={s.variant} options={VARIANTS} onChange={(variant) => set({ variant })} />
        <Choice label="A press on the card" value={s.press} options={PRESS} onChange={(press) => set({ press })} />
        <Words label="Title" value={s.title} onChange={(title) => set({ title })} />
        <Words label="Description" value={s.description} onChange={(description) => set({ description })} />
        <Words label="Content" value={s.body} onChange={(body) => set({ body })} />
        <div className="switches">
          <Switch label="Action" on={s.action} onChange={(action) => set({ action })} />
          <Switch label="Footer" on={s.footer} onChange={(footer) => set({ footer })} />
          <Switch label="Disabled" on={s.disabled} disabled={s.press !== "button"} onChange={(disabled) => set({ disabled })} />
        </div>
      </form>
    </div>
  );
}

const Person = ({ name, role }: { name: string; role: ReactNode }) => (
  <div className="person"><Avatar name={name} /><div><div className="fw-medium">{name}</div><div className="quiet">{role}</div></div></div>
);

function Examples() {
  const [asking, setAsking] = useState(true);
  return (
    <div className="wide" id="examples">
      <Card as="section" title="Sign in to your account" description="Enter your email and password.">
        <Stack>
          <TextInput label="Email" type="email" autoComplete="email" />
          <PasswordInput label="Password" autoComplete="current-password" />
          <Button variant="primary">Sign in</Button>
        </Stack>
      </Card>
      <Card title="Meeting notes" description="From the call with the client." footer={<><Avatar name="Olga Sand" /><Avatar name="Henri Lund" /><Avatar name="Jo West" /></>}>
        They want a new dashboard that works on a phone.
        <ol className="list"><li>New charts for each day and week</li><li>A simpler menu</li><li>Dark mode</li><li>Ready in six weeks</li></ol>
      </Card>
      <Card title="Team" action={<Button size="small" leadingIcon="plus">Invite</Button>}>
        <div className="people"><Person name="Jimmy Ross" role="UI designer" /><Person name="Dean Amber" role="UX designer" /><Person name="Anita John" role="Branding" /></div>
      </Card>
      <Card><Tabs label="Account" tabs={[{ value: "home", label: "Home", content: "Your latest news and updates." }, { value: "profile", label: "Profile", content: "Your name and photo." }, { value: "messages", label: "Messages", content: "No new messages." }]} /></Card>
      <Card lead={<Avatar name="Philip George" />} title="Philip George" description="@philip20" action={<><Button size="small">Follow</Button><More of="Philip George" /></>} footer={<><Star of="this post" /><span className="quiet">2.1K</span></>}>
        {draw("#1d3557", "#457b9d", "photo")}
        Lost in the colours of the night.
      </Card>
      <Card variant="picture-top" picture={desert} title="Trail shoe" description="Size 38, black and white" action={<Star of="Trail shoe" />} footer={<><span className="price"><span className="quiet font-body-small">Price</span><span className="font-value">€69.99</span></span><Button variant="primary" className="end">Add to cart</Button></>}>
        Comfort for the road, with a sole for the trail.
      </Card>
      <Card footer={<><Person name="Sam Green" role="@samg11" /><span className="stars end" role="img" aria-label="4 of 5 stars">{[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="rating" filled={n < 5} />)}</span></>}>
        This saved us so much time. The parts fit our projects, and we can choose from many options.
      </Card>
      {asking && (
        <Card title="Have a project in mind?" action={<IconButton size="small" variant="subtle" icon="close" aria-label="Close: Have a project in mind?" onClick={() => setAsking(false)} />} footer={<Button variant="primary">Contact our team</Button>}>
          Our team is happy to hear about your ideas and questions.
        </Card>
      )}
    </div>
  );
}

function Pressable() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Grid as="ul" type="cards" id="press">
        <li><Card title="Nothing" description="Without href or onClick. Only what is inside can be pressed." /></li>
        <li><Card href="#press" title="Link" description="The whole card goes to another page." action={<Star of="Link" />} /></li>
        <li><Card onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="more" title="Button" description="The whole card shows the details below." /></li>
        <li><Card onClick={() => setOpen(!open)} disabled title="Button, disabled" description="It cannot be pressed." /></li>
        <li><Card variant="filled" href="#press" title="Filled link" description="Any variant can be pressed." /></li>
        <li><Card variant="picture-cover" picture={lake} href="#press" title="Cover link" description="Also with a picture." /></li>
      </Grid>
      <p id="more" className="quiet" hidden={!open}>These are the details that the button card shows.</p>
    </>
  );
}

const buttons = <><Button variant="primary">Explore</Button><Button>Download</Button></>;

function Sample() {
  return (
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack>
          <h1 className="font-heading-xlarge">Card</h1>
          <PageSettings />
          <Playground />
        </Stack>
        <Section title="A. Types without a picture" note="Default is white with a soft shadow. Filled is quiet. Outline has a line in the colour of the brand.">
          <Grid as="ul" type="cards" id="plain">
            {PLAIN.map((variant) => <li key={variant}><Card variant={variant} title={variant[0]?.toUpperCase() + variant.slice(1)} description="Two weeks at the water, with a guide.">Boat trips and all meals are included.</Card></li>)}
          </Grid>
        </Section>
        <Section title="B. Types with a picture" note="At the top, at the bottom, at the side, or behind the words. The side one goes to the top if there is little room.">
          <div className="wide" id="pictures">
            <Card variant="picture-top" picture={lake} title="Picture at the top" description="Two weeks at the water." footer={buttons} />
            <Card variant="picture-bottom" picture={desert} title="Picture at the bottom" description="Ten days with a guide and a tent." />
            <Card variant="picture-side" picture={lake} title="Picture at the side" description="It is as high as the words." footer={<Button variant="primary">Explore</Button>} />
            <Card variant="picture-cover" picture={lake} title="Picture behind the words" description="A dark layer keeps the words readable." footer={buttons}>It works on every picture.</Card>
            <Card variant="picture-cover" picture={snow} title="On a white picture" description="The hardest case for white words.">Still easy to read.</Card>
          </div>
        </Section>
        <Section title="C. Cards that can be pressed" note="Give any card an href or an onClick. It then has a stronger edge and a coloured title. The heart works on its own."><Pressable /></Section>
        <Section title="D. Examples" note="The same Card, filled with our other components."><Examples /></Section>
        <Section title="E. Group" note="Cards that share their edges, as one block.">
          <div className="one">
            <CardGroup aria-label="Trips" id="group">
              <Card variant="picture-top" picture={lake} title="Lake trip" description="Two weeks at the water." footer={buttons} />
              <Card variant="picture-top" picture={desert} title="Desert trip" description="Ten days with a guide and a tent." footer={buttons} />
              <Card title="Mountain trip" description="A week in the snow." footer={buttons} />
            </CardGroup>
          </div>
        </Section>
        <Section title="F. Little room, and a card in a card" note="Long words wrap. The inner card is grey and has no shadow.">
          <div className="narrow" id="narrow"><Card variant="picture-side" picture={lake} title="Reisegepäckversicherung" description="All the terms of your insurance." action={<More of="Terms" />} footer={<StatusTag>Changed</StatusTag>} /></div>
          <div className="one" id="nested"><Card title="Your claim"><Card headingLevel={4} title="Broken window" description="Sent on 3 May" /></Card></div>
        </Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Sample />);
