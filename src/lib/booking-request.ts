import { SALON, TIMES, type SelectedService } from "../data/salon.ts";

export const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/tonyspa5050@gmail.com";

export type BookingTime = (typeof TIMES)[number];

export type BookingFields = {
  name: string;
  phone: string;
  email: string;
  day: string;
  time: BookingTime;
  note: string;
  agreed: boolean;
  selected: SelectedService[];
  honey?: string;
};

export type BookingErrors = {
  name?: string;
  contact?: string;
  email?: string;
  agreed?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateBooking(fields: BookingFields): BookingErrors {
  const errors: BookingErrors = {};
  const name = fields.name.trim();
  const phone = fields.phone.trim();
  const email = fields.email.trim();

  if (!name) {
    errors.name = "Please enter your name.";
  }

  if (email && !EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!phone && !email) {
    errors.contact = "Please add a phone number or email so the salon can reach you.";
  }

  if (!fields.agreed) {
    errors.agreed = "Please agree to the Spa Policy before sending your request.";
  }

  return errors;
}

export function hasBookingErrors(errors: BookingErrors) {
  return Boolean(errors.name || errors.contact || errors.email || errors.agreed);
}

export function selectedServicesLabel(selected: SelectedService[]) {
  if (!selected.length) return "None selected — please help me choose";
  return selected
    .map((item) => `${item.name} (${item.price})${item.deposit ? ` — ${item.deposit}` : ""}`)
    .join("; ");
}

export function buildRequestSummary(fields: BookingFields) {
  return [
    `Hello ${SALON.name}, I would like to book:`,
    fields.selected.length
      ? fields.selected
          .map((item) => `- ${item.name} (${item.price})${item.deposit ? ` — ${item.deposit}` : ""}`)
          .join("\n")
      : "- (please help me choose)",
    `Name: ${fields.name.trim() || "—"}`,
    `Phone: ${fields.phone.trim() || "—"}`,
    `Email: ${fields.email.trim() || "—"}`,
    `Day: ${fields.day.trim() || "—"}`,
    `Time: ${fields.time}`,
    fields.note.trim() ? `Note: ${fields.note.trim()}` : "",
    fields.agreed ? "Policy: I have read and accept the booking policy." : "",
  ]
    .filter((line) => line !== "")
    .join("\n");
}

export function buildFormSubmitPayload(fields: BookingFields) {
  const name = fields.name.trim();
  const email = fields.email.trim();
  const payload: Record<string, string> = {
    _subject: fields.selected.length
      ? `CT Nails & Spa — New Service Request from ${name}`
      : `CT Nails & Spa — New Inquiry from ${name}`,
    _template: "table",
    _captcha: "false",
    _honey: fields.honey ?? "",
    Name: name,
    Phone: fields.phone.trim() || "—",
    Email: email || "—",
    "Selected Services": selectedServicesLabel(fields.selected),
    "Preferred Day": fields.day.trim() || "—",
    "Time of Day": fields.time,
    Note: fields.note.trim() || "—",
    "Spa Policy Agreed": "Yes",
    "Request Summary": buildRequestSummary({ ...fields, agreed: true }),
  };

  if (email) {
    payload._replyto = email;
  }

  return payload;
}

export async function submitBookingRequest(fields: BookingFields) {
  const response = await fetch(FORMSUBMIT_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(buildFormSubmitPayload(fields)),
  });

  const data = (await response.json().catch(() => null)) as
    | { success?: boolean | string; message?: string }
    | null;
  const success = data?.success === true || data?.success === "true";

  if (!response.ok || !success) {
    throw new Error(data?.message || "Could not send the request.");
  }

  return data;
}
