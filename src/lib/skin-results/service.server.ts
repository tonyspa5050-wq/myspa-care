import {
  CODE_TTL_MS,
  MAX_CODE_TRIES,
  SESSION_TTL_MS,
  createCode,
  hashCode,
  hashEmail,
  isEmail,
  normalizeEmail,
  readCookie,
  readSession,
  safeEqual,
  SESSION_COOKIE,
  signSession,
} from "./crypto.server.ts";
import { sendSkinResultsCode } from "./email.server.ts";
import { toPublicResult } from "./record.ts";
import {
  clearOtp,
  hitRateLimit,
  readApprovedRecord,
  readOtp,
  saveOtp,
} from "./store.server.ts";
import { SKIN_RESULTS_CODE_MESSAGE } from "./types.ts";

export async function requestSkinResultsCode(emailInput: string, ip: string) {
  const email = normalizeEmail(emailInput);
  if (!isEmail(email)) {
    return { ok: true, message: SKIN_RESULTS_CODE_MESSAGE };
  }

  const emailKey = `email-${hashEmail(email)}`;
  const ipKey = `ip-${hashEmail(ip || "unknown")}`;
  const emailAllowed = await hitRateLimit(emailKey, 5, 15 * 60 * 1000);
  const ipAllowed = await hitRateLimit(ipKey, 20, 15 * 60 * 1000);
  if (!emailAllowed || !ipAllowed) {
    return { ok: false, message: "Please wait a few minutes before requesting another code." };
  }

  const record = await readApprovedRecord(email);
  if (record) {
    const code = createCode();
    await saveOtp(email, {
      hash: hashCode(email, code),
      expiresAt: Date.now() + CODE_TTL_MS,
      tries: 0,
    });
    const sent = await sendSkinResultsCode(email, code);
    if (!sent.ok) {
      return {
        ok: false,
        message: `The code email could not be sent. ${sent.error}`,
      };
    }
  }

  return { ok: true, message: SKIN_RESULTS_CODE_MESSAGE };
}

export async function verifySkinResultsCode(emailInput: string, codeInput: string) {
  const email = normalizeEmail(emailInput);
  const code = codeInput.trim();
  if (!isEmail(email) || !/^\d{6}$/.test(code)) {
    return { ok: false as const, message: "That code did not match. Please try again." };
  }

  const otp = await readOtp(email);
  if (!otp || !otp.hash || otp.expiresAt < Date.now() || otp.tries >= MAX_CODE_TRIES) {
    return { ok: false as const, message: "That code did not match. Please try again." };
  }

  const matches = safeEqual(otp.hash, hashCode(email, code));
  if (!matches) {
    await saveOtp(email, { ...otp, tries: otp.tries + 1 });
    return { ok: false as const, message: "That code did not match. Please try again." };
  }

  const record = await readApprovedRecord(email);
  await clearOtp(email);
  if (!record) {
    return { ok: false as const, message: "That code did not match. Please try again." };
  }

  const expiresAt = Date.now() + SESSION_TTL_MS;
  return {
    ok: true as const,
    token: signSession(email, expiresAt),
    result: toPublicResult(record),
  };
}

export async function readSkinResultsSession(request: Request) {
  const session = readSession(readCookie(request, SESSION_COOKIE));
  if (!session) return null;
  const record = await readApprovedRecord(session.email);
  if (!record) return null;
  return toPublicResult(record);
}
