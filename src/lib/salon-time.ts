export const SALON_TIMEZONE = "America/New_York";
export const SLOT_MINUTES = 30;
export const OPEN_MINUTES = 9 * 60;
export const LAST_SLOT_MINUTES = 17 * 60 + 30;
export const CLOSE_MINUTES = 18 * 60;
export const PUBLIC_SITE_ORIGIN = "https://myspa.care";

export type BusyInterval = {
  start: string;
  end: string;
};

export type TimeSlot = {
  time: string;
  label: string;
  startMinutes: number;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isIsoDate(value: string) {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
}

export function isSlotTime(value: string) {
  if (!TIME_PATTERN.test(value)) return false;
  const minutes = timeToMinutes(value);
  return minutes >= OPEN_MINUTES && minutes <= LAST_SLOT_MINUTES && minutes % SLOT_MINUTES === 0;
}

export function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function formatDisplayTime(time: string) {
  const minutes = timeToMinutes(time);
  const hours24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(mins).padStart(2, "0")} ${suffix}`;
}

export function formatDisplayDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function zonedParts(date: Date, timeZone = SALON_TIMEZONE) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");

  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  };
}

export function todayIso(now = new Date(), timeZone = SALON_TIMEZONE) {
  const parts = zonedParts(now, timeZone);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

export function addDaysIso(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, "0")}-${String(utc.getUTCDate()).padStart(2, "0")}`;
}

export function compareIsoDates(a: string, b: string) {
  return a.localeCompare(b);
}

export function zonedLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0,
  timeZone = SALON_TIMEZONE,
) {
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, second);
  const zoned = zonedParts(new Date(utcGuess), timeZone);
  const zonedAsUtc = Date.UTC(zoned.year, zoned.month - 1, zoned.day, zoned.hour, zoned.minute, zoned.second);
  return new Date(utcGuess - (zonedAsUtc - utcGuess));
}

export function startOfSalonDay(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return zonedLocalToUtc(year, month, day, 0, 0, 0);
}

export function slotStartUtc(isoDate: string, time: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const minutes = timeToMinutes(time);
  return zonedLocalToUtc(year, month, day, Math.floor(minutes / 60), minutes % 60, 0);
}

export function slotEndUtc(isoDate: string, time: string, durationMinutes = SLOT_MINUTES) {
  return new Date(slotStartUtc(isoDate, time).getTime() + durationMinutes * 60_000);
}

export function bookingEndTime(time: string, durationMinutes: number) {
  return minutesToTime(timeToMinutes(time) + durationMinutes);
}

export function allSlots(): TimeSlot[] {
  const slots: TimeSlot[] = [];
  for (let minutes = OPEN_MINUTES; minutes <= LAST_SLOT_MINUTES; minutes += SLOT_MINUTES) {
    const time = minutesToTime(minutes);
    slots.push({ time, label: formatDisplayTime(time), startMinutes: minutes });
  }
  return slots;
}

export function thanksgivingIso(year: number) {
  const novemberFirst = new Date(Date.UTC(year, 10, 1));
  const weekday = novemberFirst.getUTCDay();
  const firstThursday = weekday <= 4 ? 1 + (4 - weekday) : 1 + (11 - weekday);
  const day = firstThursday + 21;
  return `${year}-11-${String(day).padStart(2, "0")}`;
}

export function isClosedHoliday(isoDate: string) {
  const year = Number(isoDate.slice(0, 4));
  return isoDate === `${year}-12-25` || isoDate === thanksgivingIso(year);
}

export function isPastDate(isoDate: string, now = new Date()) {
  return compareIsoDates(isoDate, todayIso(now)) < 0;
}

export function visibleSlots(isoDate: string, now = new Date(), durationMinutes = SLOT_MINUTES): TimeSlot[] {
  if (!isIsoDate(isoDate) || isPastDate(isoDate, now) || isClosedHoliday(isoDate)) return [];
  const slots = allSlots().filter((slot) => slot.startMinutes + durationMinutes <= CLOSE_MINUTES);
  if (isoDate !== todayIso(now)) return slots;
  const parts = zonedParts(now);
  const nowMinutes = parts.hour * 60 + parts.minute;
  return slots.filter((slot) => slot.startMinutes > nowMinutes);
}

export function defaultBookingDate(now = new Date()) {
  let date = todayIso(now);
  for (let i = 0; i < 14; i += 1) {
    if (visibleSlots(date, now).length > 0) return date;
    date = addDaysIso(date, 1);
  }
  return todayIso(now);
}

export function intervalsOverlap(startA: Date, endA: Date, startB: Date, endB: Date) {
  return startA < endB && endA > startB;
}

export function slotOverlapsBusy(
  isoDate: string,
  time: string,
  busy: BusyInterval[],
  durationMinutes = SLOT_MINUTES,
) {
  const start = slotStartUtc(isoDate, time);
  const end = slotEndUtc(isoDate, time, durationMinutes);
  return busy.some((interval) => {
    const busyStart = new Date(interval.start);
    const busyEnd = new Date(interval.end);
    if (Number.isNaN(busyStart.getTime()) || Number.isNaN(busyEnd.getTime())) return false;
    return intervalsOverlap(start, end, busyStart, busyEnd);
  });
}

export function slotFitsBooking(
  isoDate: string,
  time: string,
  durationMinutes: number,
  busy: BusyInterval[],
) {
  if (!isSlotTime(time)) return false;
  if (timeToMinutes(time) + durationMinutes > CLOSE_MINUTES) return false;
  return !slotOverlapsBusy(isoDate, time, busy, durationMinutes);
}

export function monthLabel(year: number, month: number) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}

export function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function weekdayOfIso(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}
