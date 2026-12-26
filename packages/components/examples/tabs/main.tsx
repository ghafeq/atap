import { type ReactNode, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { type IconTab, type Tab, Tabs } from "../../tabs/tabs.tsx";
import { TextInput } from "../../text-input/text-input.tsx";
import { PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./tabs-example.css";

const text = (words: string): ReactNode => <p>{words}</p>;

const CLAIM: Tab[] = [
  { value: "details", label: "Details", content: text("The window broke on 12 March, during the storm. The repair costs €420.") },
  { value: "photos", label: "Photos", content: text("Two photos: the window from inside, and the street.") },
  { value: "payments", label: "Payments", content: text("Nothing is paid yet. You get the money within five days after we approve.") },
];
const MANY: Tab[] = ["Home", "Travel", "Car", "Health", "Dental", "Pets", "Legal help", "Phone", "Bicycle", "Boat"].map((label) => ({
  value: label, label, content: text(`What your ${label.toLowerCase()} insurance covers, and what it does not.`),
}));
const COUNTS: Tab[] = [
  { value: "open", label: "Open", count: 8, countLabel: "8 claims", content: text("Eight claims wait for you.") },
  { value: "waiting", label: "Waiting for others", count: 3, countLabel: "3 claims", content: text("Three claims wait for a photo or a signature.") },
  { value: "closed", label: "Closed", count: 126, countLabel: "126 claims", content: text("126 claims are done.") },
];
const ICONS: IconTab[] = [
  { value: "search", label: "Search", icon: "search", content: text("Search all claims.") },
  { value: "dates", label: "Calendar", icon: "calendar", content: text("Your appointments this week.") },
  { value: "saved", label: "Saved", icon: "bookmark", content: text("The claims you saved for later.") },
  { value: "liked", label: "Favourites", icon: "favourite", content: text("The people you often work with.") },
];
const WITH_ICONS: Tab[] = [
  { value: "profile", label: "Profile", icon: "user", content: <TextInput label="Your name" hint="What you type stays when you go to another tab." /> },
  { value: "documents", label: "Documents", icon: "file", content: text("Your policy and your letters.") },
  { value: "settings", label: "Settings", icon: "settings", content: text("Language and messages.") },
  { value: "locked", label: "Admin", icon: "locked", disabled: true, content: text("Only for admins.") },
];

function Sample() {
  const [slow, setSlow] = useState(false);
  return (
    <Container className={slow ? "slow" : undefined}>
      <Stack gap="xlarge">
        <Stack>
          <h1 className="font-display">Tabs</h1>
          <PageSettings />
          <Switch label="Slow motion" on={slow} onChange={setSlow} />
        </Stack>
        <Section title="A. Row (Tabs 1)" note="Press a tab: the pill slides. The words under the pointer grow.">
          <div id="row"><Tabs label="Claim" tabs={CLAIM} /></div>
        </Section>
        <Section title="B. Many tabs (Tabs 14)" note="The row scrolls, with a scroll bar under it. A faded side shows that there is more, and the chosen tab comes into view.">
          <div id="many" className="narrow"><Tabs label="Insurance" tabs={MANY} /></div>
        </Section>
        <Section title="C. Column (Tabs 15)" note="The content stands beside it, or under it on a small phone.">
          <div id="column"><Tabs label="Claim, as a column" orientation="vertical" tabs={CLAIM} /></div>
        </Section>
        <Section title="D. Column with only icons (Tabs 21)" note="The icon under the pointer grows. Every icon shows its name in a tooltip.">
          <div id="icons"><Tabs label="Views" orientation="vertical" iconOnly tabs={ICONS} /></div>
        </Section>
        <Section title="E. Column with numbers (Tabs 23)" note="Above 99 it says 99+.">
          <div id="counts"><Tabs label="Claims" orientation="vertical" tabs={COUNTS} /></div>
        </Section>
        <Section title="F. More ways to combine them" note="Icons with words and one that is off, and a row with only icons.">
          <Stack id="mixed">
            <Tabs label="Account" tabs={WITH_ICONS} />
            <Tabs label="Views, as a row" iconOnly tabs={ICONS} />
          </Stack>
        </Section>
      </Stack>
    </Container>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(<StrictMode><Sample /></StrictMode>);
