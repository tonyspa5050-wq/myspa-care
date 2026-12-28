import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { BOOKING_CONSENT_TEXT, LASER_HAIR_NOTICE } from "../data/salon.ts";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");

describe("laser notice and booking consent", () => {
  it("explains gradual laser reduction, multiple sessions, and that results vary", () => {
    assert.match(LASER_HAIR_NOTICE, /gradually reduces unwanted hair growth/);
    assert.match(LASER_HAIR_NOTICE, /multiple sessions/);
    assert.match(LASER_HAIR_NOTICE, /hormones/);
    assert.match(LASER_HAIR_NOTICE, /hair growth cycles/);
    assert.match(LASER_HAIR_NOTICE, /no treatment outcome is guaranteed 100%/);
    assert.match(LASER_HAIR_NOTICE, /does not remove hair instantly or permanently/);
    assert.match(homepage, /category\.id === "laser"/);
    assert.match(homepage, /LASER_HAIR_NOTICE/);
  });

  it("requires the Terms & Conditions and consent checkbox on the booking form", () => {
    assert.match(BOOKING_CONSENT_TEXT, /Terms & Conditions/);
    assert.match(BOOKING_CONSENT_TEXT, /individual results vary/);
    assert.match(BOOKING_CONSENT_TEXT, /no service or treatment outcome is guaranteed 100%/);
    assert.match(BOOKING_CONSENT_TEXT, /laser hair reduction requires multiple sessions/);
    assert.match(homepage, /BOOKING_CONSENT_TEXT/);
    assert.match(homepage, /booking-consent-error/);
    assert.match(homepage, /Please check both boxes before sending/);
  });
});
