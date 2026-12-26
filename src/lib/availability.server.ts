import { env } from "./env.server.ts";
import { busyIntervalsFromIcs } from "./ics.ts";
import { isIsoDate, type BusyInterval } from "./salon-time.ts";

export type AvailabilityResponse = {
  date: string;
  busy: BusyInterval[];
  calendarConnected: boolean;
};

const CACHE_MS = 60_000;
let cached: { url: string; text: string; fetchedAt: number } | null = null;

function isSafeIcalUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".local")) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}

async function fetchIcalText(url: string) {
  if (cached && cached.url === url && Date.now() - cached.fetchedAt < CACHE_MS) {
    return cached.text;
  }

  const response = await fetch(url, {
    headers: { Accept: "text/calendar, text/plain;q=0.9, */*;q=0.1" },
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Calendar feed request failed");
  const finalUrl = response.url || url;
  if (!isSafeIcalUrl(finalUrl)) throw new Error("Calendar feed redirected to an unsafe URL");
  const text = await response.text();
  cached = { url, text, fetchedAt: Date.now() };
  return text;
}

export async function getAvailability(date: string): Promise<AvailabilityResponse> {
  if (!isIsoDate(date)) {
    return { date, busy: [], calendarConnected: false };
  }

  const icalUrl = env("GOOGLE_CALENDAR_ICAL_URL");
  if (!icalUrl || !isSafeIcalUrl(icalUrl)) {
    return { date, busy: [], calendarConnected: false };
  }

  try {
    const text = await fetchIcalText(icalUrl);
    return {
      date,
      busy: busyIntervalsFromIcs(text, date),
      calendarConnected: true,
    };
  } catch {
    return { date, busy: [], calendarConnected: false };
  }
}
