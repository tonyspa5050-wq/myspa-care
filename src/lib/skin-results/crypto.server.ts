import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { env } from "../env.server.ts";

export const SESSION_COOKIE = "myspa_skin_session";
export const CODE_TTL_MS = 10 * 60 * 1000;
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
export const MAX_CODE_TRIES = 5;

export function sessionSecret() {
  return env("SKIN_RESULTS_SESSION_SECRET") || env("SKIN_RESULTS_ADMIN_SECRET") || "";
}

export function adminSecret() {
  return env("SKIN_RESULTS_ADMIN_SECRET") || "";
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function hashEmail(email: string) {
  return createHmac("sha256", sessionSecret() || "skin-results-dev")
    .update(normalizeEmail(email))
    .digest("hex");
}

export function createCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashCode(email: string, code: string) {
  return createHmac("sha256", sessionSecret() || "skin-results-dev")
    .update(`${normalizeEmail(email)}:${code}`)
    .digest("hex");
}

export function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function signSession(email: string, expiresAt: number) {
  const encodedEmail = Buffer.from(normalizeEmail(email), "utf8").toString("base64url");
  const payload = `${encodedEmail}.${expiresAt}`;
  const signature = createHmac("sha256", sessionSecret() || "skin-results-dev")
    .update(payload)
    .digest("hex");
  return `${payload}.${signature}`;
}

export function readSession(token: string | undefined) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [encodedEmail, expiresRaw, signature] = parts;
  const expiresAt = Number(expiresRaw);
  if (!encodedEmail || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;
  const expected = createHmac("sha256", sessionSecret() || "skin-results-dev")
    .update(`${encodedEmail}.${expiresAt}`)
    .digest("hex");
  if (!safeEqual(signature, expected)) return null;
  const email = Buffer.from(encodedEmail, "base64url").toString("utf8");
  if (!email) return null;
  return { email, expiresAt };
}

export function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

export function sessionCookie(token: string, maxAgeSeconds: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export function adminAuthorized(request: Request) {
  const secret = adminSecret();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  return Boolean(token) && safeEqual(token, secret);
}
