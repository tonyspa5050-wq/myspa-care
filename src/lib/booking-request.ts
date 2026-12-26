import { SALON, type SelectedService } from "../data/salon.ts";
import { publicAppointmentUrl, type SavedAppointment } from "./appointments.ts";
import {
  formatDisplayDate,
  formatDisplayTime,
  isIsoDate,
  isSlotTime,
} from "./salon-time.ts";

export const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/tonyspa5050@gmail.com";

export type BookingFields = {
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  note: string;
  agreed: boolean;
  selected: SelectedService[];
  honey?: string;
  appointment?: SavedAppointment;
};

export type BookingErrors = {
  name?: string;
  contact?: string;
  email?: string;
  date?: string;
  time?: string;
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

  if (!isIsoDate(fields.date)) {
    errors.date = "Please pick a date on the calendar.";
  }

  if (!isSlotTime(fields.time)) {
    errors.time = "Please pick an open time.";
  }

  if (!fields.agreed) {
    errors.agreed = "Please agree to the Spa Policy before sending your request.";
  }

  return errors;
}

export function hasBookingErrors(errors: BookingErrors) {
  return Boolean(
    errors.name || errors.contact || errors.email || errors.date || errors.time || errors.agreed,
  );
}

export function selectedServicesLabel(selected: SelectedService[]) {
  if (!selected.length) return "None selected — please help me choose";
  return selected
    .map((item) => `${item.name} (${item.price})${item.deposit ? ` — ${item.deposit}` : ""}`)
    .join("; ");
}

export function bookingDateLabel(fields: BookingFields) {
  return isIsoDate(fields.date) ? formatDisplayDate(fields.date) : "—";
}

export function bookingTimeLabel(fields: BookingFields) {
  return isSlotTime(fields.time) ? formatDisplayTime(fields.time) : "—";
}

export function appointmentLinkFor(fields: BookingFields) {
  if (fields.appointment) return publicAppointmentUrl(fields.appointment);
  return "";
}

export function buildRequestSummary(fields: BookingFields) {
  const appointmentLink = appointmentLinkFor(fields);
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
    `Date: ${bookingDateLabel(fields)}`,
    `Time: ${bookingTimeLabel(fields)}`,
    appointmentLink ? `Appointment: ${appointmentLink}` : "",
    fields.note.trim() ? `Note: ${fields.note.trim()}` : "",
    fields.agreed ? "Policy: I have read and accept the booking policy." : "",
  ]
    .filter((line) => line !== "")
    .join("\n");
}

export function buildAutoresponse(fields: BookingFields) {
  return [
    `Thank you for requesting a time at ${SALON.name}.`,
    `Date: ${bookingDateLabel(fields)}`,
    `Time: ${bookingTimeLabel(fields)} Eastern`,
    `View your appointment: ${appointmentLinkFor(fields) || "https://myspa.care/appointment"}`,
    `The salon will reach out to confirm. Call ${SALON.phoneDisplay} if you need help.`,
  ].join("\n");
}

export function buildFormSubmitPayload(fields: BookingFields) {
  const name = fields.name.trim();
  const email = fields.email.trim();
  const appointmentLink = appointmentLinkFor(fields);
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
    Date: bookingDateLabel(fields),
    Time: `${bookingTimeLabel(fields)} Eastern`,
    "Appointment Link": appointmentLink || "—",
    Note: fields.note.trim() || "—",
    "Spa Policy Agreed": "Yes",
    "Request Summary": buildRequestSummary({ ...fields, agreed: true }),
  };

  if (email) {
    payload._replyto = email;
    payload.email = email;
    payload._autoresponse = buildAutoresponse(fields);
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
