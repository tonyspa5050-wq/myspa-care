import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { readSession, signSession } from "./skin-results/crypto.server.ts";
import { DEMO_SKIN_RESULT } from "./skin-results/demo.server.ts";
import { parseSkinResultRecord, toPublicResult } from "./skin-results/record.ts";
import {
  M6_METRICS,
  SKIN_RESULTS_CODE_MESSAGE,
  SKIN_RESULTS_DISCLAIMER,
  SKIN_RESULTS_PRODUCTS,
} from "./skin-results/types.ts";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
const resultsPage = readFileSync(new URL("../routes/results.tsx", import.meta.url), "utf8");
const emailSender = readFileSync(new URL("./skin-results/email.server.ts", import.meta.url), "utf8");
const resendSender = readFileSync(new URL("./resend.server.ts", import.meta.url), "utf8");

describe("skin results portal", () => {
  it("keeps the demo record fake and complete", () => {
    assert.equal(DEMO_SKIN_RESULT.email, "demo@myspa.care");
    assert.equal(DEMO_SKIN_RESULT.approved, true);
    assert.match(DEMO_SKIN_RESULT.notes, /Fake demo record/);
    for (const metric of M6_METRICS) {
      assert.equal(typeof DEMO_SKIN_RESULT.metrics[metric], "number");
    }
    assert.equal(SKIN_RESULTS_PRODUCTS[0]?.price, "$36");
    assert.equal(SKIN_RESULTS_PRODUCTS.at(-1)?.price, "from $45");
  });

  it("keeps a signed session readable when the email contains a dot", () => {
    const token = signSession("demo@myspa.care", Date.now() + 60_000);
    assert.equal(readSession(token)?.email, "demo@myspa.care");
  });

  it("hides email and approval from the public result", () => {
    const parsed = parseSkinResultRecord({ ...DEMO_SKIN_RESULT, approved: false });
    assert.equal(parsed?.approved, false);
    const visible = toPublicResult(DEMO_SKIN_RESULT);
    assert.equal("email" in visible, false);
    assert.equal("approved" in visible, false);
    assert.equal(visible.firstName, "Demo");
  });

  it("adds the portal entry points and privacy copy", () => {
    assert.match(header, /Your Skin Results/);
    assert.match(header, /to="\/results"/);
    assert.match(homepage, /to="\/results"/);
    assert.match(homepage, /category.id === "skincare"/);
    assert.match(resultsPage, /SKIN_RESULTS_CODE_MESSAGE/);
    assert.equal(
      SKIN_RESULTS_CODE_MESSAGE,
      "If we have results for this email, a code is on its way.",
    );
    assert.match(resultsPage, /SKIN_RESULTS_DISCLAIMER/);
    assert.equal(
      SKIN_RESULTS_DISCLAIMER,
      "Skin checks are cosmetic, not a medical diagnosis. Recommendations reviewed by our licensed esthetician. Price may vary depending on your requests or skin needs.",
    );
    assert.match(resultsPage, /Book a RIMAN Facial \+ M6 Skin Check, from \$45/);
    assert.doesNotMatch(resultsPage, /phone/i);
  });

  it("sends the code with Resend and does not fall back to sendm8", () => {
    assert.match(resendSender, /https:\/\/api\.resend\.com\/emails/);
    assert.match(resendSender, /RESEND_API_KEY/);
    assert.match(resendSender, /CT Nails & Spa <info@myspa\.care>/);
    assert.match(emailSender, /sendClientEmail/);
    assert.doesNotMatch(emailSender, /results@myspa\.care/);
    assert.doesNotMatch(resendSender, /reply_to/);
    assert.match(emailSender, /Your myspa\.care code/);
    assert.match(emailSender, /expires in 10 minutes/);
    assert.match(emailSender, /470-592-2011|SALON\.phoneDisplay/);
    assert.doesNotMatch(emailSender, /sendm8|FORMSUBMIT/);
    assert.match(emailSender, /console\.error\("Resend could not send the skin results email"/);
    assert.doesNotMatch(emailSender, /console\.error\([^)]*,\s*code/);
    assert.doesNotMatch(resendSender, /console\.error\([^)]*,\s*key/);
  });
});
