import {
  PARTNER_BOOKING_API_PATH,
  partnerBookingPageUrl,
  partnerBookingProfile,
  partnerBookingSubject,
  type PartnerBookingProfile,
} from "../data/partner-booking.ts";
import {
  BOOKING_SUBMIT_TIMEOUT_MS,
  BookingNetworkError,
  isAbortError,
  parseFormSubmitBody,
  postFormSubmitPayload,
  type FormSubmitOutcome,
  type SubmitBookingOptions,
} from "./booking-request.ts";
import { formatDisplayDate, formatDisplayTime, isIsoDate } from "./salon-time.ts";

export type PartnerBookingFields = {
  partnerSlug: string;
  service: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  pageUrl: string;
  honey?: string;
};

export type PartnerBookingErrors = {
  partner?: string;
  service?: string;
  date?: string;
  time?: string;
  name?: string;
  contact?: string;
  email?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isPartnerBookingTime(value: string) {
  return TIME_PATTERN.test(value);
}

export function parsePartnerBookingFields(input: unknown): PartnerBookingFields | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (typeof value.partnerSlug !== "string") return null;
  if (typeof value.service !== "string") return null;
  if (typeof value.date !== "string") return null;
  if (typeof value.time !== "string") return null;
  if (typeof value.name !== "string") return null;
  if (typeof value.phone !== "string") return null;
  if (typeof value.email !== "string") return null;
  if (typeof value.notes !== "string") return null;
  return {
    partnerSlug: value.partnerSlug,
    service: value.service,
    date: value.date,
    time: value.time,
    name: value.name,
    phone: value.phone,
    email: value.email,
    notes: value.notes,
    pageUrl: typeof value.pageUrl === "string" ? value.pageUrl : "",
    honey: typeof value.honey === "string" ? value.honey : "",
  };
}

export function validatePartnerBooking(fields: PartnerBookingFields): PartnerBookingErrors {
  const errors: PartnerBookingErrors = {};
  if (!partnerBookingProfile(fields.partnerSlug.trim())) {
    errors.partner = "This partner booking page is not available.";
  }
  if (!fields.service.trim()) errors.service = "Please choose a service.";
  if (!isIsoDate(fields.date)) errors.date = "Please pick a date.";
  if (!isPartnerBookingTime(fields.time)) errors.time = "Please pick an open time.";
  if (!fields.name.trim()) errors.name = "Please add the client name.";
  if (fields.email.trim() && !EMAIL_PATTERN.test(fields.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!fields.phone.trim() && !fields.email.trim()) {
    errors.contact = "Please add a phone number or email.";
  }
  return errors;
}

export function hasPartnerBookingErrors(errors: PartnerBookingErrors) {
  return Boolean(
    errors.partner ||
      errors.service ||
      errors.date ||
      errors.time ||
      errors.name ||
      errors.contact ||
      errors.email,
  );
}

export function buildPartnerBookingPayload(
  fields: PartnerBookingFields,
  submittedAt = new Date().toISOString(),
) {
  const profile = partnerBookingProfile(fields.partnerSlug.trim());
  if (!profile) {
    throw new Error("Unknown partner booking page.");
  }

  const email = fields.email.trim();
  const payload: Record<string, string> = {
    _subject: partnerBookingSubject(profile),
    _template: "table",
    _captcha: "false",
    _honey: fields.honey ?? "",
    "Partner Name": profile.name,
    "Partner Slug": profile.slug,
    Service: fields.service.trim(),
    Date: isIsoDate(fields.date) ? formatDisplayDate(fields.date) : fields.date,
    Time: isPartnerBookingTime(fields.time) ? formatDisplayTime(fields.time) : fields.time,
    "Client Name": fields.name.trim(),
    "Client Phone": fields.phone.trim() || "—",
    "Client Email": email || "—",
    Notes: fields.notes.trim() || "—",
    "Submitted At": submittedAt,
    "Page URL": partnerBookingPageUrl(profile, fields.pageUrl),
    "Preview Mode": profile.preview ? "Yes" : "No",
  };

  if (email) {
    payload._replyto = email;
    payload.email = email;
  }

  return payload;
}

export async function relayPartnerBooking(
  fields: PartnerBookingFields,
  options: SubmitBookingOptions = {},
): Promise<{ outcome: "sent" | "ambiguous" }> {
  if (fields.honey?.trim()) {
    return { outcome: "sent" };
  }

  const errors = validatePartnerBooking(fields);
  if (hasPartnerBookingErrors(errors)) {
    throw new Error("Please complete the partner booking form before sending.");
  }

  try {
    const outcome: FormSubmitOutcome = await postFormSubmitPayload(
      {
        ...buildPartnerBookingPayload(fields),
        _url: partnerBookingPageUrl(
          partnerBookingProfile(fields.partnerSlug.trim()) as PartnerBookingProfile,
          fields.pageUrl,
        ),
      },
      options,
    );
    if (outcome === "rejected") {
      throw new Error("FormSubmit rejected the partner booking.");
    }
    return { outcome: outcome === "sent" ? "sent" : "ambiguous" };
  } catch (error) {
    if (error instanceof Error && error.message === "FormSubmit rejected the partner booking.") {
      throw error;
    }
    return { outcome: "ambiguous" };
  }
}

function defaultIsOnline() {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}

async function readResponseText(response: Response) {
  try {
    return await response.text();
  } catch {
    return "";
  }
}

export async function submitPartnerBooking(
  fields: PartnerBookingFields,
  options: SubmitBookingOptions = {},
): Promise<{ outcome: "sent" }> {
  const isOnline = options.isOnline ?? defaultIsOnline;
  if (!isOnline()) {
    throw new BookingNetworkError("The partner booking could not be sent because the device is offline.");
  }

  const fetchImpl = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? BOOKING_SUBMIT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(PARTNER_BOOKING_API_PATH, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(fields),
      signal: controller.signal,
    });
    const bodyText = await readResponseText(response);
    const data = parseFormSubmitBody(bodyText) as { ok?: boolean; outcome?: string } | null;
    if (response.ok && data?.ok === true && data.outcome === "sent") {
      return { outcome: "sent" };
    }
  } catch (error) {
    if (!isOnline()) {
      throw new BookingNetworkError("The partner booking could not be sent because the device is offline.");
    }
    if (isAbortError(error)) {
      throw new Error("Could not send the partner booking.");
    }
  } finally {
    clearTimeout(timer);
  }

  throw new Error("Could not send the partner booking.");
}
