import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env.server.ts";
import { customOwnerCodeMatches, readCustomOwnerCode } from "./owner-code.server.ts";
import { readCookie } from "./skin-results/crypto.server.ts";

export const OWNER_COOKIE = "myspa_owner_session";
const OWNER_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function ownerPin() {
  return env("OWNER_CALENDAR_PIN") || "";
}

function signingSecret() {
  return env("SKIN_RESULTS_SESSION_SECRET") || env("OWNER_CALENDAR_PIN") || "";
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function ownerPinConfigured() {
  if (!signingSecret()) return false;
  if (await readCustomOwnerCode()) return true;
  return Boolean(ownerPin());
}

export async function ownerPinMatches(pin: string) {
  const code = pin.trim();
  if (!code) return false;
  if (await readCustomOwnerCode()) return customOwnerCodeMatches(code);
  const expected = ownerPin();
  if (!expected) return false;
  return safeEqual(code, expected);
}

export function signOwnerSession(expiresAt: number) {
  const payload = `owner.${expiresAt}`;
  const signature = createHmac("sha256", signingSecret()).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

export function readOwnerSession(token: string | undefined) {
  if (!token || !signingSecret()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [kind, expiresRaw, signature] = parts;
  const expiresAt = Number(expiresRaw);
  if (kind !== "owner" || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const expected = createHmac("sha256", signingSecret()).update(`owner.${expiresAt}`).digest("hex");
  return safeEqual(signature ?? "", expected);
}

export function ownerAuthorized(request: Request) {
  return readOwnerSession(readCookie(request, OWNER_COOKIE));
}

export function ownerSessionCookie() {
  const expiresAt = Date.now() + OWNER_TTL_MS;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${OWNER_COOKIE}=${encodeURIComponent(signOwnerSession(expiresAt))}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${OWNER_TTL_MS / 1000}${secure}`;
}

export function clearOwnerSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${OWNER_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
