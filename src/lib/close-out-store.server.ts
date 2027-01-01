import { mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import { dirname, join } from "node:path";
import { env } from "./env.server.ts";

export type CloseOutRecord = {
  eventId: string;
  email: string;
  firstName: string;
  service: string;
  appointmentDate: string;
  closedOutAt: string;
  status: "sending" | "sent";
  source?: string;
};

const memory = new Map<string, string>();

function blobEnabled() {
  return Boolean(env("BLOB_READ_WRITE_TOKEN"));
}

function localRoot() {
  return join(process.cwd(), ".data", "closeouts");
}

function eventKey(eventId: string) {
  return `closeouts/by-event/${encodeURIComponent(eventId)}.json`;
}

function dayKey(date: string, eventId: string) {
  return `closeouts/${date}/${encodeURIComponent(eventId)}.json`;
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
    throw new Error("Close-out storage is not configured.");
  }
  if (memory.has(key)) return memory.get(key) ?? null;
  try {
    return await readFile(join(localRoot(), key), "utf8");
  } catch {
    return null;
  }
}

async function writeKey(key: string, value: string, allowOverwrite: boolean) {
  if (blobEnabled()) {
    const { put } = await import("@vercel/blob");
    await put(key, value, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite,
      contentType: "application/json",
    });
    return;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Close-out storage is not configured.");
  }
  if (!allowOverwrite && memory.has(key)) {
    throw new Error("Close-out record already exists.");
  }
  memory.set(key, value);
  const path = join(localRoot(), key);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, value, "utf8");
}

async function deleteKey(key: string) {
  if (blobEnabled()) {
    const { del } = await import("@vercel/blob");
    await del(key);
    return;
  }
  memory.delete(key);
  try {
    await unlink(join(localRoot(), key));
  } catch {
    // The local close-out file may already be gone.
  }
}

function parseRecord(raw: string | null) {
  if (!raw) return null;
  try {
    const record = JSON.parse(raw) as CloseOutRecord;
    if (!record?.eventId || !record.appointmentDate) return null;
    if (typeof record.email !== "string") record.email = "";
    return record;
  } catch {
    return null;
  }
}

export async function readCloseOut(eventId: string) {
  return parseRecord(await readKey(eventKey(eventId)));
}

export async function claimCloseOut(record: CloseOutRecord) {
  const existing = await readCloseOut(record.eventId);
  if (existing) return existing;
  const value = JSON.stringify(record);
  try {
    await writeKey(eventKey(record.eventId), value, false);
    await writeKey(dayKey(record.appointmentDate, record.eventId), value, true);
    return null;
  } catch {
    return (await readCloseOut(record.eventId)) ?? record;
  }
}

export async function saveCloseOut(record: CloseOutRecord) {
  const value = JSON.stringify(record);
  await writeKey(eventKey(record.eventId), value, true);
  await writeKey(dayKey(record.appointmentDate, record.eventId), value, true);
}

export async function clearCloseOut(record: CloseOutRecord) {
  await deleteKey(eventKey(record.eventId));
  await deleteKey(dayKey(record.appointmentDate, record.eventId));
}

export async function listCloseOutsForDate(date: string) {
  if (blobEnabled()) {
    const { list } = await import("@vercel/blob");
    const records: CloseOutRecord[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: `closeouts/${date}/`, cursor, limit: 1000 });
      for (const blob of page.blobs) {
        const record = parseRecord(await readKey(blob.pathname));
        if (record?.status === "sent") records.push(record);
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return records;
  }

  const { readdir } = await import("node:fs/promises");
  try {
    const files = await readdir(join(localRoot(), "closeouts", date));
    const records: CloseOutRecord[] = [];
    for (const file of files) {
      const record = parseRecord(await readKey(`closeouts/${date}/${file}`));
      if (record?.status === "sent") records.push(record);
    }
    return records;
  } catch {
    return [];
  }
}
