"use client";

import { useRouter } from "next/navigation";
import { JourneyPanel } from "@/patterns/journey-page.tsx";
import { ProblemWords } from "@/patterns/problem-words.tsx";
import { useAtap } from "@/state/provider.tsx";
import "./not-found.css";

/** Some of the businesses that people can choose on the first page. */
const businesses = [
  ["Bookshop", "Hairdresser", "Café or coffee shop", "Electrician", "Florist", "Dog grooming", "Restaurant", "Bicycle shop"],
  ["Plumbing", "Tea room", "Photographer", "Retail bakery", "Garden centre", "Carpentry", "Pet shop", "Brewery"],
  ["Toy and game shop", "Roofing", "Food truck", "Clothing shop", "Butcher", "Furniture making", "Sandwich shop", "Tiling"],
];

/** Enough for a large screen. What does not fit is cut off at the edge of the panel. */
const rows = [...businesses, ...businesses, ...businesses, ...businesses].map((names) => [...names, ...names]);

/** Only a picture. Nothing in it can be pressed, and screen readers skip it. */
function BusinessRows() {
  return (
    <div className="not-found-rows" aria-hidden="true">
      {rows.map((names, index) => (
        <div key={index} className="not-found-row">
          {names.map((name, place) => <span key={place} className="not-found-business">{name}</span>)}
        </div>
      ))}
    </div>
  );
}

export default function NotFoundPage() {
  const { nextStep } = useAtap();
  const router = useRouter();
  return (
    <JourneyPanel fills>
      <div className="not-found">
        <BusinessRows />
        <ProblemWords
          lead={<p className="not-found-number">404</p>}
          title="We cannot find this page"
          description="The address may be wrong. You can go on from where you were."
          action={{ label: "Go to Atap", onPress: () => router.push(nextStep) }}
        />
        <BusinessRows />
      </div>
    </JourneyPanel>
  );
}
