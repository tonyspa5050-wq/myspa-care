import type { SelectedService } from "../data/salon.ts";

export const CONSULTATION_TOPICS = [
  "Skin Care & Facials",
  "Laser Hair Reduction",
  "Eyebrow Permanent Makeup",
  "Nails / Lashes",
  "Other",
] as const;

export type ConsultationTopic = (typeof CONSULTATION_TOPICS)[number];

export const CONSULTATION_TOPIC_REQUIRED =
  "Please choose what your consultation is for.";
export const CONSULTATION_OTHER_REQUIRED =
  "Please tell us what your consultation is for.";
export const CONSULTATION_OTHER_MAX_LENGTH = 80;

export function isSpecificLaserConsultation(item: { id: string; name: string }) {
  const name = item.name.trim().toLowerCase();
  return item.id === "laser-consult-specific" || /\bfree laser consultation\b/.test(name);
}

export function isGeneralFreeConsultation(item: { id: string; name: string }) {
  if (isSpecificLaserConsultation(item)) return false;
  const name = item.name.trim().toLowerCase();
  if (name.includes("m6") || name.includes("skin analysis")) return false;
  if (item.id === "laser-consult") return true;
  return /\bfree consultation\b/.test(name);
}

export function needsConsultationTopic(selected: { id: string; name: string }[]) {
  return selected.some(isGeneralFreeConsultation);
}

export function defaultConsultationTopic(selected: { id: string; name: string }[]) {
  if (
    needsConsultationTopic(selected) &&
    selected.some(isSpecificLaserConsultation)
  ) {
    return "Laser Hair Reduction" satisfies ConsultationTopic;
  }
  return "";
}

export function isConsultationTopic(value: string): value is ConsultationTopic {
  return (CONSULTATION_TOPICS as readonly string[]).includes(value);
}

export function consultationTopicLabel(topic: string, otherText = "") {
  const trimmedTopic = topic.trim();
  if (!trimmedTopic) return "";
  if (trimmedTopic === "Other") {
    return otherText.replace(/\s+/g, " ").trim().slice(0, CONSULTATION_OTHER_MAX_LENGTH);
  }
  return isConsultationTopic(trimmedTopic) ? trimmedTopic : "";
}

export function labeledConsultationName(name: string, topicLabel: string) {
  const base = name.replace(/\s+for all new clients$/i, "").trim() || "Free consultation";
  return `${base} — ${topicLabel}`;
}

export function applyConsultationTopic(
  selected: SelectedService[],
  topic: string,
  otherText = "",
): SelectedService[] {
  const topicLabel = consultationTopicLabel(topic, otherText);
  if (!topicLabel || !needsConsultationTopic(selected)) return selected;
  return selected.map((item) =>
    isGeneralFreeConsultation(item)
      ? { ...item, name: labeledConsultationName(item.name, topicLabel) }
      : item,
  );
}

export function consultationTopicError(
  selected: { id: string; name: string }[],
  topic: string,
  otherText = "",
) {
  if (!needsConsultationTopic(selected)) return undefined;
  const trimmedTopic = topic.trim();
  if (!trimmedTopic || !isConsultationTopic(trimmedTopic)) {
    return CONSULTATION_TOPIC_REQUIRED;
  }
  if (trimmedTopic === "Other" && !consultationTopicLabel(trimmedTopic, otherText)) {
    return CONSULTATION_OTHER_REQUIRED;
  }
  return undefined;
}
