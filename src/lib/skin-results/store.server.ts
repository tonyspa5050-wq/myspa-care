import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { env } from "../env.server.ts";
import { DEMO_SKIN_RESULT } from "./demo.server.ts";
import { hashEmail, normalizeEmail } from "./crypto.server.ts";
import type { SkinResultRecord } from "./types.ts";

type OtpRecord = {
  hash: string;
  expiresAt: number;
  tries: number;
};

type RateRecord = {
  count: number;
  resetAt: number;
};

const memory = new Map<string, string>();

function blobEnabled() {
  return Boolean(env("BLOB_READ_WRITE_TOKEN"));
}

function localRoot() {
  return join(process.cwd(), ".data", "skin-results");
}

async function readKey(key: string) {
  if (blobEnabled()) {
    const { get } = await import("@vercel/blob");
    try {
      const result = await get(key, { access: "private", useCache: false });
      if (!result || result.statusCode !== 200 || !result.stream) return null;
      return await new Response(result.stream).text();
    } catch {
      return null;
    }
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Private skin-results storage is not configured.");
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
    throw new Error("Private skin-results storage is not configured.");
  }
  memory.set(key, value);
  const path = join(localRoot(), key);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, value, "utf8");
}

function recordKey(email: string) {
  return `records/${hashEmail(email)}.json`;
}

export async function ensureDemoRecord() {
  const existing = await readKey(recordKey(DEMO_SKIN_RESULT.email));
  if (existing) {
    try {
      const record = JSON.parse(existing) as SkinResultRecord;
      if (record?.notes === DEMO_SKIN_RESULT.notes && record.email === DEMO_SKIN_RESULT.email) return;
    } catch {
      // Replace an unreadable demo record with the current fake test record.
    }
  }
  await writeKey(recordKey(DEMO_SKIN_RESULT.email), JSON.stringify(DEMO_SKIN_RESULT));
}

export async function saveRecord(record: SkinResultRecord) {
  const email = normalizeEmail(record.email);
  await writeKey(recordKey(email), JSON.stringify({ ...record, email }));
}

export async function readApprovedRecord(email: string) {
  await ensureDemoRecord();
  const raw = await readKey(recordKey(email));
  if (!raw) return null;
  const record = JSON.parse(raw) as SkinResultRecord;
  if (!record?.approved) return null;
  if (normalizeEmail(record.email) !== normalizeEmail(email)) return null;
  return record;
}

export async function saveOtp(email: string, otp: OtpRecord) {
  await writeKey(`otp/${hashEmail(email)}.json`, JSON.stringify(otp));
}

export async function readOtp(email: string) {
  const raw = await readKey(`otp/${hashEmail(email)}.json`);
  return raw ? (JSON.parse(raw) as OtpRecord) : null;
}

export async function clearOtp(email: string) {
  await writeKey(`otp/${hashEmail(email)}.json`, JSON.stringify({ hash: "", expiresAt: 0, tries: 0 }));
}

export async function hitRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const raw = await readKey(`rate/${key}.json`);
  const current = raw ? (JSON.parse(raw) as RateRecord) : { count: 0, resetAt: now + windowMs };
  const next = current.resetAt <= now ? { count: 1, resetAt: now + windowMs } : { count: current.count + 1, resetAt: current.resetAt };
  await writeKey(`rate/${key}.json`, JSON.stringify(next));
  return next.count <= limit;
}
