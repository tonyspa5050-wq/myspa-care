import type { SkinResultRecord } from "./types.ts";

/** Clearly fake record for portal testing. Not a real client. */
export const DEMO_SKIN_RESULT: SkinResultRecord = {
  email: "demo@myspa.care",
  firstName: "Demo",
  scanDate: "2026-12-15",
  overall: 78,
  metrics: {
    Pores: 62,
    Spots: 48,
    Wrinkles: 35,
    Texture: 70,
    Porphyrin: 41,
    Pigmentation: 55,
    Moisture: 68,
    "Sensitive Areas": 29,
    "Brown Areas": 44,
    "UV Damage": 51,
  },
  routine: [
    {
      product: "ICD Moisture Cleansing Oil",
      step: "1. Cleanse",
      why: "Lifts sunscreen and makeup without stripping the demo scan's moisture reading.",
      price: "$36",
    },
    {
      product: "Snow Enzyme Cleanser EX",
      step: "2. Second cleanse",
      why: "A gentle second cleanse for the demo texture and pore readings.",
      price: "$29",
    },
    {
      product: "Radiansome100 Concentrate",
      step: "3. Treat",
      why: "A concentrate step matched to the demo tone and spot readings.",
      price: "$80",
    },
    {
      product: "Calming Balance Gel",
      step: "4. Calm",
      why: "A light gel for the demo sensitive-area reading.",
      price: "$39",
    },
    {
      product: "Dermatology Cream",
      step: "5. Moisturize",
      why: "Seals in moisture after the demo scan.",
      price: "$66",
    },
    {
      product: "Moisture Layer Sunscreen SPF 50+",
      step: "6. Protect",
      why: "Daily SPF for the demo UV reading. Cosmetic care only.",
      price: "$36",
    },
  ],
  notes:
    "Fake demo record for testing the Your Skin Results portal. Not a real client. Shop: https://riman.com/myspa/en-us/skincare",
  approved: true,
};
