import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { env } from "./env.server.ts";

type StoredCode = {
  salt: string;
  hash: string;
};

type AttemptRecord = {
  count: number;
  lockedUntil: number;
};

const memory = new Map<string, string>();
const CODE_KEY = "owner/code.json";
export const OWNER_CODE_MIN_LENGTH = 4;
export const OWNER_LOGIN_MAX_TRIES = 5;
export const OWNER_LOGIN_LOCK_MS = 15 * 60 * 1000;

function blobEnabled() {
  return Boolean(env("BLOB_READ_WRITE_TOKEN"));
}

function localRoot() {
  return join(process.cwd(), ".data", "owner");
}

async function readKey(key: string) {
  if (blobEnabled()) {
    const { get, head } = await import("@vercel/blob");
    try {
      const info = await head(key);
      if (!info?.url) return null;
      const result = await get(info.url, { access: "private", useCache: false });
      if (!result || result.statusCode !== 200 || !result.stream) return null;
      return await new Response(result.stream).text();
    } catch {
      return null;
    }
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Owner code storage is not configured.");
  }
  if (memory.has(key)) return memory.get(key) ?? null;
  try {
    return await readFile(join(localRoot(), key), "utf8");
  } catch {
    return null;
  }
}

async function writeKey(key: string, value: string) {
  if (blobEnabled()) {
    const { put } = await import("@vercel/blob");
    await put(key, value, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Owner code storage is not configured.");
  }
  memory.set(key, value);
  const path = join(localRoot(), key);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, value, "utf8");
}

function hashCode(code: string, salt: string) {
  return scryptSync(code, salt, 32).toString("hex");
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function readCustomOwnerCode() {
  const raw = await readKey(CODE_KEY);
  if (!raw) return null;
  try {
    const stored = JSON.parse(raw) as StoredCode;
    if (!stored?.salt || !stored.hash) return null;
    return stored;
  } catch {
    return null;
  }
}

export async function customOwnerCodeMatches(code: string) {
  const stored = await readCustomOwnerCode();
  if (!stored) return false;
  return safeEqual(hashCode(code, stored.salt), stored.hash);
}

export async function saveCustomOwnerCode(code: string) {
  const salt = randomBytes(16).toString("hex");
  const stored: StoredCode = { salt, hash: hashCode(code, salt) };
  await writeKey(CODE_KEY, JSON.stringify(stored));
}

function attemptKey(ip: string) {
  const safe = ip.replace(/[^a-zA-Z0-9:._-]/g, "_").slice(0, 80) || "unknown";
  return `owner/login-attempts/${safe}.json`;
}

export async function ownerLoginLocked(ip: string, now = Date.now()) {
  const raw = await readKey(attemptKey(ip));
  if (!raw) return false;
  try {
    const record = JSON.parse(raw) as AttemptRecord;
    return record.lockedUntil > now;
  } catch {
    return false;
  }
}

export async function recordOwnerLoginFailure(ip: string, now = Date.now()) {
  const raw = await readKey(attemptKey(ip));
  let record: AttemptRecord = { count: 0, lockedUntil: 0 };
  if (raw) {
    try {
      record = JSON.parse(raw) as AttemptRecord;
    } catch {
      record = { count: 0, lockedUntil: 0 };
    }
  }
  if (record.lockedUntil > now) return record;
  const count = record.lockedUntil && record.lockedUntil <= now ? 1 : record.count + 1;
  const next: AttemptRecord = {
    count,
    lockedUntil: count >= OWNER_LOGIN_MAX_TRIES ? now + OWNER_LOGIN_LOCK_MS : 0,
  };
  await writeKey(attemptKey(ip), JSON.stringify(next));
  return next;
}

export async function clearOwnerLoginFailures(ip: string) {
  await writeKey(attemptKey(ip), JSON.stringify({ count: 0, lockedUntil: 0 }));
}

export function requestIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
