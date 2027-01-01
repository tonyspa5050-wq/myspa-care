import {
  SALON_TIMEZONE,
  addDaysIso,
  startOfSalonDay,
  zonedLocalToUtc,
  type BusyInterval,
} from "./salon-time.ts";

export type IcsDateValue = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  allDay: boolean;
  utc: boolean;
  tzid?: string;
};

type RawEvent = {
  uid: string;
  status: string;
  transp: string;
  summary: string;
  start?: IcsDateValue;
  end?: IcsDateValue;
  durationMs?: number;
  rrule?: string;
  exdates: IcsDateValue[];
  recurrenceId?: IcsDateValue;
};

export type ScheduledOccurrence = {
  uid: string;
  start: Date;
  end: Date;
  summary: string;
  allDay: boolean;
};

export function unfoldIcs(text: string) {
  return text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "");
}

export function parseIcsDate(raw: string, params: Record<string, string>): IcsDateValue | undefined {
  const value = raw.trim();
  const allDay = params.VALUE === "DATE" || /^\d{8}$/.test(value);
  const utc = value.endsWith("Z");
  const stamp = utc ? value.slice(0, -1) : value;
  const match = allDay
    ? /^(\d{4})(\d{2})(\d{2})$/.exec(stamp)
    : /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})$/.exec(stamp);
  if (!match) return undefined;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: allDay ? 0 : Number(match[4]),
    minute: allDay ? 0 : Number(match[5]),
    second: allDay ? 0 : Number(match[6]),
    allDay,
    utc,
    tzid: params.TZID,
  };
}

export function icsDateToUtc(value: IcsDateValue, fallbackZone = SALON_TIMEZONE) {
  if (value.utc) {
    return new Date(Date.UTC(value.year, value.month - 1, value.day, value.hour, value.minute, value.second));
  }
  const zone = value.allDay ? fallbackZone : value.tzid || fallbackZone;
  return zonedLocalToUtc(value.year, value.month, value.day, value.hour, value.minute, value.second, zone);
}

export function parseDurationMs(raw: string) {
  const match =
    /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(raw.trim());
  if (!match) return undefined;
  const weeks = Number(match[1] || 0);
  const days = Number(match[2] || 0);
  const hours = Number(match[3] || 0);
  const minutes = Number(match[4] || 0);
  const seconds = Number(match[5] || 0);
  return (((weeks * 7 + days) * 24 + hours) * 60 + minutes) * 60_000 + seconds * 1000;
}

function parseParams(raw: string) {
  const params: Record<string, string> = {};
  for (const part of raw.split(";").slice(1)) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq).toUpperCase();
    const value = part.slice(eq + 1).replace(/^"|"$/g, "");
    params[key] = value;
  }
  return params;
}

function parseProperty(line: string) {
  const colon = line.indexOf(":");
  if (colon === -1) return undefined;
  const left = line.slice(0, colon);
  const value = line.slice(colon + 1);
  const name = left.split(";", 1)[0]?.toUpperCase() ?? "";
  return { name, params: parseParams(left), value };
}

/** Unescape RFC 5545 TEXT values such as SUMMARY. */
export function unescapeIcsText(value: string) {
  return value.replace(/\\([\\;,nN])/g, (_, ch: string) => (ch === "n" || ch === "N" ? " " : ch));
}

function eventEnd(event: RawEvent) {
  if (!event.start) return undefined;
  const start = icsDateToUtc(event.start);
  if (event.end) return icsDateToUtc(event.end);
  if (event.durationMs != null) return new Date(start.getTime() + event.durationMs);
  if (event.start.allDay) {
    const next = addDaysIso(
      `${event.start.year}-${String(event.start.month).padStart(2, "0")}-${String(event.start.day).padStart(2, "0")}`,
      1,
    );
    return startOfSalonDay(next);
  }
  return new Date(start.getTime() + 30 * 60_000);
}

function parseEvents(icsText: string): RawEvent[] {
  const lines = unfoldIcs(icsText).split("\n");
  const events: RawEvent[] = [];
  let current: RawEvent | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (line === "BEGIN:VEVENT") {
      current = { uid: "", status: "", transp: "", summary: "", exdates: [] };
      continue;
    }
    if (line === "END:VEVENT") {
      if (current) events.push(current);
      current = null;
      continue;
    }
    if (!current) continue;
    const property = parseProperty(line);
    if (!property) continue;

    // Public schedule fields only. Never read DESCRIPTION, ATTENDEE, ORGANIZER,
    // LOCATION, or other contact-bearing properties.
    if (property.name === "UID") current.uid = property.value;
    else if (property.name === "STATUS") current.status = property.value.toUpperCase();
    else if (property.name === "TRANSP") current.transp = property.value.toUpperCase();
    else if (property.name === "SUMMARY") current.summary = unescapeIcsText(property.value);
    else if (property.name === "DTSTART") current.start = parseIcsDate(property.value, property.params);
    else if (property.name === "DTEND") current.end = parseIcsDate(property.value, property.params);
    else if (property.name === "DURATION") current.durationMs = parseDurationMs(property.value);
    else if (property.name === "RRULE") current.rrule = property.value;
    else if (property.name === "RECURRENCE-ID") {
      current.recurrenceId = parseIcsDate(property.value, property.params);
    } else if (property.name === "EXDATE") {
      for (const piece of property.value.split(",")) {
        const parsed = parseIcsDate(piece, property.params);
        if (parsed) current.exdates.push(parsed);
      }
    }
  }

  return events;
}

function parseRrule(raw: string) {
  const rule: Record<string, string> = {};
  for (const part of raw.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    rule[part.slice(0, eq).toUpperCase()] = part.slice(eq + 1);
  }
  return {
    freq: (rule.FREQ || "").toUpperCase(),
    interval: Math.max(1, Number(rule.INTERVAL || 1)),
    count: rule.COUNT ? Number(rule.COUNT) : undefined,
    until: rule.UNTIL ? parseIcsDate(rule.UNTIL, rule.UNTIL.endsWith("Z") ? {} : { VALUE: rule.UNTIL.length === 8 ? "DATE" : "" }) : undefined,
    byday: rule.BYDAY ? rule.BYDAY.split(",").map((item) => item.replace(/^[+-]?\d+/, "").toUpperCase()) : [],
    bymonthday: rule.BYMONTHDAY ? rule.BYMONTHDAY.split(",").map(Number) : [],
  };
}

function addLocalDays(value: IcsDateValue, days: number): IcsDateValue {
  const utc = new Date(Date.UTC(value.year, value.month - 1, value.day + days));
  return {
    ...value,
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  };
}

function addLocalMonths(value: IcsDateValue, months: number): IcsDateValue {
  const utc = new Date(Date.UTC(value.year, value.month - 1 + months, value.day));
  return {
    ...value,
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  };
}

function weekdayCode(date: Date, timeZone: string) {
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(date);
  return weekday.slice(0, 2).toUpperCase();
}

function occurrenceKey(date: Date) {
  return date.toISOString();
}

function expandEvent(event: RawEvent, windowStart: Date, windowEnd: Date): { start: Date; end: Date }[] {
  if (!event.start) return [];
  const start = icsDateToUtc(event.start);
  const end = eventEnd(event);
  if (!end) return [];
  const duration = Math.max(end.getTime() - start.getTime(), 0);

  if (!event.rrule) {
    return start < windowEnd && end > windowStart ? [{ start, end }] : [];
  }

  const rule = parseRrule(event.rrule);
  const until = rule.until ? icsDateToUtc(rule.until) : undefined;
  const exdates = new Set(event.exdates.map((value) => occurrenceKey(icsDateToUtc(value))));
  const results: { start: Date; end: Date }[] = [];
  let emitted = 0;
  let cursorLocal = { ...event.start };
  let cursor = start;
  let guard = 0;

  while (guard < 800) {
    guard += 1;
    if (until && cursor > until) break;
    if (rule.count != null && emitted >= rule.count) break;
    if (cursor >= windowEnd && results.length > 0) break;
    if (cursor.getTime() - start.getTime() > 1000 * 60 * 60 * 24 * 800) break;

    const matchesDay =
      rule.freq === "WEEKLY" && rule.byday.length
        ? rule.byday.includes(weekdayCode(cursor, event.start.tzid || SALON_TIMEZONE))
        : rule.freq === "MONTHLY" && rule.bymonthday.length
          ? rule.bymonthday.includes(cursorLocal.day)
          : true;

    if (matchesDay) {
      emitted += 1;
      const occEnd = new Date(cursor.getTime() + duration);
      if (!exdates.has(occurrenceKey(cursor)) && cursor < windowEnd && occEnd > windowStart) {
        results.push({ start: new Date(cursor), end: occEnd });
      }
    }

    if (rule.freq === "DAILY") cursorLocal = addLocalDays(cursorLocal, rule.interval);
    else if (rule.freq === "WEEKLY" && rule.byday.length) cursorLocal = addLocalDays(cursorLocal, 1);
    else if (rule.freq === "WEEKLY") cursorLocal = addLocalDays(cursorLocal, 7 * rule.interval);
    else if (rule.freq === "MONTHLY") cursorLocal = addLocalMonths(cursorLocal, rule.interval);
    else if (rule.freq === "YEARLY") cursorLocal = addLocalMonths(cursorLocal, 12 * rule.interval);
    else break;
    cursor = icsDateToUtc(cursorLocal);
  }

  return results;
}

function collectOccurrences(icsText: string, windowStart: Date, windowEnd: Date): ScheduledOccurrence[] {
  const events = parseEvents(icsText);
  const exceptions = events.filter((event) => event.recurrenceId);
  const exceptionKeys = new Set(
    exceptions
      .filter((event) => event.recurrenceId)
      .map((event) => `${event.uid}|${occurrenceKey(icsDateToUtc(event.recurrenceId!))}`),
  );

  const occurrences: ScheduledOccurrence[] = [];

  for (const event of events) {
    if (event.status === "CANCELLED" || event.transp === "TRANSPARENT") continue;
    if (event.recurrenceId) {
      const start = event.start ? icsDateToUtc(event.start) : undefined;
      const end = eventEnd(event);
      if (start && end && start < windowEnd && end > windowStart) {
        occurrences.push({
          uid: event.uid,
          start,
          end,
          summary: event.summary,
          allDay: Boolean(event.start?.allDay),
        });
      }
      continue;
    }

    for (const occurrence of expandEvent(event, windowStart, windowEnd)) {
      const key = `${event.uid}|${occurrenceKey(occurrence.start)}`;
      if (event.rrule && exceptionKeys.has(key)) continue;
      occurrences.push({
        uid: event.uid,
        start: occurrence.start,
        end: occurrence.end,
        summary: event.summary,
        allDay: Boolean(event.start?.allDay),
      });
    }
  }

  return occurrences.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function busyIntervalsFromIcs(icsText: string, isoDate: string): BusyInterval[] {
  const windowStart = startOfSalonDay(isoDate);
  const windowEnd = startOfSalonDay(addDaysIso(isoDate, 1));
  return collectOccurrences(icsText, windowStart, windowEnd).map((interval) => ({
    start: interval.start.toISOString(),
    end: interval.end.toISOString(),
  }));
}

export function scheduledOccurrencesFromIcs(
  icsText: string,
  windowStart: Date,
  windowEnd: Date,
): ScheduledOccurrence[] {
  return collectOccurrences(icsText, windowStart, windowEnd);
}

function icsStamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function buildAppointmentIcs(input: {
  uid: string;
  title: string;
  description: string;
  location: string;
  start: Date;
  end: Date;
}) {
  const stamp = icsStamp(new Date());
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CT Nails & Spa//Appointment//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcs(input.uid)}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsStamp(input.start)}`,
    `DTEND:${icsStamp(input.end)}`,
    `SUMMARY:${escapeIcs(input.title)}`,
    `DESCRIPTION:${escapeIcs(input.description)}`,
    `LOCATION:${escapeIcs(input.location)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Appointment reminder",
    "TRIGGER:-P1D",
    "END:VALARM",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Appointment reminder",
    "TRIGGER:-PT2H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

