import { normalizeMetrics } from "./metrics.ts";
import { isEmail, normalizeEmail } from "./crypto.server.ts";
import type { PublicSkinResult, SkinResultRecord, SkinRoutineStep } from "./types.ts";

function asRoutine(input: unknown): SkinRoutineStep[] {
  if (!Array.isArray(input)) return [];
  return input.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    if (typeof row.product !== "string" || typeof row.step !== "string") return [];
    if (typeof row.why !== "string" || typeof row.price !== "string") return [];
    return [{ product: row.product, step: row.step, why: row.why, price: row.price }];
  });
}

export function parseSkinResultRecord(input: unknown): SkinResultRecord | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (typeof value.email !== "string" || !isEmail(normalizeEmail(value.email))) return null;
  if (typeof value.firstName !== "string" || !value.firstName.trim()) return null;
  if (typeof value.scanDate !== "string" || !value.scanDate.trim()) return null;
  const overall = Number(value.overall);
  if (!Number.isFinite(overall)) return null;
  return {
    email: normalizeEmail(value.email),
    firstName: value.firstName.trim(),
    scanDate: value.scanDate.trim(),
    overall: Math.max(0, Math.min(100, Math.round(overall))),
    metrics: normalizeMetrics(value.metrics),
    routine: asRoutine(value.routine),
    notes: typeof value.notes === "string" ? value.notes : "",
    approved: value.approved === true,
  };
}

export function toPublicResult(record: SkinResultRecord): PublicSkinResult {
  return {
    firstName: record.firstName,
    scanDate: record.scanDate,
    overall: record.overall,
    metrics: record.metrics,
    routine: record.routine,
    notes: record.notes,
  };
}
