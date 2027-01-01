export const M6_METRICS = [
  "Pores",
  "Spots",
  "Wrinkles",
  "Texture",
  "Porphyrin",
  "Pigmentation",
  "Moisture",
  "Sensitive Areas",
  "Brown Areas",
  "UV Damage",
] as const;

export type M6MetricName = (typeof M6_METRICS)[number];

export type SkinRoutineStep = {
  product: string;
  step: string;
  why: string;
  price: string;
};

export type SkinResultRecord = {
  email: string;
  firstName: string;
  scanDate: string;
  overall: number;
  metrics: Record<M6MetricName, number>;
  routine: SkinRoutineStep[];
  notes: string;
  approved: boolean;
};

export type PublicSkinResult = Omit<SkinResultRecord, "email" | "approved">;

export const SKIN_RESULTS_CODE_MESSAGE =
  "If we have results for this email, a code is on its way.";

export const SKIN_RESULTS_DISCLAIMER =
  "Skin checks are cosmetic, not a medical diagnosis. Recommendations reviewed by our licensed esthetician. Price may vary depending on your requests or skin needs.";

export const RIMAN_SHOP_URL = "https://riman.com/myspa/en-us/skincare";

export const SKIN_RESULTS_PRODUCTS = [
  { product: "ICD Moisture Cleansing Oil", price: "$36" },
  { product: "Snow Enzyme Cleanser EX", price: "$29" },
  { product: "Dermatology First Package", price: "$99" },
  { product: "Calming Balance Gel", price: "$39" },
  { product: "Radiansome100 Concentrate", price: "$80" },
  { product: "Dermatology Cream", price: "$66" },
  { product: "Multi Stick Balm", price: "$29" },
  { product: "Moisture Layer Sunscreen SPF 50+", price: "$36" },
  { product: "RIMAN Facial + M6 Skin Check", price: "from $45" },
] as const;
