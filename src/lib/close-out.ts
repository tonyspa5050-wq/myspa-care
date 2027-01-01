import { splitAppointmentSummary } from "./calendar-schedule.ts";
import { unfoldIcs, unescapeIcsText } from "./ics.ts";
import {
  addDaysIso,
  formatDisplayDate,
  formatDisplayTime,
  minutesToTime,
  SALON_TIMEZONE,
  startOfSalonDay,
  todayIso,
  zonedParts,
} from "./salon-time.ts";
import { icsDateToUtc, parseIcsDate } from "./ics.ts";

export const CLOSE_OUT_TITLE_PREFIX = "✓ ";
export const CLOSE_OUT_SENT_MARK = "Closed out — thank-you sent";
export const CLOSE_OUT_SENDING_MARK = "Closed out — thank-you sending";
export const BLOCKED_CLIENT_EMAIL = "sac1957@outlook.com";
export const BOOKING_PAGE_URL = "https://www.myspa.care/#book";
export const CLOSE_OUT_REPLY_TO = "info@myspa.care";
export const CLOSE_OUT_SUBJECT = "Thank you for visiting CT Nails & Spa! How did we do?";

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const SALON_EMAILS = new Set(["tonyspa5050@gmail.com", "info@myspa.care", "myspa.care"]);

export type OwnerAppointment = {
  id: string;
  clientName: string;
  firstName: string;
  date: string;
  time: string;
  service: string;
  closedOut: boolean;
  hasEmail: boolean;
  emailBlocked: boolean;
};

type OwnerEvent = {
  uid: string;
  summary: string;
  description: string;
  attendees: string[];
  start?: Date;
  end?: Date;
  allDay: boolean;
  cancelled: boolean;
};

export function stripCloseOutPrefix(summary: string) {
  return summary.startsWith(CLOSE_OUT_TITLE_PREFIX)
    ? summary.slice(CLOSE_OUT_TITLE_PREFIX.length)
    : summary;
}

export function isClosedOut(summary: string, description: string) {
  return (
    summary.startsWith(CLOSE_OUT_TITLE_PREFIX) ||
    description.includes(CLOSE_OUT_SENT_MARK) ||
    description.includes(CLOSE_OUT_SENDING_MARK)
  );
}

export function firstNameFrom(clientName: string) {
  const first = clientName.trim().split(/\s+/)[0] ?? "";
  return first || "there";
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase().replace(/[>,;]+$/, "");
}

function usableEmail(email: string) {
  const value = normalizeEmail(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "";
  if (SALON_EMAILS.has(value)) return "";
  return value;
}

export function clientEmailFromEvent(description: string, attendees: string[] = []) {
  const labeled = description.match(/Email:\s*([^\s]+)/i);
  const labeledEmail = labeled?.[1] ? usableEmail(labeled[1]) : "";
  if (labeledEmail) return labeledEmail;

  for (const attendee of attendees) {
    const email = usableEmail(attendee);
    if (email) return email;
  }

  const found = description.match(EMAIL_PATTERN) ?? [];
  for (const candidate of found) {
    const email = usableEmail(candidate);
    if (email) return email;
  }
  return "";
}

export function isBlockedClientEmail(email: string) {
  return normalizeEmail(email) === BLOCKED_CLIENT_EMAIL;
}

export function closeOutTimestamp(now = new Date()) {
  const parts = zonedParts(now, SALON_TIMEZONE);
  const isoDate = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
  const time = formatDisplayTime(minutesToTime(parts.hour * 60 + parts.minute));
  return `${formatDisplayDate(isoDate)} ${time} Eastern`;
}

export function markCloseOutSending(summary: string, description: string, stamp: string) {
  const nextSummary = summary.startsWith(CLOSE_OUT_TITLE_PREFIX)
    ? summary
    : `${CLOSE_OUT_TITLE_PREFIX}${summary}`;
  const line = `${CLOSE_OUT_SENDING_MARK} ${stamp}`;
  const nextDescription = description.includes(CLOSE_OUT_SENDING_MARK)
    ? description
    : `${description.trim()}\n\n${line}`.trim();
  return { summary: nextSummary, description: nextDescription };
}

export function markCloseOutSent(summary: string, description: string, stamp: string) {
  const nextSummary = summary.startsWith(CLOSE_OUT_TITLE_PREFIX)
    ? summary
    : `${CLOSE_OUT_TITLE_PREFIX}${summary}`;
  const sentLine = `${CLOSE_OUT_SENT_MARK} ${stamp}`;
  const withoutSending = description
    .split("\n")
    .filter((line) => !line.includes(CLOSE_OUT_SENDING_MARK))
    .join("\n")
    .trim();
  const nextDescription = withoutSending.includes(CLOSE_OUT_SENT_MARK)
    ? withoutSending
    : `${withoutSending}\n\n${sentLine}`.trim();
  return { summary: nextSummary, description: nextDescription };
}

export function clearCloseOutSending(summary: string, description: string) {
  const nextSummary = summary.startsWith(CLOSE_OUT_TITLE_PREFIX)
    ? summary.slice(CLOSE_OUT_TITLE_PREFIX.length)
    : summary;
  const nextDescription = description
    .split("\n")
    .filter((line) => !line.includes(CLOSE_OUT_SENDING_MARK))
    .join("\n")
    .trim();
  return { summary: nextSummary, description: nextDescription };
}

function parseOwnerEvents(icsText: string): OwnerEvent[] {
  const lines = unfoldIcs(icsText).split("\n");
  const events: OwnerEvent[] = [];
  let current: {
    uid: string;
    summary: string;
    description: string;
    attendees: string[];
    startRaw?: { value: string; params: Record<string, string> };
    endRaw?: { value: string; params: Record<string, string> };
    status: string;
  } | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (line === "BEGIN:VEVENT") {
      current = { uid: "", summary: "", description: "", attendees: [], status: "" };
      continue;
    }
    if (line === "END:VEVENT") {
      if (current?.uid && current.startRaw) {
        const startValue = parseIcsDate(current.startRaw.value, current.startRaw.params);
        const endValue = current.endRaw
          ? parseIcsDate(current.endRaw.value, current.endRaw.params)
          : undefined;
        if (startValue) {
          events.push({
            uid: current.uid,
            summary: current.summary,
            description: current.description,
            attendees: current.attendees,
            start: icsDateToUtc(startValue),
            end: endValue ? icsDateToUtc(endValue) : undefined,
            allDay: startValue.allDay,
            cancelled: current.status === "CANCELLED",
          });
        }
      }
      current = null;
      continue;
    }
    if (!current) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const left = line.slice(0, colon);
    const value = line.slice(colon + 1);
    const name = left.split(";", 1)[0]?.toUpperCase() ?? "";
    const params: Record<string, string> = {};
    for (const piece of left.split(";").slice(1)) {
      const [key, paramValue] = piece.split("=");
      if (key && paramValue) params[key.toUpperCase()] = paramValue;
    }
    if (name === "UID") current.uid = value.trim();
    else if (name === "SUMMARY") current.summary = unescapeIcsText(value);
    else if (name === "DESCRIPTION") current.description = unescapeIcsText(value);
    else if (name === "STATUS") current.status = value.trim().toUpperCase();
    else if (name === "DTSTART") current.startRaw = { value, params };
    else if (name === "DTEND") current.endRaw = { value, params };
    else if (name === "ATTENDEE") {
      const email = value.replace(/^mailto:/i, "").trim();
      if (email) current.attendees.push(email);
    }
  }
  return events;
}

function salonWhen(start: Date) {
  const parts = zonedParts(start, SALON_TIMEZONE);
  const isoDate = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
  const time = minutesToTime(parts.hour * 60 + parts.minute);
  return {
    isoDate,
    date: formatDisplayDate(isoDate),
    time: formatDisplayTime(time),
    sortKey: `${isoDate}T${time}`,
  };
}

export function ownerAppointmentsFromIcs(icsText: string, now = new Date()): OwnerAppointment[] {
  const from = addDaysIso(todayIso(now), -1);
  const until = addDaysIso(todayIso(now), 14);
  const windowStart = startOfSalonDay(from);
  const windowEnd = startOfSalonDay(until);

  return parseOwnerEvents(icsText)
    .filter((event) => !event.allDay && !event.cancelled && event.start)
    .filter((event) => event.start! >= windowStart && event.start! < windowEnd)
    .filter((event) => !/^closed\b/i.test(stripCloseOutPrefix(event.summary)))
    .map((event) => {
      const split = splitAppointmentSummary(stripCloseOutPrefix(event.summary));
      const when = salonWhen(event.start!);
      const email = clientEmailFromEvent(event.description, event.attendees);
      return {
        appointment: {
          id: event.uid,
          clientName: split.clientName,
          firstName: firstNameFrom(split.clientName),
          date: when.date,
          time: when.time,
          service: split.service,
          closedOut: isClosedOut(event.summary, event.description),
          hasEmail: Boolean(email) && !isBlockedClientEmail(email),
          emailBlocked: isBlockedClientEmail(email),
        } satisfies OwnerAppointment,
        sortKey: when.sortKey,
        startMs: event.start!.getTime(),
      };
    })
    .sort((a, b) => a.startMs - b.startMs || a.sortKey.localeCompare(b.sortKey))
    .map((entry) => entry.appointment);
}

export function findOwnerEvent(icsText: string, uid: string) {
  return parseOwnerEvents(icsText).find((event) => event.uid === uid) ?? null;
}
