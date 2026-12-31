import {
  BUSINESS_TYPES,
  HIRE_INTENTS,
  HIRE_ROLES,
  PARTNER_API_PATH,
  PARTNER_BRAND,
  PARTNER_CHECKBOX_INFO,
  PARTNER_CHECKBOX_NO_GUARANTEE,
  PARTNER_CHECKBOX_TERMS,
  PARTNER_CHECKBOX_WORKMANSHIP,
  PARTNERSHIP_FEE_LABEL,
  PARTNERSHIP_FEE_NOTE,
  PARTNERSHIP_NO_CHARGE,
  PARTNERSHIP_ZELLE_PAYMENT,
  type BusinessType,
  type HireIntent,
  type HireRoleId,
} from "../data/partnership.ts";
import {
  BOOKING_SUBMIT_TIMEOUT_MS,
  FORMSUBMIT_PAGE_URL,
  interpretFormSubmitResponse,
  parseFormSubmitBody,
  postFormSubmitPayload,
  type FormSubmitOutcome,
  type SubmitBookingOptions,
} from "./booking-request.ts";

export const PARTNER_SUBMIT_TIMEOUT_MS = BOOKING_SUBMIT_TIMEOUT_MS;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HIRE_ROLE_IDS = new Set<string>(HIRE_ROLES.map((role) => role.id));
const BUSINESS_TYPE_SET = new Set<string>(BUSINESS_TYPES);

export type PartnerFields = {
  businessName: string;
  businessType: "" | BusinessType;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  yearsInBusiness: string;
  employeeCount: string;
  locationCount: string;
  hireIntent: "" | HireIntent;
  hireRoles: HireRoleId[];
  notes: string;
  confirmInfo: boolean;
  acceptTerms: boolean;
  acceptWorkmanship: boolean;
  acceptNoGuarantee: boolean;
  honey?: string;
};

export type PartnerErrors = {
  businessName?: string;
  businessType?: string;
  ownerName?: string;
  phone?: string;
  email?: string;
  city?: string;
  state?: string;
  locationCount?: string;
  confirmInfo?: string;
  acceptTerms?: string;
  acceptWorkmanship?: string;
  acceptNoGuarantee?: string;
};

export type PartnerSubmitResult = {
  outcome: "sent" | "ambiguous";
};

export class PartnerNetworkError extends Error {
  constructor(message = "The partner application could not be sent because the device is offline.") {
    super(message);
    this.name = "PartnerNetworkError";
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

export function isHireIntent(value: string): value is HireIntent {
  return (HIRE_INTENTS as readonly string[]).includes(value);
}

export function isHireRoleId(value: string): value is HireRoleId {
  return HIRE_ROLE_IDS.has(value);
}

export function isBusinessType(value: string): value is BusinessType {
  return BUSINESS_TYPE_SET.has(value);
}

export function hireIntentLabel(intent: PartnerFields["hireIntent"]) {
  if (intent === "yes") return "Yes";
  if (intent === "no") return "No";
  if (intent === "maybe") return "Maybe";
  return "—";
}

export function hireRolesLabel(roles: HireRoleId[]) {
  if (!roles.length) return "—";
  return roles
    .map((id) => HIRE_ROLES.find((role) => role.id === id)?.label ?? id)
    .join(", ");
}

export function validatePartner(fields: PartnerFields): PartnerErrors {
  const errors: PartnerErrors = {};
  const email = fields.email.trim();

  if (!fields.businessName.trim()) {
    errors.businessName = "Please enter your business name.";
  }
  if (!fields.businessType || !isBusinessType(fields.businessType)) {
    errors.businessType = "Please select your business type.";
  }
  if (!fields.ownerName.trim()) {
    errors.ownerName = "Please enter the owner name.";
  }
  if (!fields.phone.trim()) {
    errors.phone = "Please enter a phone number.";
  }
  if (!email) {
    errors.email = "Please enter an email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (!fields.city.trim()) {
    errors.city = "Please enter the city.";
  }
  if (!fields.state.trim()) {
    errors.state = "Please enter the state.";
  }
  const locationCount = Number(fields.locationCount);
  if (!fields.locationCount.trim() || !Number.isInteger(locationCount) || locationCount < 1) {
    errors.locationCount = "Please enter the number of locations. Use 1 or more.";
  }
  if (!fields.confirmInfo) {
    errors.confirmInfo = "Please confirm that the information you provided is correct.";
  }
  if (!fields.acceptTerms) {
    errors.acceptTerms = "Please accept the mySpa.care Partnership Terms & Policy.";
  }
  if (!fields.acceptWorkmanship) {
    errors.acceptWorkmanship =
      "Please confirm that your business is responsible for its own workmanship and conduct.";
  }
  if (!fields.acceptNoGuarantee) {
    errors.acceptNoGuarantee =
      "Please confirm that you understand mySpa.care does not guarantee clients or bookings.";
  }

  return errors;
}

export function hasPartnerErrors(errors: PartnerErrors) {
  return Boolean(
    errors.businessName ||
      errors.businessType ||
      errors.ownerName ||
      errors.phone ||
      errors.email ||
      errors.city ||
      errors.state ||
      errors.locationCount ||
      errors.confirmInfo ||
      errors.acceptTerms ||
      errors.acceptWorkmanship ||
      errors.acceptNoGuarantee,
  );
}

export function partnerSubject(businessName: string) {
  return `${PARTNER_BRAND} — New Partner Sign-up from ${businessName.trim() || "Partner"}`;
}

export function buildPartnerAutoresponse() {
  return [
    `Thank you for applying to the ${PARTNER_BRAND} partner program.`,
    "We received your partner application and will contact you soon.",
    PARTNERSHIP_FEE_LABEL,
    PARTNERSHIP_FEE_NOTE,
    PARTNERSHIP_NO_CHARGE,
    PARTNERSHIP_ZELLE_PAYMENT,
  ].join("\n");
}

export function buildPartnerFormSubmitPayload(fields: PartnerFields) {
  const email = fields.email.trim();
  const payload: Record<string, string> = {
    _subject: partnerSubject(fields.businessName),
    _template: "table",
    _captcha: "false",
    _honey: fields.honey ?? "",
    "Business Name": fields.businessName.trim(),
    "Business Type": fields.businessType || "—",
    "Owner Name": fields.ownerName.trim(),
    Phone: fields.phone.trim(),
    Email: email,
    Address: fields.address.trim() || "—",
    City: fields.city.trim(),
    State: fields.state.trim(),
    ZIP: fields.zip.trim() || "—",
    "Years in Business": fields.yearsInBusiness.trim() || "—",
    "Number of Employees": fields.employeeCount.trim() || "—",
    "Number of Locations": fields.locationCount.trim(),
    "Would Like to Hire More People": hireIntentLabel(fields.hireIntent),
    "Roles to Hire": hireRolesLabel(fields.hireRoles),
    Notes: fields.notes.trim() || "—",
    "Information Confirmed": fields.confirmInfo ? "Yes" : "No",
    "Information Confirmation": PARTNER_CHECKBOX_INFO,
    "Partnership Terms Accepted": fields.acceptTerms ? "Yes" : "No",
    "Partnership Terms": PARTNER_CHECKBOX_TERMS,
    "Workmanship Acknowledgment": fields.acceptWorkmanship ? "Yes" : "No",
    "Workmanship Statement": PARTNER_CHECKBOX_WORKMANSHIP,
    "No Guarantee Acknowledgment": fields.acceptNoGuarantee ? "Yes" : "No",
    "No Guarantee Statement": PARTNER_CHECKBOX_NO_GUARANTEE,
    "Partnership Fee": `${PARTNERSHIP_FEE_LABEL} ${PARTNERSHIP_FEE_NOTE} ${PARTNERSHIP_NO_CHARGE} ${PARTNERSHIP_ZELLE_PAYMENT}`,
  };

  if (email) {
    payload._replyto = email;
    payload.email = email;
  }

  return payload;
}

export function serializePartnerFields(fields: PartnerFields) {
  return {
    businessName: fields.businessName,
    businessType: fields.businessType,
    ownerName: fields.ownerName,
    phone: fields.phone,
    email: fields.email,
    address: fields.address,
    city: fields.city,
    state: fields.state,
    zip: fields.zip,
    yearsInBusiness: fields.yearsInBusiness,
    employeeCount: fields.employeeCount,
    locationCount: fields.locationCount,
    hireIntent: fields.hireIntent,
    hireRoles: fields.hireRoles,
    notes: fields.notes,
    confirmInfo: fields.confirmInfo,
    acceptTerms: fields.acceptTerms,
    acceptWorkmanship: fields.acceptWorkmanship,
    acceptNoGuarantee: fields.acceptNoGuarantee,
    honey: fields.honey ?? "",
  };
}

export function parsePartnerFields(input: unknown): PartnerFields | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (typeof value.businessName !== "string") return null;
  if (typeof value.businessType !== "string") return null;
  if (value.businessType !== "" && !isBusinessType(value.businessType)) return null;
  if (typeof value.ownerName !== "string") return null;
  if (typeof value.phone !== "string") return null;
  if (typeof value.email !== "string") return null;
  if (typeof value.address !== "string") return null;
  if (typeof value.city !== "string") return null;
  if (typeof value.state !== "string") return null;
  if (typeof value.zip !== "string") return null;
  if (typeof value.yearsInBusiness !== "string") return null;
  if (typeof value.employeeCount !== "string") return null;
  if (typeof value.locationCount !== "string") return null;
  if (typeof value.hireIntent !== "string") return null;
  if (value.hireIntent !== "" && !isHireIntent(value.hireIntent)) return null;
  if (!Array.isArray(value.hireRoles)) return null;
  if (typeof value.notes !== "string") return null;
  if (typeof value.confirmInfo !== "boolean") return null;
  if (typeof value.acceptTerms !== "boolean") return null;
  if (typeof value.acceptWorkmanship !== "boolean") return null;
  if (typeof value.acceptNoGuarantee !== "boolean") return null;

  const hireRoles = value.hireRoles.filter(
    (item): item is HireRoleId => typeof item === "string" && isHireRoleId(item),
  );

  return {
    businessName: value.businessName,
    businessType: value.businessType,
    ownerName: value.ownerName,
    phone: value.phone,
    email: value.email,
    address: value.address,
    city: value.city,
    state: value.state,
    zip: value.zip,
    yearsInBusiness: value.yearsInBusiness,
    employeeCount: value.employeeCount,
    locationCount: value.locationCount,
    hireIntent: value.hireIntent,
    hireRoles,
    notes: value.notes,
    confirmInfo: value.confirmInfo,
    acceptTerms: value.acceptTerms,
    acceptWorkmanship: value.acceptWorkmanship,
    acceptNoGuarantee: value.acceptNoGuarantee,
    honey: typeof value.honey === "string" ? value.honey : "",
  };
}

export async function postPartnerFormSubmit(
  fields: PartnerFields,
  options: SubmitBookingOptions = {},
): Promise<FormSubmitOutcome> {
  return postFormSubmitPayload(
    {
      ...buildPartnerFormSubmitPayload(fields),
      _url: FORMSUBMIT_PAGE_URL,
    },
    options,
  );
}

export async function relayPartnerRequest(
  fields: PartnerFields,
  options: SubmitBookingOptions = {},
): Promise<PartnerSubmitResult> {
  if (fields.honey?.trim()) {
    return { outcome: "sent" };
  }

  const errors = validatePartner(fields);
  if (hasPartnerErrors(errors)) {
    throw new Error("Please complete the partner form before sending.");
  }

  try {
    const outcome = await postPartnerFormSubmit(fields, options);
    if (outcome === "rejected") {
      throw new Error("FormSubmit rejected the partner request.");
    }
    return { outcome: outcome === "sent" ? "sent" : "ambiguous" };
  } catch (error) {
    if (error instanceof Error && error.message === "FormSubmit rejected the partner request.") {
      throw error;
    }
    return { outcome: "ambiguous" };
  }
}

export async function submitPartnerRequest(
  fields: PartnerFields,
  options: SubmitBookingOptions = {},
): Promise<PartnerSubmitResult> {
  const isOnline = options.isOnline ?? defaultIsOnline;
  if (!isOnline()) {
    throw new PartnerNetworkError();
  }

  const fetchImpl = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? PARTNER_SUBMIT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(PARTNER_API_PATH, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(serializePartnerFields(fields)),
      signal: controller.signal,
    });
    const bodyText = await readResponseText(response);

    if (response.status === 400) {
      throw new Error("Please complete the partner form before sending.");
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
    if (error instanceof PartnerNetworkError) throw error;
    if (!isOnline()) throw new PartnerNetworkError();
    if (
      error instanceof Error &&
      error.message === "Please complete the partner form before sending."
    ) {
      throw error;
    }
  } finally {
    clearTimeout(timer);
  }

  try {
    const outcome = await postPartnerFormSubmit(fields, { ...options, fetch: fetchImpl });
    if (outcome === "sent") return { outcome: "sent" };
  } catch {
    if (!isOnline()) throw new PartnerNetworkError();
  }

  throw new Error("Could not send the partner application.");
}

export { interpretFormSubmitResponse };
