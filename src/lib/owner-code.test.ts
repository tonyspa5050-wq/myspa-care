import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { ownerPinMatches } from "./owner-auth.server.ts";
import { OWNER_HOME_URL, OWNER_IDLE_MS, OWNER_IDLE_WARNING_MS } from "./owner-privacy.ts";
import {
  clearOwnerLoginFailures,
  customOwnerCodeMatches,
  ownerLoginLocked,
  readCustomOwnerCode,
  recordOwnerLoginFailure,
  saveCustomOwnerCode,
} from "./owner-code.server.ts";

const ownerPage = readFileSync(new URL("../routes/owner/index.tsx", import.meta.url), "utf8");
const calendarPage = readFileSync(new URL("../routes/owner/calendar.tsx", import.meta.url), "utf8");
const loginApi = readFileSync(new URL("../routes/api/owner/login.ts", import.meta.url), "utf8");
const codeApi = readFileSync(new URL("../routes/api/owner/code.ts", import.meta.url), "utf8");
const logoutApi = readFileSync(new URL("../routes/api/owner/logout.ts", import.meta.url), "utf8");
const sessionControls = readFileSync(
  new URL("../components/owner-session-controls.tsx", import.meta.url),
  "utf8",
);
const ownerPrivacy = readFileSync(new URL("./owner-privacy.ts", import.meta.url), "utf8");

describe("owner code", () => {
  it("stores only a salted hash and uses it instead of the fallback pin", async () => {
    const previousBlob = process.env.BLOB_READ_WRITE_TOKEN;
    const previousNode = process.env.NODE_ENV;
    const previousPin = process.env.OWNER_CALENDAR_PIN;
    delete process.env.BLOB_READ_WRITE_TOKEN;
    process.env.NODE_ENV = "test";
    process.env.OWNER_CALENDAR_PIN = "fallback-code";
    try {
      await saveCustomOwnerCode("salon");
      const stored = await readCustomOwnerCode();
      assert.ok(stored?.salt);
      assert.ok(stored?.hash);
      assert.equal(JSON.stringify(stored).includes("salon"), false);
      assert.equal(await customOwnerCodeMatches("salon"), true);
      assert.equal(await ownerPinMatches("salon"), true);
      assert.equal(await ownerPinMatches("fallback-code"), false);
    } finally {
      if (previousBlob === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
      else process.env.BLOB_READ_WRITE_TOKEN = previousBlob;
      if (previousNode === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previousNode;
      if (previousPin === undefined) delete process.env.OWNER_CALENDAR_PIN;
      else process.env.OWNER_CALENDAR_PIN = previousPin;
    }
  });

  it("locks sign-in for 15 minutes after 5 wrong tries", async () => {
    const previousBlob = process.env.BLOB_READ_WRITE_TOKEN;
    const previousNode = process.env.NODE_ENV;
    delete process.env.BLOB_READ_WRITE_TOKEN;
    process.env.NODE_ENV = "test";
    const ip = "203.0.113.10";
    const now = Date.now();
    try {
      await clearOwnerLoginFailures(ip);
      for (let i = 0; i < 4; i += 1) await recordOwnerLoginFailure(ip, now);
      assert.equal(await ownerLoginLocked(ip, now), false);
      await recordOwnerLoginFailure(ip, now);
      assert.equal(await ownerLoginLocked(ip, now + 60_000), true);
      assert.equal(await ownerLoginLocked(ip, now + 15 * 60 * 1000 + 1), false);
    } finally {
      if (previousBlob === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
      else process.env.BLOB_READ_WRITE_TOKEN = previousBlob;
      if (previousNode === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previousNode;
    }
  });

  it("shows the change-code form only after sign-in", () => {
    assert.match(ownerPage, /Change owner code/);
    assert.match(ownerPage, /A longer code is safer/);
    assert.match(ownerPage, /signedIn \?/);
    assert.match(loginApi, /ownerLoginLocked/);
    assert.match(codeApi, /ownerAuthorized/);
    assert.match(codeApi, /OWNER_CODE_MIN_LENGTH/);
  });

  it("lets a signed-in owner log out, go home, and idle out after 10 minutes", () => {
    assert.match(ownerPage, /OwnerLogOutButton/);
    assert.match(ownerPage, /OwnerHomeLink/);
    assert.equal((ownerPage.match(/<OwnerLogOutButton/g) ?? []).length, 2);
    assert.match(calendarPage, /OwnerLogOutButton/);
    assert.equal(OWNER_IDLE_MS, 10 * 60 * 1000);
    assert.equal(OWNER_IDLE_WARNING_MS, 30 * 1000);
    assert.equal(OWNER_HOME_URL, "https://www.myspa.care/");
    assert.match(ownerPrivacy, /Still there\? You'll be logged out for privacy\./);
    assert.match(sessionControls, /OWNER_HOME_URL/);
    assert.match(sessionControls, /\/api\/owner\/logout/);
    assert.match(sessionControls, /OWNER_IDLE_MS/);
    assert.match(logoutApi, /clearOwnerSessionCookie/);
    assert.match(logoutApi, /Cache-Control": "no-store"/);
  });
});
