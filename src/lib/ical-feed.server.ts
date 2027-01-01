import { env } from "./env.server.ts";

const CACHE_MS = 60_000;
let cached: { url: string; text: string; fetchedAt: number } | null = null;

export function isSafeIcalUrl(raw: string) {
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

export function salonIcalUrl() {
  const icalUrl = env("GOOGLE_CALENDAR_ICAL_URL");
  if (!icalUrl || !isSafeIcalUrl(icalUrl)) return undefined;
  return icalUrl;
}

export function clearIcalCache() {
  cached = null;
}

export async function fetchIcalText(url: string) {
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
