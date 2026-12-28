import {
  addDaysIso,
  formatDisplayDate,
  formatDisplayTime,
  isIsoDate,
  minutesToTime,
  todayIso,
  weekdayOfIso,
  zonedParts,
} from "./salon-time.ts";
import { CHLOE_SALON } from "../data/chloe-nails-spa.ts";

export const CHLOE_PREVIEW_DAYS = 7;
export const CHLOE_SLOT_MINUTES = 30;
export const CHLOE_WEEKDAY_OPEN = 9 * 60 + 30;
export const CHLOE_WEEKDAY_CLOSE = 19 * 60;
export const CHLOE_SUNDAY_OPEN = 10 * 60;
export const CHLOE_SUNDAY_CLOSE = 16 * 60 + 30;

export type ChloeSlotStatus = "open" | "booked" | "passed";

export type ChloePreviewSlot = {
  time: string;
  label: string;
  status: ChloeSlotStatus;
};

export type ChloePreviewDay = {
  date: string;
  weekday: string;
  dayNumber: string;
  month: string;
  isToday: boolean;
  slots: ChloePreviewSlot[];
};

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_PATTERN = /(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/;

export function chloeHoursForDate(isoDate: string) {
  const weekday = weekdayOfIso(isoDate);
  if (weekday === 0) {
    return { openMinutes: CHLOE_SUNDAY_OPEN, closeMinutes: CHLOE_SUNDAY_CLOSE };
  }
  return { openMinutes: CHLOE_WEEKDAY_OPEN, closeMinutes: CHLOE_WEEKDAY_CLOSE };
}

export function chloeSlotTimes(isoDate: string) {
  const { openMinutes, closeMinutes } = chloeHoursForDate(isoDate);
  const times: string[] = [];
  for (let minutes = openMinutes; minutes + CHLOE_SLOT_MINUTES <= closeMinutes; minutes += CHLOE_SLOT_MINUTES) {
    times.push(minutesToTime(minutes));
  }
  return times;
}

function hashKey(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function isChloeSampleBooked(isoDate: string, time: string) {
  const times = chloeSlotTimes(isoDate);
  const index = times.indexOf(time);
  if (index < 0) return false;
  if (time === "11:00" || time === "15:00" || time === "17:00") return true;
  return hashKey(`${isoDate}|${time}|chloe-preview`) % 4 === 0;
}

export function chloeSlotStatus(isoDate: string, time: string, now = new Date()): ChloeSlotStatus {
  if (isoDate === todayIso(now, CHLOE_SALON.timezone)) {
    const parts = zonedParts(now, CHLOE_SALON.timezone);
    const nowMinutes = parts.hour * 60 + parts.minute;
    const [hours, minutes] = time.split(":").map(Number);
    if (hours * 60 + minutes <= nowMinutes) return "passed";
  }
  return isChloeSampleBooked(isoDate, time) ? "booked" : "open";
}

export function isChloeOpenSlot(isoDate: string, time: string, now = new Date()) {
  if (!isIsoDate(isoDate)) return false;
  if (!chloeSlotTimes(isoDate).includes(time)) return false;
  return chloeSlotStatus(isoDate, time, now) === "open";
}

function dayChip(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return {
    weekday: new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(utc),
    dayNumber: String(day),
    month: new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(utc),
  };
}

export function chloePreviewDays(now = new Date()): ChloePreviewDay[] {
  const start = todayIso(now, CHLOE_SALON.timezone);
  return Array.from({ length: CHLOE_PREVIEW_DAYS }, (_, index) => {
    const date = addDaysIso(start, index);
    const chip = dayChip(date);
    return {
      date,
      weekday: chip.weekday,
      dayNumber: chip.dayNumber,
      month: chip.month,
      isToday: index === 0,
      slots: chloeSlotTimes(date).map((time) => ({
        time,
        label: formatDisplayTime(time),
        status: chloeSlotStatus(date, time, now),
      })),
    };
  });
}

export function firstOpenChloeSlot(now = new Date()) {
  for (const day of chloePreviewDays(now)) {
    const slot = day.slots.find((entry) => entry.status === "open");
    if (slot) return { date: day.date, time: slot.time };
  }
  return undefined;
}

export function formatChloeDate(isoDate: string) {
  return formatDisplayDate(isoDate);
}

export function formatChloeTime(time: string) {
  return formatDisplayTime(time);
}

export function chloePreviewContainsPrivateContact(value: string) {
  return EMAIL_PATTERN.test(value) || PHONE_PATTERN.test(value);
}

export function parseChloeBookSearch(search: Record<string, unknown>): {
  service?: string;
  date?: string;
  time?: string;
} {
  const service = typeof search.service === "string" ? search.service.trim() : "";
  const date = typeof search.date === "string" ? search.date.trim() : "";
  const time = typeof search.time === "string" ? search.time.trim() : "";
  return {
    ...(service ? { service } : {}),
    ...(date ? { date } : {}),
    ...(time ? { time } : {}),
  };
}
