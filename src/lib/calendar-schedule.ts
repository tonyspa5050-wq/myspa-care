import { scheduledOccurrencesFromIcs } from "./ics.ts";
import {
  SALON_TIMEZONE,
  addDaysIso,
  formatDisplayDate,
  formatDisplayTime,
  minutesToTime,
  startOfSalonDay,
  todayIso,
  zonedParts,
} from "./salon-time.ts";

export const CALENDAR_LOOKAHEAD_DAYS = 30;
export const DEFAULT_SCHEDULED_SERVICE = "Scheduled visit";
export const DEFAULT_CLIENT_NAME = "Booked";

export type PublicAppointment = {
  id: string;
  clientName: string;
  date: string;
  time: string;
  service: string;
  completed: boolean;
  isoDate: string;
};

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_PATTERN =
  /(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b|\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b/g;

const SUMMARY_SEPARATORS = [" — ", " – ", " - ", "—", "–"];

export function sanitizePublicText(value: string) {
  return value
    .replace(EMAIL_PATTERN, " ")
    .replace(PHONE_PATTERN, " ")
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s,;:|/\-–—]+|[\s,;:|/\-–—]+$/g, "")
    .trim();
}

export function splitAppointmentSummary(summary: string): { clientName: string; service: string } {
  const sanitized = sanitizePublicText(summary);
  if (!sanitized) {
    return { clientName: DEFAULT_CLIENT_NAME, service: DEFAULT_SCHEDULED_SERVICE };
  }

  for (const separator of SUMMARY_SEPARATORS) {
    const index = sanitized.indexOf(separator);
    if (index <= 0) continue;
    const clientName = sanitizePublicText(sanitized.slice(0, index));
    const service = sanitizePublicText(sanitized.slice(index + separator.length));
    return {
      clientName: clientName || DEFAULT_CLIENT_NAME,
      service: service || DEFAULT_SCHEDULED_SERVICE,
    };
  }

  return { clientName: sanitized, service: DEFAULT_SCHEDULED_SERVICE };
}

function salonDateAndTime(start: Date) {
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

export function upcomingAppointmentsFromIcs(
  icsText: string,
  now = new Date(),
  lookaheadDays = CALENDAR_LOOKAHEAD_DAYS,
): PublicAppointment[] {
  const from = todayIso(now);
  const until = addDaysIso(from, lookaheadDays);
  const windowStart = startOfSalonDay(from);
  const windowEnd = startOfSalonDay(until);

  return scheduledOccurrencesFromIcs(icsText, windowStart, windowEnd)
    .filter((occurrence) => !occurrence.allDay)
    .map((occurrence) => {
      const when = salonDateAndTime(occurrence.start);
      const split = splitAppointmentSummary(occurrence.summary.replace(/^✓\s*/, ""));
      return {
        appointment: {
          id: occurrence.uid,
          clientName: split.clientName,
          date: when.date,
          time: when.time,
          service: split.service,
          completed: occurrence.summary.startsWith("✓"),
          isoDate: when.isoDate,
        } satisfies PublicAppointment,
        sortKey: when.sortKey,
        startMs: occurrence.start.getTime(),
      };
    })
    .sort((a, b) => a.startMs - b.startMs || a.sortKey.localeCompare(b.sortKey))
    .map((entry) => entry.appointment);
}

export type PublicCalendarAppointment = {
  clientName: string;
  date: string;
  time: string;
  service: string;
  completed: boolean;
};

export function publicFirstName(clientName: string) {
  const first = clientName.trim().split(/\s+/)[0] ?? "";
  return first || "Client";
}

export function publicCalendarPayload(appointments: PublicAppointment[]) {
  return {
    calendarConnected: true as const,
    appointments: appointments.map((appointment) => ({
      clientName: publicFirstName(appointment.clientName),
      date: appointment.date,
      time: appointment.time,
      service: appointment.service,
      completed: Boolean(appointment.completed),
    })),
  };
}
