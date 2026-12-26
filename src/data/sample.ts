import type { PageAnswers } from "../state/types.ts";

/** The answers of Alex. Only Demo controls put them in the form. */
export const sampleAnswers: PageAnswers = {
  activity: { activity: "Retail bakery selling bread, cakes and pastries" },
  business: {
    businessName: "Willow Bakery",
    premises: "One leased shop with equipment kept on site",
    addressLine: "24 Willow Lane",
    town: "Bristol",
    postcode: "BS1 4QA",
    contactName: "Alex Morgan",
    email: "alex@willowbakery.example",
  },
  cover: { covers: ["public-liability", "business-equipment"], equipmentCover: 1500000 },
  details: {
    tradingSince: 2023,
    annualTurnover: 18000000,
    employees: 2,
    previousClaims: "none",
    coverStart: "2026-12-07",
  },
};

/** The count that Alex changes to. */
export const correctedEmployees = 4;
