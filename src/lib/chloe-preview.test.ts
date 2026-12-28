import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CHLOE_MENU, CHLOE_SALON, allChloeServices } from "../data/chloe-nails-spa.ts";
import {
  chloePreviewContainsPrivateContact,
  chloePreviewDays,
  isChloeOpenSlot,
  isChloeSampleBooked,
  parseChloeBookSearch,
} from "./chloe-preview-schedule.ts";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
const partnersPage = readFileSync(new URL("../routes/partners/index.tsx", import.meta.url), "utf8");
const menuPage = readFileSync(new URL("../routes/preview/chloe-nails-spa/index.tsx", import.meta.url), "utf8");
const bookPage = readFileSync(new URL("../routes/preview/chloe-nails-spa/book.tsx", import.meta.url), "utf8");
const bookingApi = readFileSync(new URL("../routes/api/booking.ts", import.meta.url), "utf8");

describe("Chloe Nails & Spa partner preview", () => {
  it("uses the salon wall-board name, contact details, and exact prices", () => {
    assert.equal(CHLOE_SALON.name, "Chloe Nails & Spa");
    assert.equal(CHLOE_SALON.address, "25 Faunce Corner Rd North, Dartmouth, MA 02747");
    assert.equal(CHLOE_SALON.phoneDisplay, "774-325-8692");
    assert.equal(CHLOE_SALON.priceNote, "Prices are subject to change without prior notice.");

    const prices = Object.fromEntries(allChloeServices().map((item) => [item.name, item.price]));
    assert.equal(prices["Basic Manicure"], "$25+");
    assert.equal(prices["Dipping Full Set"], "Ask salon");
    assert.equal(prices["Herbal Organic Spa Pedicure"], "Ask salon");
    assert.equal(prices["Under Arm"], "Ask salon");
    assert.equal(prices["Full Arm"], "Ask salon");
    assert.equal(prices["Artificial Nail Removal"], "$17");
    assert.equal(prices["Brazilian Wax"], "$65");
    assert.equal(prices["European Facial"], "$73+");
    assert.equal(CHLOE_MENU.find((category) => category.id === "nail-enhancement")?.note, "Dipping Ombre / French — Additional $15");
    assert.equal(allChloeServices().filter((item) => item.price === "Ask salon").length, 4);
  });

  it("keeps sample calendar slots free of client contact details", () => {
    const now = new Date("2026-12-28T15:00:00.000Z");
    const days = chloePreviewDays(now);
    assert.equal(days.length, 7);
    for (const day of days) {
      assert.ok(day.slots.length > 0);
      assert.ok(day.slots.some((slot) => slot.status === "booked"));
      assert.ok(day.slots.some((slot) => slot.status === "open" || slot.status === "passed"));
      for (const slot of day.slots) {
        assert.equal(chloePreviewContainsPrivateContact(`${slot.label} ${slot.status}`), false);
        assert.equal(["open", "booked", "passed"].includes(slot.status), true);
      }
    }
    assert.equal(isChloeSampleBooked(days[1].date, days[1].slots[0].time), days[1].slots[0].status === "booked");
    const open = days[1].slots.find((slot) => slot.status === "open");
    assert.ok(open);
    assert.equal(isChloeOpenSlot(days[1].date, open.time, now), true);
  });

  it("reads booking query params and stays unlisted with preview-only submit", () => {
    assert.deepEqual(parseChloeBookSearch({ service: "basic-manicure", date: "2026-12-29", time: "10:00" }), {
      service: "basic-manicure",
      date: "2026-12-29",
      time: "10:00",
    });
    assert.deepEqual(parseChloeBookSearch({}), {});
    assert.match(menuPage, /noindex, nofollow/);
    assert.match(bookPage, /noindex, nofollow/);
    assert.match(bookPage, /Preview Mode — once activated, this books directly into your Google Calendar and notifies your salon/);
    assert.match(bookPage, /submitPartnerBooking/);
    assert.doesNotMatch(bookPage, /\/api\/booking/);
    assert.doesNotMatch(homepage, /\/preview\/chloe-nails-spa/);
    assert.doesNotMatch(header, /\/preview\/chloe-nails-spa/);
    assert.doesNotMatch(partnersPage, /\/preview\/chloe-nails-spa/);
    assert.doesNotMatch(menuPage, /Anthony/);
    assert.doesNotMatch(bookPage, /Anthony/);
    assert.match(bookingApi, /booking/);
  });
});
