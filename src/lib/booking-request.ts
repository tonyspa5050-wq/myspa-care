import {
  BOOKING_DEPOSIT_INSTRUCTIONS,
  SALON,
  bookingDurationMinutes,
  type SelectedService,
} from "../data/salon.ts";
import { publicAppointmentUrl, type SavedAppointment } from "./appointments.ts";
import {
  applyConsultationTopic,
  consultationTopicError,
} from "./consultation-topic.ts";
import {
  bookingEndTime,
  formatDisplayDate,
  formatDisplayTime,
  isIsoDate,
  isSlotTime,
} from "./salon-time.ts";

export const FORMSUBMIT_ENDPOINT = "https://sendm8.com/f/tonyspa5050@gmail.com";
export const BOOKING_API_PATH = "/api/booking";
export const BOOKING_SUBMIT_TIMEOUT_MS = 30_000;
export const BOOKING_STILL_SENDING_MS = 4_000;
export const FORMSUBMIT_PAGE_URL = "https://www.myspa.care/";

export type BookingFields = {
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  note: string;
  agreed: boolean;
  consent: boolean;
  selected: SelectedService[];
  consultationTopic?: string;
  consultationOther?: string;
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
  consent?: string;
  consultation?: string;
};

export function labeledBookingSelected(fields: BookingFields) {
  return applyConsultationTopic(
    fields.selected,
    fields.consultationTopic ?? "",
    fields.consultationOther ?? "",
  );
}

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

  if (!fields.consent) {
    errors.consent =
      "Please accept the Terms & Conditions and consent before sending your request.";
  }

  const consultation = consultationTopicError(
    fields.selected,
    fields.consultationTopic ?? "",
    fields.consultationOther ?? "",
  );
  if (consultation) {
    errors.consultation = consultation;
  }

  return errors;
}

export function hasBookingErrors(errors: BookingErrors) {
  return Boolean(
    errors.name ||
      errors.contact ||
      errors.email ||
      errors.date ||
      errors.time ||
      errors.agreed ||
      errors.consent ||
      errors.consultation,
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
  if (!isSlotTime(fields.time)) return "—";
  const duration = bookingDurationMinutes(fields.selected);
  return `${formatDisplayTime(fields.time)}–${formatDisplayTime(bookingEndTime(fields.time, duration))}`;
}

export function appointmentLinkFor(fields: BookingFields) {
  if (!fields.appointment) return "";
  return publicAppointmentUrl({
    ...fields.appointment,
    services: labeledBookingSelected(fields).map((item) => item.name),
  });
}

export function buildRequestSummary(fields: BookingFields) {
  const appointmentLink = appointmentLinkFor(fields);
  const selected = labeledBookingSelected(fields);
  return [
    `Hello ${SALON.name}, I would like to book:`,
    selected.length
      ? selected
          .map(
            (item) => `- ${item.name} (${item.price})${item.deposit ? ` — ${item.deposit}` : ""}`,
          )
          .join("\n")
      : "- (please help me choose)",
    `Name: ${fields.name.trim() || "—"}`,
    `Phone: ${fields.phone.trim() || "—"}`,
    `Email: ${fields.email.trim() || "—"}`,
    `Date: ${bookingDateLabel(fields)}`,
    `Time: ${bookingTimeLabel(fields)}`,
    `Duration: ${bookingDurationMinutes(fields.selected)} min`,
    appointmentLink ? `Appointment: ${appointmentLink}` : "",
    fields.note.trim() ? `Note: ${fields.note.trim()}` : "",
    fields.agreed ? "Policy: I have read and accept the booking policy." : "",
    fields.consent ? "Terms & Consent Accepted: Yes" : "",
  ]
    .filter((line) => line !== "")
    .join("\n");
}

export function buildAutoresponse(fields: BookingFields) {
  return [
    `Thank you for requesting a time at ${SALON.name}.`,
    `Service: ${selectedServicesLabel(labeledBookingSelected(fields))}`,
    `Date: ${bookingDateLabel(fields)}`,
    `Time: ${bookingTimeLabel(fields)} Eastern`,
    `Duration: ${bookingDurationMinutes(fields.selected)} min`,
    `View your appointment: ${appointmentLinkFor(fields) || "https://myspa.care/appointment"}`,
    `${SALON.name}`,
    SALON.address,
    `Call ${SALON.phoneDisplay} if you need help.`,
    BOOKING_DEPOSIT_INSTRUCTIONS,
    "Pay page: https://www.myspa.care/pay",
    "The salon will reach out to confirm.",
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
    "Selected Services": selectedServicesLabel(labeledBookingSelected(fields)),
    Date: bookingDateLabel(fields),
    Time: `${bookingTimeLabel(fields)} Eastern`,
    Duration: `${bookingDurationMinutes(fields.selected)} min`,
    "Appointment Link": appointmentLink || "—",
    Note: fields.note.trim() || "—",
    "Spa Policy Agreed": "Yes",
    "Terms & Consent Accepted": "Yes",
    "Salon Address": SALON.address,
    "Salon Phone": SALON.phoneDisplay,
    "Deposit Reminder": BOOKING_DEPOSIT_INSTRUCTIONS,
    "Pay Page": "https://www.myspa.care/pay",
    "Request Summary": buildRequestSummary({ ...fields, agreed: true, consent: true }),
  };

  if (email) {
    payload._replyto = email;
    payload.email = email;
    // FormSubmit does not send _autoresponse for AJAX posts or when captcha is off.
    // _cc works with AJAX and sends the customer the same appointment record.
    payload._cc = email;
    payload["Customer Confirmation"] = buildAutoresponse(fields);
    payload._autoresponse = buildAutoresponse(fields);
  }

  return payload;
}

export type FormSubmitOutcome = "sent" | "rejected" | "ambiguous";

export type BookingSubmitResult = {
  outcome: "sent" | "ambiguous";
};

export class BookingNetworkError extends Error {
  constructor(message = "The booking request could not be sent because the device is offline.") {
    super(message);
    this.name = "BookingNetworkError";
  }
}

export type SubmitBookingOptions = {
  fetch?: typeof fetch;
  timeoutMs?: number;
  isOnline?: () => boolean;
};

function defaultIsOnline() {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}

export function isAbortError(error: unknown) {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

export function parseFormSubmitBody(text: string): {
  success?: boolean | string;
  message?: string;
} | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed) as { success?: boolean | string; message?: string };
  } catch {
    const jsonMatch = trimmed.match(/\{[\s\S]*"success"[\s\S]*\}/);
    if (!jsonMatch) return null;
    try {
      return JSON.parse(jsonMatch[0]) as { success?: boolean | string; message?: string };
    } catch {
      return null;
    }
  }
}

export function interpretFormSubmitResponse(status: number, bodyText: string): FormSubmitOutcome {
  const data = parseFormSubmitBody(bodyText) as
    | { success?: boolean | string; message?: string; ok?: boolean; pending?: string }
    | null;
  if (data?.ok === true && !data.pending) return "sent";
  if (data?.ok === false || data?.pending) return "rejected";
  if (data?.success === true || data?.success === "true") return "sent";
  if (data?.success === false || data?.success === "false") return "rejected";

  const lowered = bodyText.toLowerCase();
  if (
    lowered.includes("the form was submitted successfully") ||
    lowered.includes('"success":"true"') ||
    lowered.includes('"success": "true"')
  ) {
    return "sent";
  }

  if (
    status === 403 ||
    lowered.includes("just a moment") ||
    lowered.includes("cf-mitigated") ||
    lowered.includes("challenge-platform")
  ) {
    return "rejected";
  }

  if (status >= 400 && data?.message) return "rejected";
  return "ambiguous";
}

export function serializeBookingFields(fields: BookingFields) {
  return {
    name: fields.name,
    phone: fields.phone,
    email: fields.email,
    date: fields.date,
    time: fields.time,
    note: fields.note,
    agreed: fields.agreed,
    consent: fields.consent,
    selected: fields.selected,
    consultationTopic: fields.consultationTopic ?? "",
    consultationOther: fields.consultationOther ?? "",
    honey: fields.honey ?? "",
    appointment: fields.appointment,
  };
}

export function parseBookingFields(input: unknown): BookingFields | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (typeof value.name !== "string") return null;
  if (typeof value.phone !== "string") return null;
  if (typeof value.email !== "string") return null;
  if (typeof value.date !== "string") return null;
  if (typeof value.time !== "string") return null;
  if (typeof value.note !== "string") return null;
  if (typeof value.agreed !== "boolean") return null;
  if (typeof value.consent !== "boolean") return null;
  if (!Array.isArray(value.selected)) return null;

  const selected = value.selected.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const service = item as Record<string, unknown>;
    if (typeof service.id !== "string" || typeof service.name !== "string") return [];
    if (typeof service.price !== "string") return [];
    return [
      {
        id: service.id,
        name: service.name,
        price: service.price,
        deposit: typeof service.deposit === "string" ? service.deposit : undefined,
      },
    ];
  });

  let appointment: BookingFields["appointment"];
  if (value.appointment && typeof value.appointment === "object") {
    const saved = value.appointment as Record<string, unknown>;
    if (
      typeof saved.ref === "string" &&
      typeof saved.name === "string" &&
      typeof saved.date === "string" &&
      typeof saved.time === "string" &&
      Array.isArray(saved.services) &&
      typeof saved.note === "string" &&
      typeof saved.createdAt === "string"
    ) {
      appointment = {
        ref: saved.ref,
        name: saved.name,
        date: saved.date,
        time: saved.time,
        services: saved.services.filter((item): item is string => typeof item === "string"),
        note: saved.note,
        createdAt: saved.createdAt,
      };
    }
  }

  return {
    name: value.name,
    phone: value.phone,
    email: value.email,
    date: value.date,
    time: value.time,
    note: value.note,
    agreed: value.agreed,
    consent: value.consent,
    selected,
    consultationTopic: typeof value.consultationTopic === "string" ? value.consultationTopic : "",
    consultationOther: typeof value.consultationOther === "string" ? value.consultationOther : "",
    honey: typeof value.honey === "string" ? value.honey : "",
    appointment,
  };
}

async function readResponseText(response: Response) {
  try {
    return await response.text();
  } catch {
    return "";
  }
}

export async function postFormSubmitPayload(
  payload: Record<string, string>,
  options: SubmitBookingOptions = {},
): Promise<FormSubmitOutcome> {
  const fetchImpl = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? BOOKING_SUBMIT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Referer: FORMSUBMIT_PAGE_URL,
        Origin: "https://www.myspa.care",
      },
      body: JSON.stringify({
        ...payload,
        _gotcha: payload._honey ?? "",
        _url: payload._url ?? FORMSUBMIT_PAGE_URL,
      }),
      signal: controller.signal,
    });
    const bodyText = await readResponseText(response);
    const outcome = interpretFormSubmitResponse(response.status, bodyText);
    if (outcome !== "sent") {
      console.error("FormSubmit did not confirm the booking email", response.status, outcome);
    }
    return outcome;
  } catch (error) {
    if (isAbortError(error)) return "ambiguous";
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function postFormSubmit(
  fields: BookingFields,
  options: SubmitBookingOptions = {},
): Promise<FormSubmitOutcome> {
  return postFormSubmitPayload(
    {
      ...buildFormSubmitPayload(fields),
      _url: FORMSUBMIT_PAGE_URL,
    },
    options,
  );
}

export async function relayBookingRequest(
  fields: BookingFields,
  options: SubmitBookingOptions = {},
): Promise<BookingSubmitResult> {
  if (fields.honey?.trim()) {
    return { outcome: "sent" };
  }

  const errors = validateBooking(fields);
  if (hasBookingErrors(errors)) {
    throw new Error("Please complete the booking form before sending.");
  }

  try {
    const outcome = await postFormSubmit(fields, options);
    if (outcome === "rejected") {
      throw new Error("FormSubmit rejected the booking request.");
    }
    return { outcome: outcome === "sent" ? "sent" : "ambiguous" };
  } catch (error) {
    if (error instanceof Error && error.message === "FormSubmit rejected the booking request.") {
      throw error;
    }
    return { outcome: "ambiguous" };
  }
}

export async function submitBookingRequest(
  fields: BookingFields,
  options: SubmitBookingOptions = {},
): Promise<BookingSubmitResult> {
  const isOnline = options.isOnline ?? defaultIsOnline;
  if (!isOnline()) {
    throw new BookingNetworkError();
  }

  const fetchImpl = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? BOOKING_SUBMIT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(BOOKING_API_PATH, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(serializeBookingFields(fields)),
      signal: controller.signal,
    });
    const bodyText = await readResponseText(response);

    if (response.status === 400) {
      throw new Error("Please refresh this page, check both boxes, and send again.");
    }

    const data = parseFormSubmitBody(bodyText) as {
      ok?: boolean;
      outcome?: string;
      rejected?: boolean;
    } | null;
    if (data?.ok === true && data.outcome === "sent") {
      return { outcome: "sent" };
    }
  } catch (error) {
    if (error instanceof BookingNetworkError) throw error;
    if (!isOnline()) throw new BookingNetworkError();
    if (
      error instanceof Error &&
      error.message === "Please refresh this page, check both boxes, and send again."
    ) {
      throw error;
    }
  } finally {
    clearTimeout(timer);
  }

  try {
    const outcome = await postFormSubmit(fields, { ...options, fetch: fetchImpl });
    if (outcome === "sent") return { outcome: "sent" };
  } catch (error) {
    if (!isOnline()) throw new BookingNetworkError();
    if (error instanceof BookingNetworkError) throw error;
  }

  throw new Error("Could not send the request.");
}
