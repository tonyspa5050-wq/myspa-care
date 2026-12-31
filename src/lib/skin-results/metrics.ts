import { M6_METRICS, type M6MetricName } from "./types.ts";

const NOTES: Record<M6MetricName, string> = {
  Pores: "This reading shows how visible pores looked on the scan.",
  Spots: "This reading shows surface spots the scan picked up.",
  Wrinkles: "This reading shows fine lines the scan picked up.",
  Texture: "This reading shows how even the skin surface looked.",
  Porphyrin: "This reading is linked to oil and congestion on the scan.",
  Pigmentation: "This reading shows uneven tone the scan picked up.",
  Moisture: "This reading shows how hydrated the skin looked.",
  "Sensitive Areas": "This reading shows areas that looked more reactive.",
  "Brown Areas": "This reading shows brown-tone areas the scan picked up.",
  "UV Damage": "This reading shows sun-related change the scan picked up.",
};

export const OVERALL_SCORE_SCALE =
  "Higher scores mean healthier-looking skin. Lower scores show where your skin needs the most care.";

export function metricNote(name: M6MetricName, value: number) {
  const care =
    value < 50
      ? "A lower score means this area needs the most care."
      : "A higher score means this area looks healthier.";
  return `${NOTES[name]} The scan score is ${value}%. ${care}`;
}

export function clampPercent(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, Math.round(number)));
}

export function normalizeMetrics(input: unknown): Record<M6MetricName, number> {
  const source = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  return Object.fromEntries(M6_METRICS.map((name) => [name, clampPercent(source[name])])) as Record<
    M6MetricName,
    number
  >;
}
