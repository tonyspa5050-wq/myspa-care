import { SALON } from "../data/salon.ts";
import {
  PUBLIC_SITE_ORIGIN,
  formatDisplayDate,
  formatDisplayTime,
  isIsoDate,
  isSlotTime,
  slotEndUtc,
  slotStartUtc,
} from "./salon-time.ts";
import { buildAppointmentIcs } from "./ics.ts";

export const APPOINTMENTS_STORAGE_KEY = "myspa.appointments.v1";

export type SavedAppointment = {
  ref: string;
  name: string;
  date: string;
  time: string;
  services: string[];
  durationMinutes?: number;
  note: string;
  createdAt: string;
};

export type AppointmentSearch = {
  ref?: string;
  name?: string;
  date?: string;
  time?: string;
  services?: string;
  note?: string;
  duration?: string;
};

export function createAppointmentRef() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}

export function appointmentSearchFromSaved(appointment: SavedAppointment): AppointmentSearch {
  return {
    ref: appointment.ref,
    name: appointment.name,
    date: appointment.date,
    time: appointment.time,
    services: appointment.services.join(" · "),
    note: appointment.note || undefined,
    duration: appointment.durationMinutes ? String(appointment.durationMinutes) : undefined,
  };
}

export function appointmentFromSearch(search: AppointmentSearch): SavedAppointment | undefined {
  const date = search.date?.trim() ?? "";
  const time = search.time?.trim() ?? "";
  const name = search.name?.trim() ?? "";
  if (!isIsoDate(date) || !isSlotTime(time) || !name) return undefined;
  return {
    ref: search.ref?.trim() || "link",
    name,
    date,
    time,
    services: (search.services ?? "")
      .split(" · ")
      .map((item) => item.trim())
      .filter(Boolean),
    note: search.note?.trim() ?? "",
    durationMinutes: parseDuration(search.duration),
    createdAt: "",
  };
}

function parseDuration(value: string | undefined) {
  const minutes = Number(value);
  return Number.isFinite(minutes) && minutes > 0 ? minutes : undefined;
}

function appointmentDuration(appointment: SavedAppointment) {
  return appointment.durationMinutes && appointment.durationMinutes > 0
    ? appointment.durationMinutes
    : 30;
}

export function appointmentPath(appointment: SavedAppointment) {
  const params = new URLSearchParams();
  const search = appointmentSearchFromSaved(appointment);
  for (const [key, value] of Object.entries(search)) {
    if (value) params.set(key, value);
  }
  return `/appointment?${params.toString()}`;
}

export function publicAppointmentUrl(appointment: SavedAppointment) {
  return `${PUBLIC_SITE_ORIGIN}${appointmentPath(appointment)}`;
}

export function readSavedAppointments(): SavedAppointment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(APPOINTMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedAppointment[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && isIsoDate(item.date) && isSlotTime(item.time) && typeof item.name === "string",
    );
  } catch {
    return [];
  }
}

export function saveAppointment(appointment: SavedAppointment) {
  if (typeof window === "undefined") return;
  const current = readSavedAppointments().filter((item) => item.ref !== appointment.ref);
  current.unshift(appointment);
  window.localStorage.setItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(current.slice(0, 20)));
}

export function localBusyForDate(isoDate: string) {
  return readSavedAppointments()
    .filter((item) => item.date === isoDate)
    .map((item) => ({
      start: slotStartUtc(item.date, item.time).toISOString(),
      end: slotEndUtc(item.date, item.time, appointmentDuration(item)).toISOString(),
    }));
}

export function appointmentTitle(appointment: SavedAppointment) {
  return `${SALON.name} appointment for ${appointment.name}`;
}

export function appointmentDescription(appointment: SavedAppointment) {
  const services = appointment.services.length ? appointment.services.join(", ") : "Services to be confirmed";
  const note = appointment.note ? `\nNote: ${appointment.note}` : "";
  const end = formatDisplayTime(
    `${String(Math.floor((Number(appointment.time.slice(0, 2)) * 60 + Number(appointment.time.slice(3)) + appointmentDuration(appointment)) / 60)).padStart(2, "0")}:${String((Number(appointment.time.slice(0, 2)) * 60 + Number(appointment.time.slice(3)) + appointmentDuration(appointment)) % 60).padStart(2, "0")}`,
  );
  return `${appointment.name}\n${formatDisplayDate(appointment.date)} at ${formatDisplayTime(appointment.time)}–${end}\n${services}${note}\n${SALON.phoneDisplay}`;
}

export function googleCalendarUrl(appointment: SavedAppointment) {
  const start = slotStartUtc(appointment.date, appointment.time);
  const end = slotEndUtc(appointment.date, appointment.time, appointmentDuration(appointment));
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: appointmentTitle(appointment),
    dates: `${stamp(start)}/${stamp(end)}`,
    details: appointmentDescription(appointment),
    location: SALON.address,
    ctz: "America/New_York",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadAppointmentIcs(appointment: SavedAppointment) {
  const ics = buildAppointmentIcs({
    uid: `${appointment.ref}@myspa.care`,
    title: appointmentTitle(appointment),
    description: appointmentDescription(appointment),
    location: SALON.address,
    start: slotStartUtc(appointment.date, appointment.time),
    end: slotEndUtc(appointment.date, appointment.time, appointmentDuration(appointment)),
  });
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ct-nails-appointment-${appointment.date}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function shareableAppointmentUrl(appointment: SavedAppointment) {
  if (typeof window === "undefined") return publicAppointmentUrl(appointment);
  return `${window.location.origin}${appointmentPath(appointment)}`;
}
