import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BOOKING_API_PATH,
  BOOKING_SUBMIT_TIMEOUT_MS,
  BookingNetworkError,
  FORMSUBMIT_ENDPOINT,
  buildAutoresponse,
  buildFormSubmitPayload,
  buildRequestSummary,
  hasBookingErrors,
  interpretFormSubmitResponse,
  parseBookingFields,
  postFormSubmit,
  relayBookingRequest,
  serializeBookingFields,
  submitBookingRequest,
  validateBooking,
  type BookingFields,
} from "./booking-request.ts";

const appointment = {
  ref: "ab12cd34",
  name: "Maya Chen",
  date: "2026-12-28",
  time: "10:00",
  services: ["Regular Manicure", "Signature Glow"],
  note: "Gel polish please",
  createdAt: "2026-12-26T12:00:00.000Z",
};

const base: BookingFields = {
  name: "  Maya Chen  ",
  phone: "470-555-0100",
  email: "",
  date: "2026-12-28",
  time: "10:00",
  note: "Gel polish please",
  agreed: true,
  consent: true,
  selected: [
    { id: "manicures-regular", name: "Regular Manicure", price: "$30" },
    {
      id: "signature-glow",
      name: "Signature Glow",
      price: "$90",
      deposit: "$10 Zelle deposit",
    },
  ],
  appointment,
};

describe("validateBooking", () => {
  it("requires a name, a phone or email, a date, a time, the spa policy, and consent", () => {
    const errors = validateBooking({
      ...base,
      name: " ",
      phone: "",
      email: "",
      date: "",
      time: "",
      agreed: false,
      consent: false,
    });
    assert.equal(errors.name, "Please enter your name.");
    assert.equal(errors.contact, "Please add a phone number or email so the salon can reach you.");
    assert.equal(errors.date, "Please pick a date on the calendar.");
    assert.equal(errors.time, "Please pick an open time.");
    assert.equal(errors.agreed, "Please agree to the Spa Policy before sending your request.");
    assert.equal(
      errors.consent,
      "Please accept the Terms & Conditions and consent before sending your request.",
    );
    assert.equal(hasBookingErrors(errors), true);
  });

  it("accepts email without a phone number", () => {
    const errors = validateBooking({
      ...base,
      phone: "",
      email: "maya@example.com",
    });
    assert.deepEqual(errors, {});
  });

  it("rejects an invalid email even when a phone number is present", () => {
    const errors = validateBooking({
      ...base,
      email: "not-an-email",
    });
    assert.equal(errors.email, "Please enter a valid email address.");
  });

  it("requires a consultation topic when a general free consultation is selected", () => {
    const errors = validateBooking({
      ...base,
      selected: [
        {
          id: "laser-consult",
          name: "Free consultation for all new clients",
          price: "Free",
        },
      ],
    });
    assert.equal(errors.consultation, "Please choose what your consultation is for.");
    assert.equal(hasBookingErrors(errors), true);
  });

  it("requires Other consultation text and accepts a chosen topic", () => {
    const selected = [
      {
        id: "laser-consult",
        name: "Free consultation for all new clients",
        price: "Free",
      },
    ];
    assert.equal(
      validateBooking({ ...base, selected, consultationTopic: "Other" }).consultation,
      "Please tell us what your consultation is for.",
    );
    assert.deepEqual(
      validateBooking({
        ...base,
        selected,
        consultationTopic: "Skin Care & Facials",
      }),
      {},
    );
  });
});

describe("buildFormSubmitPayload", () => {
  it("builds a service-request payload with reply-to and keeps the client copy off sendm8", () => {
    const fields = {
      ...base,
      email: "maya@example.com",
    };
    const payload = buildFormSubmitPayload(fields);
    const confirmation = buildAutoresponse(fields);
    assert.equal(payload._subject, "CT Nails & Spa — New Service Request from Maya Chen");
    assert.equal(payload._template, "table");
    assert.equal(payload._captcha, "false");
    assert.equal(payload._honey, "");
    assert.equal(payload._replyto, "maya@example.com");
    assert.equal(payload.email, "maya@example.com");
    assert.equal(payload.Name, "Maya Chen");
    assert.equal(payload.Email, "maya@example.com");
    assert.match(payload["Selected Services"], /Regular Manicure/);
    assert.equal(payload.Date, "Monday, December 28, 2026");
    assert.equal(payload.Time, "10:00 AM–11:30 AM Eastern");
    assert.equal(payload.Duration, "90 min");
    assert.match(payload["Appointment Link"], /^https:\/\/myspa\.care\/appointment\?/);
    assert.match(payload["Appointment Link"], /date=2026-12-28/);
    assert.match(payload["Appointment Link"], /time=10%3A00/);
    assert.match(confirmation, /10:00 AM/);
    assert.match(confirmation, /myspa\.care\/appointment/);
    assert.match(confirmation, /775 Veterans Pkwy/);
    assert.match(confirmation, /470-592-2011/);
    assert.match(confirmation, /https:\/\/www\.myspa\.care\/pay/);
    assert.match(
      confirmation,
      /No deposit is required for nail services or services \$100 and under/,
    );
    assert.match(confirmation, /high-priced service over \$100/);
    assert.equal(payload._cc, undefined);
    assert.equal(payload._autoresponse, undefined);
    assert.equal(payload["Customer Confirmation"], confirmation);
    assert.equal(payload["Salon Phone"], "470-592-2011");
    assert.match(payload["Deposit Reminder"], /No deposit is required for nail services/);
    assert.match(payload["Deposit Reminder"], /taken off the bill on the day of service/);
    assert.equal(payload["Spa Policy Agreed"], "Yes");
    assert.equal(payload["Terms & Consent Accepted"], "Yes");
    assert.match(payload["Request Summary"], /Terms & Consent Accepted: Yes/);
    assert.match(payload["Request Summary"], /Email: maya@example.com/);
  });

  it("uses the inquiry subject when no services are selected", () => {
    const payload = buildFormSubmitPayload({
      ...base,
      selected: [],
      email: "",
    });
    assert.equal(payload._subject, "CT Nails & Spa — New Inquiry from Maya Chen");
    assert.equal(payload._replyto, undefined);
    assert.equal(payload._autoresponse, undefined);
    assert.equal(payload["Selected Services"], "None selected — please help me choose");
  });

  it("includes the consultation topic in Selected Services and the appointment link", () => {
    const payload = buildFormSubmitPayload({
      ...base,
      selected: [
        {
          id: "laser-consult",
          name: "Free consultation for all new clients",
          price: "Free",
        },
      ],
      consultationTopic: "Skin Care & Facials",
      appointment: {
        ...appointment,
        services: ["Free consultation for all new clients"],
        durationMinutes: 30,
      },
    });
    assert.match(payload["Selected Services"], /Free consultation — Skin Care & Facials/);
    const appointmentUrl = new URL(payload["Appointment Link"]);
    assert.equal(
      appointmentUrl.searchParams.get("services"),
      "Free consultation — Skin Care & Facials",
    );
    assert.match(payload["Request Summary"], /Free consultation — Skin Care & Facials/);
  });
});

describe("buildRequestSummary", () => {
  it("includes email, date, time, and the appointment link in the copyable request text", () => {
    const summary = buildRequestSummary({ ...base, email: "maya@example.com" });
    assert.match(summary, /Email: maya@example.com/);
    assert.match(summary, /Regular Manicure/);
    assert.match(summary, /Date: Monday, December 28, 2026/);
    assert.match(summary, /Time: 10:00 AM–11:30 AM/);
    assert.match(summary, /Duration: 90 min/);
    assert.match(summary, /https:\/\/myspa\.care\/appointment\?/);
  });
});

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

describe("interpretFormSubmitResponse", () => {
  it("accepts a confirmed sendm8 delivery and rejects a form still waiting for owner confirmation", () => {
    assert.equal(interpretFormSubmitResponse(200, '{"ok":true,"id":"abc"}'), "sent");
    assert.equal(
      interpretFormSubmitResponse(200, '{"ok":true,"pending":"confirmation"}'),
      "rejected",
    );
  });

  it("accepts FormSubmit AJAX success as the string true", () => {
    assert.equal(
      interpretFormSubmitResponse(
        200,
        '{"success":"true","message":"The form was submitted successfully."}',
      ),
      "sent",
    );
  });

  it("treats unreadable bodies as ambiguous and a challenge page as failed", () => {
    assert.equal(interpretFormSubmitResponse(200, "<html>Thanks</html>"), "ambiguous");
    assert.equal(interpretFormSubmitResponse(200, ""), "ambiguous");
    assert.equal(interpretFormSubmitResponse(200, "<html>Just a moment...</html>"), "rejected");
  });

  it("marks an explicit FormSubmit rejection", () => {
    assert.equal(
      interpretFormSubmitResponse(
        200,
        '{"success":"false","message":"This form needs Activation."}',
      ),
      "rejected",
    );
  });

  it("treats a Cloudflare challenge as a failed send", () => {
    assert.equal(
      interpretFormSubmitResponse(403, "<html><title>Just a moment...</title></html>"),
      "rejected",
    );
  });
});

describe("postFormSubmit", () => {
  it("posts the salon payload to the FormSubmit AJAX endpoint", async () => {
    const calls: Array<{ url: string; body: Record<string, string> }> = [];
    const outcome = await postFormSubmit(base, {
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
    assert.equal(calls[0]?.body.Name, "Maya Chen");
    assert.equal(calls[0]?.body.Phone, "470-555-0100");
    assert.equal(calls[0]?.body.Email, "—");
    assert.match(calls[0]?.body["Selected Services"] ?? "", /Regular Manicure/);
    assert.equal(calls[0]?.body.Date, "Monday, December 28, 2026");
    assert.equal(calls[0]?.body.Time, "10:00 AM–11:30 AM Eastern");
    assert.match(calls[0]?.body["Appointment Link"] ?? "", /^https:\/\/myspa\.care\/appointment\?/);
    assert.equal(calls[0]?.body.Note, "Gel polish please");
    assert.equal(calls[0]?.body["Spa Policy Agreed"], "Yes");
    assert.equal(calls[0]?.body["Terms & Consent Accepted"], "Yes");
    assert.match(calls[0]?.body["Request Summary"] ?? "", /Maya Chen/);
    assert.equal(calls[0]?.body._subject, "CT Nails & Spa — New Service Request from Maya Chen");
  });

  it("treats a slow FormSubmit reply as ambiguous instead of throwing", async () => {
    const outcome = await postFormSubmit(base, {
      timeoutMs: 20,
      fetch: hangingFetch,
    });
    assert.equal(outcome, "ambiguous");
  });
});

describe("relayBookingRequest", () => {
  it("treats an opaque FormSubmit HTML response as delivered", async () => {
    const result = await relayBookingRequest(base, {
      fetch: async () => jsonResponse("<html>Thanks</html>", 200, "text/html"),
    });
    assert.equal(result.outcome, "ambiguous");
  });

  it("does not call FormSubmit when the honeypot is filled", async () => {
    let called = false;
    const result = await relayBookingRequest(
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

describe("submitBookingRequest", () => {
  it("uses a 30 second timeout and posts to the same-origin booking API", async () => {
    assert.equal(BOOKING_SUBMIT_TIMEOUT_MS, 30_000);
    const calls: string[] = [];
    const result = await submitBookingRequest(base, {
      isOnline: () => true,
      fetch: async (input, init) => {
        calls.push(String(input));
        const payload = parseBookingFields(JSON.parse(String(init?.body)));
        assert.equal(payload?.name, "  Maya Chen  ");
        return jsonResponse({ ok: true, outcome: "sent" });
      },
    });
    assert.deepEqual(calls, [BOOKING_API_PATH]);
    assert.equal(result.outcome, "sent");
  });

  it("falls back to FormSubmit in the browser when the salon relay does not confirm delivery", async () => {
    const calls: string[] = [];
    const result = await submitBookingRequest(base, {
      isOnline: () => true,
      fetch: async (input) => {
        calls.push(String(input));
        if (String(input) === BOOKING_API_PATH) {
          return jsonResponse({ ok: false, outcome: "ambiguous" }, 502);
        }
        return jsonResponse({ success: "true", message: "The form was submitted successfully." });
      },
    });
    assert.deepEqual(calls, [BOOKING_API_PATH, FORMSUBMIT_ENDPOINT]);
    assert.equal(result.outcome, "sent");
  });

  it("does not report success when neither the relay nor FormSubmit confirms delivery", async () => {
    await assert.rejects(
      () =>
        submitBookingRequest(base, {
          timeoutMs: 20,
          isOnline: () => true,
          fetch: hangingFetch,
        }),
      /Could not send the request/,
    );
  });

  it("throws only when the device is offline", async () => {
    await assert.rejects(
      () =>
        submitBookingRequest(base, {
          isOnline: () => false,
          fetch: async () => {
            throw new Error("should not fetch while offline");
          },
        }),
      BookingNetworkError,
    );
  });

  it("round-trips booking fields for the API relay", () => {
    const parsed = parseBookingFields(serializeBookingFields(base));
    assert.equal(parsed?.name, base.name);
    assert.equal(parsed?.appointment?.ref, "ab12cd34");
    assert.equal(parsed?.selected.length, 2);
    assert.equal(parsed?.consent, true);
  });
});
