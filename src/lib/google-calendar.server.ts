import { createSign } from "node:crypto";
import { env } from "./env.server.ts";

type CalendarEvent = {
  id: string;
  iCalUID?: string;
  summary?: string;
  description?: string;
};

function calendarId() {
  return env("GOOGLE_CALENDAR_ID") || "tonyspa5050@gmail.com";
}

function privateKey() {
  return (env("GOOGLE_CALENDAR_PRIVATE_KEY") || "").replace(/\\n/g, "\n");
}

export function calendarWriteConfigured() {
  return Boolean(env("GOOGLE_CALENDAR_CLIENT_EMAIL") && privateKey());
}

function base64url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

async function accessToken(fetchImpl: typeof fetch) {
  const email = env("GOOGLE_CALENDAR_CLIENT_EMAIL");
  const key = privateKey();
  if (!email || !key) throw new Error("Calendar write is not configured.");

  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/calendar",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const jwt = `${header}.${claim}.${signer.sign(key, "base64url")}`;

  const response = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  const body = (await response.json().catch(() => null)) as { access_token?: string } | null;
  if (!response.ok || !body?.access_token) {
    throw new Error("Calendar write could not sign in.");
  }
  return body.access_token;
}

async function calendarFetch(
  path: string,
  init: RequestInit,
  fetchImpl: typeof fetch,
) {
  const token = await accessToken(fetchImpl);
  const response = await fetchImpl(`https://www.googleapis.com/calendar/v3${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error("Calendar could not be updated.");
  }
  return body;
}

export async function findCalendarEventByUid(uid: string, fetchImpl: typeof fetch = fetch) {
  const query = new URLSearchParams({ iCalUID: uid, maxResults: "1" });
  const body = (await calendarFetch(
    `/calendars/${encodeURIComponent(calendarId())}/events?${query}`,
    { method: "GET" },
    fetchImpl,
  )) as { items?: CalendarEvent[] };
  return body.items?.[0] ?? null;
}

export async function patchCalendarEvent(
  eventId: string,
  update: { summary: string; description: string },
  fetchImpl: typeof fetch = fetch,
) {
  return calendarFetch(
    `/calendars/${encodeURIComponent(calendarId())}/events/${encodeURIComponent(eventId)}?sendUpdates=none`,
    {
      method: "PATCH",
      body: JSON.stringify(update),
    },
    fetchImpl,
  );
}
