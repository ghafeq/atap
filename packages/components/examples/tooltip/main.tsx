import { type ReactNode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { IconButton, type StandaloneIcon } from "../../button/icon-button.tsx";
import { LinkButton } from "../../button/link-button.tsx";
import { Tooltip } from "../../tooltip/tooltip.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "./tooltip.css";

const SIDES = ["top", "bottom", "start", "end"] as const;
const BAR: [StandaloneIcon, string, string?][] = [
  ["back", "Back"], ["search", "Search", "⌘K"], ["plus", "Add a person"], ["bookmark", "Save for later"], ["more", "More"], ["close", "Close", "Esc"],
];

function Playground() {
  const [s, setS] = useState({ text: "Sends a copy to your broker", shortcut: "", side: "top" as (typeof SIDES)[number] });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const code = [`text="${s.text}"`, s.shortcut && `shortcut="${s.shortcut}"`, s.side !== "top" && `side="${s.side}"`].filter(Boolean).join(" ");
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage" id="stage"><Row className="sides"><Tooltip text={s.text} shortcut={s.shortcut || undefined} side={s.side}><Button>Share</Button></Tooltip></Row></div>
        <pre className="code font-code"><code>{`<Tooltip ${code}>\n  <Button>Share</Button>\n</Tooltip>`}</code></pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Words label="Text" value={s.text} onChange={(text) => set({ text })} />
        <Words label="Shortcut" value={s.shortcut} onChange={(shortcut) => set({ shortcut })} />
        <Choice label="Side" value={s.side} options={SIDES} onChange={(side) => set({ side })} />
      </form>
    </div>
  );
}

/** Five times slower, to judge the movement by eye. Never in a product. */
const SLOW = Object.fromEntries(Object.entries({ feedback: 120, "feedback-exit": 100 }).map(([name, ms]) => [`--motion-duration-${name}`, `${ms * 5}ms`]));

function Bar() {
  const [slow, setSlow] = useState(false);
  return (
    <Stack>
      <Switch label="Slow motion" on={slow} onChange={setSlow} />
      <div><div className="bar" id="bar" role="group" aria-label="Tools" style={slow ? SLOW : undefined}>
        {BAR.map(([icon, name, shortcut]) => (
          <Tooltip key={name} text={name} shortcut={shortcut}><IconButton variant="ghost" icon={icon} aria-label={name} /></Tooltip>
        ))}
      </div></div>
    </Stack>
  );
}

const Block = ({ children }: { children: ReactNode }) => <Container as="main" className="page"><Stack gap="section">{children}</Stack></Container>;

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <Block>
      <Stack><h1 className="font-heading-xlarge">Tooltip</h1><PageSettings /></Stack>
      <Playground />
      <Section title="A. Movement" note="Rest on one: it grows out of its button. Move along the bar: the next ones are just there."><Bar /></Section>
      <Section title="B. Sides" note="It grows away from its button, and the arrow points back.">
        <Row className="sides" gap="medium" id="sides">{SIDES.map((side) => <Tooltip key={side} text={`Side: ${side}`} side={side}><Button>{side}</Button></Tooltip>)}</Row>
      </Section>
      <Section title="C. Little room" note="It stays inside the window, and the arrow stays with the button. Long words wrap.">
        <div className="edges" id="edges">
          <Tooltip text="Compares this policy with the others that you saved, line by line"><Button>Compare</Button></Tooltip>
          <Tooltip text="Opens in a new tab"><LinkButton href="#edges" trailingIcon="next">Full terms</LinkButton></Tooltip>
        </div>
      </Section>
    </Block>,
  );
}
