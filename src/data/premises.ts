import { sampleAnswers } from "./sample.ts";

interface Premises {
  /** The whole answer. This is what we save, and what the summary shows. */
  value: string;
  /** The same in two parts, for its card: short words, and what explains them. */
  label: string;
  hint: string;
  /** Its 3D picture. art/render.py draws it. */
  picture: string;
}

/** Dummy data. Types of premises in plain words. The first is the answer of Alex. We wrote the last three ourselves. */
export const premisesTypes: readonly Premises[] = [
  {
    value: sampleAnswers.business.premises,
    label: "One leased shop",
    hint: "With equipment kept on site",
    picture: "/premises/leased-shop.webp",
  },
  {
    value: "One owned shop with equipment kept on site",
    label: "One owned shop",
    hint: "With equipment kept on site",
    picture: "/premises/owned-shop.webp",
  },
  {
    value: "More than one shop or site",
    label: "More than one",
    hint: "Several shops or sites",
    picture: "/premises/several-shops.webp",
  },
  {
    value: "Home, or no fixed premises",
    label: "No shop",
    hint: "Home, or no fixed premises",
    picture: "/premises/home.webp",
  },
];

export function isPremises(text: string): boolean {
  return premisesTypes.some((type) => type.value === text);
}
