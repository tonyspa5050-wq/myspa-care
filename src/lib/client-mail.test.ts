import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  BOOKING_CLIENT_EMAIL_SUBJECT,
  PARTNER_CLIENT_EMAIL_SUBJECT,
  clientEmailHtml,
  sendBookingClientConfirmation,
  sendPartnerApplicationConfirmation,
} from "./client-mail.server.ts";
import { CLIENT_EMAIL_FROM, sendClientEmail } from "./resend.server.ts";
import type { BookingFields } from "./booking-request.ts";
import type { PartnerFields } from "./partner-request.ts";

const bookingApi = readFileSync(new URL("../routes/api/booking.ts", import.meta.url), "utf8");
const partnerApi = readFileSync(new URL("../routes/api/partner.ts", import.meta.url), "utf8");
const partnerBookingApi = readFileSync(new URL("../routes/api/partner-booking.ts", import.meta.url), "utf8");

const booking: BookingFields = {
  name: "Maya Chen",
  phone: "470-555-0100",
  email: "maya@example.com",
  date: "2026-12-28",
  time: "10:00",
  note: "",
  selected: [{ id: "regular-manicure", name: "Regular Manicure", price: "$25" }],
  agreed: true,
  consent: true,
  appointment: {
    ref: "ab12cd34",
    name: "Maya Chen",
    date: "2026-12-28",
    time: "10:00",
    services: ["Regular Manicure"],
    note: "",
    durationMinutes: 90,
    createdAt: "2026-12-26T12:00:00.000Z",
  },
};

const partner: PartnerFields = {
  businessName: "Riverbend Nails",
  businessType: "Nail salon",
  ownerName: "Alex Rivera",
  phone: "470-555-0144",
  email: "alex@example.com",
  address: "",
  city: "Barnesville",
  state: "GA",
  zip: "",
  yearsInBusiness: "",
  employeeCount: "",
  locationCount: "1",
  hireIntent: "no",
  hireRoles: [],
  notes: "",
  confirmInfo: true,
  acceptTerms: true,
  acceptWorkmanship: true,
  acceptNoGuarantee: true,
};

describe("client email sender", () => {
  it("sends client mail from info@myspa.care through Resend", async () => {
    const previous = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = "re_test_key";
    const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
    try {
      const result = await sendClientEmail(
        {
          to: "maya@example.com",
          subject: "Hello",
          text: "Body",
          html: "<p>Body</p>",
        },
        {
          fetch: async (input, init) => {
            calls.push({
              url: String(input),
              body: JSON.parse(String(init?.body)) as Record<string, unknown>,
            });
            return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
          },
        },
      );
      assert.deepEqual(result, { ok: true });
      assert.equal(calls[0]?.url, "https://api.resend.com/emails");
      assert.equal(calls[0]?.body.from, CLIENT_EMAIL_FROM);
      assert.deepEqual(calls[0]?.body.to, ["maya@example.com"]);
      assert.equal(CLIENT_EMAIL_FROM, "CT Nails & Spa <info@myspa.care>");
    } finally {
      if (previous === undefined) delete process.env.RESEND_API_KEY;
      else process.env.RESEND_API_KEY = previous;
    }
  });

  it("sends the booking and partner confirmations to the client", async () => {
    const previous = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = "re_test_key";
    const subjects: string[] = [];
    const fetchImpl: typeof fetch = async (_input, init) => {
      const body = JSON.parse(String(init?.body)) as { subject: string; from: string; to: string[] };
      subjects.push(body.subject);
      assert.equal(body.from, "CT Nails & Spa <info@myspa.care>");
      return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
    };
    try {
      assert.deepEqual(await sendBookingClientConfirmation(booking, { fetch: fetchImpl }), { ok: true });
      assert.deepEqual(await sendPartnerApplicationConfirmation(partner, { fetch: fetchImpl }), {
        ok: true,
      });
      assert.deepEqual(subjects, [BOOKING_CLIENT_EMAIL_SUBJECT, PARTNER_CLIENT_EMAIL_SUBJECT]);
      assert.match(clientEmailHtml("A < B"), /A &lt; B/);
    } finally {
      if (previous === undefined) delete process.env.RESEND_API_KEY;
      else process.env.RESEND_API_KEY = previous;
    }
  });

  it("keeps salon notices on the booking and partner APIs and does not email Chloe clients", () => {
    assert.match(bookingApi, /sendBookingClientConfirmation/);
    assert.match(partnerApi, /sendPartnerApplicationConfirmation/);
    assert.doesNotMatch(partnerBookingApi, /sendClientEmail|sendBookingClientConfirmation|Resend/);
  });
});
