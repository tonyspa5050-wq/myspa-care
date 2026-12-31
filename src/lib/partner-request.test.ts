import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PARTNER_CHECKBOX_INFO,
  PARTNER_CHECKBOX_NO_GUARANTEE,
  PARTNER_CHECKBOX_TERMS,
  PARTNER_CHECKBOX_WORKMANSHIP,
} from "../data/partnership.ts";
import { FORMSUBMIT_ENDPOINT } from "./booking-request.ts";
import {
  PARTNER_SUBMIT_TIMEOUT_MS,
  PartnerNetworkError,
  buildPartnerAutoresponse,
  buildPartnerFormSubmitPayload,
  hasPartnerErrors,
  parsePartnerFields,
  partnerSubject,
  postPartnerFormSubmit,
  relayPartnerRequest,
  serializePartnerFields,
  submitPartnerRequest,
  validatePartner,
  type PartnerFields,
} from "./partner-request.ts";

const base: PartnerFields = {
  businessName: "  Riverbend Nails  ",
  businessType: "Nail salon",
  ownerName: "Alex Rivera",
  phone: "470-555-0144",
  email: "alex@example.com",
  address: "12 Main St",
  city: "Barnesville",
  state: "GA",
  zip: "30204",
  yearsInBusiness: "6",
  employeeCount: "4",
  locationCount: "3",
  hireIntent: "yes",
  hireRoles: ["nail-tech", "general-helper"],
  notes: "Looking for weekend help",
  confirmInfo: true,
  acceptTerms: true,
  acceptWorkmanship: true,
  acceptNoGuarantee: true,
};

function jsonResponse(body: unknown, status = 200, contentType = "application/json") {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
    headers: { "Content-Type": contentType },
  });
}

function hangingFetch(_input: RequestInfo | URL, init?: RequestInit) {
  return new Promise<Response>((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => {
      const error = new Error("Aborted");
      error.name = "AbortError";
      reject(error);
    });
  });
}

describe("validatePartner", () => {
  it("requires business, business type, owner, phone, email, city, state, and all four agreements", () => {
    const errors = validatePartner({
      ...base,
      businessName: " ",
      businessType: "",
      ownerName: "",
      phone: "",
      email: "",
      city: "",
      state: " ",
      confirmInfo: false,
      acceptTerms: false,
      acceptWorkmanship: false,
      acceptNoGuarantee: false,
    });
    assert.equal(errors.businessName, "Please enter your business name.");
    assert.equal(errors.businessType, "Please select your business type.");
    assert.equal(errors.ownerName, "Please enter the owner name.");
    assert.equal(errors.phone, "Please enter a phone number.");
    assert.equal(errors.email, "Please enter an email address.");
    assert.equal(errors.city, "Please enter the city.");
    assert.equal(errors.state, "Please enter the state.");
    assert.equal(errors.confirmInfo, "Please confirm that the information you provided is correct.");
    assert.equal(errors.acceptTerms, "Please accept the mySpa.care Partnership Terms & Policy.");
    assert.equal(
      errors.acceptWorkmanship,
      "Please confirm that your business is responsible for its own workmanship and conduct.",
    );
    assert.equal(
      errors.acceptNoGuarantee,
      "Please confirm that you understand mySpa.care does not guarantee clients or bookings.",
    );
    assert.equal(hasPartnerErrors(errors), true);
  });

  it("rejects an invalid email", () => {
    const errors = validatePartner({ ...base, email: "not-an-email" });
    assert.equal(errors.email, "Please enter a valid email address.");
  });

  it("requires at least one location", () => {
    assert.equal(
      validatePartner({ ...base, locationCount: "" }).locationCount,
      "Please enter the number of locations. Use 1 or more.",
    );
    assert.equal(
      validatePartner({ ...base, locationCount: "0" }).locationCount,
      "Please enter the number of locations. Use 1 or more.",
    );
    assert.equal(validatePartner({ ...base, locationCount: "1" }).locationCount, undefined);
  });
});

describe("buildPartnerFormSubmitPayload", () => {
  it("uses the mySpa.care subject and includes the three agreements", () => {
    const payload = buildPartnerFormSubmitPayload(base);
    assert.equal(payload._subject, "mySpa.care — New Partner Sign-up from Riverbend Nails");
    assert.equal(partnerSubject("Riverbend Nails"), payload._subject);
    assert.equal(payload["Business Name"], "Riverbend Nails");
    assert.equal(payload["Business Type"], "Nail salon");
    assert.equal(payload["Owner Name"], "Alex Rivera");
    assert.equal(payload.Phone, "470-555-0144");
    assert.equal(payload.Email, "alex@example.com");
    assert.equal(payload.City, "Barnesville");
    assert.equal(payload.State, "GA");
    assert.equal(payload["Would Like to Hire More People"], "Yes");
    assert.match(payload["Roles to Hire"], /Nail tech/);
    assert.equal(payload["Information Confirmation"], PARTNER_CHECKBOX_INFO);
    assert.equal(payload["Partnership Terms"], PARTNER_CHECKBOX_TERMS);
    assert.equal(payload["Workmanship Statement"], PARTNER_CHECKBOX_WORKMANSHIP);
    assert.equal(payload["No Guarantee Statement"], PARTNER_CHECKBOX_NO_GUARANTEE);
    assert.equal(payload["No Guarantee Acknowledgment"], "Yes");
    assert.match(payload["Workmanship Statement"], /mySpa\.care does not guarantee my workmanship/);
    assert.equal(payload["Number of Locations"], "3");
    assert.match(
      payload["Partnership Fee"],
      /Founding Partner rate: \$12\/month per location, or \$120\/year per location \(two months free\)/,
    );
    assert.match(payload["Partnership Fee"], /3 locations = \$36\/month or \$360\/year/);
    assert.match(payload["Partnership Fee"], /does not charge a card/);
    assert.match(payload["Partnership Fee"], /paid in full by Zelle to tonyspa5050@gmail.com/);
    assert.match(payload["Partnership Fee"], /No partial payments/);
    const confirmation = buildPartnerAutoresponse();
    assert.equal(payload._autoresponse, undefined);
    assert.match(confirmation, /paid in full by Zelle to tonyspa5050@gmail.com/);
    assert.match(confirmation, /before the partnership is activated/);
    assert.match(payload["Partnership Terms"], /\$12\/month or \$120\/year PER LOCATION/);
    assert.doesNotMatch(JSON.stringify(payload), /TBA|to be announced/i);
    assert.match(confirmation, /Founding Partner rate: \$12\/month per location/);
    assert.equal(payload._replyto, "alex@example.com");
    assert.doesNotMatch(JSON.stringify(payload), /CT Nails/);
    assert.match(confirmation, /mySpa\.care partner program/);
  });
});

describe("postPartnerFormSubmit", () => {
  it("posts the partner payload to FormSubmit without a live network call", async () => {
    const calls: Array<{ url: string; body: Record<string, string> }> = [];
    const outcome = await postPartnerFormSubmit(base, {
      fetch: async (input, init) => {
        calls.push({
          url: String(input),
          body: JSON.parse(String(init?.body)) as Record<string, string>,
        });
        return jsonResponse(
          { success: "true", message: "The form was submitted successfully." },
          200,
          "text/html; charset=UTF-8",
        );
      },
    });

    assert.equal(outcome, "sent");
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.url, FORMSUBMIT_ENDPOINT);
    assert.equal(calls[0]?.body._subject, "mySpa.care — New Partner Sign-up from Riverbend Nails");
    assert.equal(calls[0]?.body["Workmanship Acknowledgment"], "Yes");
  });

  it("treats a slow FormSubmit reply as ambiguous instead of throwing", async () => {
    const outcome = await postPartnerFormSubmit(base, {
      timeoutMs: 20,
      fetch: hangingFetch,
    });
    assert.equal(outcome, "ambiguous");
  });
});

describe("relayPartnerRequest", () => {
  it("treats an opaque FormSubmit HTML response as delivered", async () => {
    const result = await relayPartnerRequest(base, {
      fetch: async () => jsonResponse("<html>Thanks</html>", 200, "text/html"),
    });
    assert.equal(result.outcome, "ambiguous");
  });

  it("does not call FormSubmit when the honeypot is filled", async () => {
    let called = false;
    const result = await relayPartnerRequest(
      { ...base, honey: "bot" },
      {
        fetch: async () => {
          called = true;
          return jsonResponse({ success: "true" });
        },
      },
    );
    assert.equal(called, false);
    assert.equal(result.outcome, "sent");
  });
});

describe("submitPartnerRequest", () => {
  it("uses a 30 second timeout and posts to the same-origin partner API", async () => {
    assert.equal(PARTNER_SUBMIT_TIMEOUT_MS, 30_000);
    const calls: string[] = [];
    const result = await submitPartnerRequest(base, {
      isOnline: () => true,
      fetch: async (input, init) => {
        calls.push(String(input));
        const payload = parsePartnerFields(JSON.parse(String(init?.body)));
        assert.equal(payload?.businessName, "  Riverbend Nails  ");
        return jsonResponse({ ok: true, outcome: "sent" });
      },
    });
    assert.deepEqual(calls, ["/api/partner"]);
    assert.equal(result.outcome, "sent");
  });

  it("falls back to FormSubmit when the partner relay does not confirm delivery", async () => {
    const calls: string[] = [];
    const result = await submitPartnerRequest(base, {
      isOnline: () => true,
      fetch: async (input) => {
        calls.push(String(input));
        if (String(input) === "/api/partner") {
          return jsonResponse({ ok: false, rejected: true }, 502);
        }
        return jsonResponse({ success: "true" });
      },
    });
    assert.equal(calls[0], "/api/partner");
    assert.equal(calls[1], FORMSUBMIT_ENDPOINT);
    assert.equal(result.outcome, "sent");
  });

  it("does not report success when the partner email is not confirmed", async () => {
    await assert.rejects(
      () =>
        submitPartnerRequest(base, {
          timeoutMs: 20,
          isOnline: () => true,
          fetch: hangingFetch,
        }),
      /Could not send the partner application/,
    );
  });

  it("throws only when the device is offline", async () => {
    await assert.rejects(
      () =>
        submitPartnerRequest(base, {
          isOnline: () => false,
          fetch: async () => {
            throw new Error("should not fetch while offline");
          },
        }),
      PartnerNetworkError,
    );
  });

  it("round-trips partner fields for the API relay", () => {
    const parsed = parsePartnerFields(serializePartnerFields(base));
    assert.equal(parsed?.businessName, base.businessName);
    assert.equal(parsed?.businessType, "Nail salon");
    assert.equal(parsed?.acceptWorkmanship, true);
    assert.equal(parsed?.acceptNoGuarantee, true);
    assert.equal(parsed?.locationCount, "3");
    assert.deepEqual(parsed?.hireRoles, ["nail-tech", "general-helper"]);
  });
});
