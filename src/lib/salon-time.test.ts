import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  allSlots,
  defaultBookingDate,
  formatDisplayTime,
  isClosedHoliday,
  slotOverlapsBusy,
  todayIso,
  visibleSlots,
  zonedLocalToUtc,
} from "./salon-time.ts";

describe("salon slots", () => {
  it("offers 30-minute slots from 9:00 AM through 5:30 PM", () => {
    const slots = allSlots();
    assert.equal(slots[0]?.label, "9:00 AM");
    assert.equal(slots.at(-1)?.label, "5:30 PM");
    assert.equal(slots.length, 18);
    assert.equal(formatDisplayTime("13:30"), "1:30 PM");
  });

  it("hides past slots for today in America/New_York", () => {
    const now = zonedLocalToUtc(2026, 12, 26, 10, 15, 0);
    assert.equal(todayIso(now), "2026-12-26");
    const slots = visibleSlots("2026-12-26", now);
    assert.equal(slots[0]?.time, "10:30");
    assert.equal(slots.some((slot) => slot.time === "10:00"), false);
  });

  it("defaults to the next open day after hours or on Christmas", () => {
    const afterClose = zonedLocalToUtc(2026, 12, 26, 18, 5, 0);
    assert.equal(defaultBookingDate(afterClose), "2026-12-27");
    assert.equal(isClosedHoliday("2026-12-25"), true);
    assert.equal(isClosedHoliday("2026-11-26"), true);
  });

  it("marks a slot booked when a busy interval overlaps it", () => {
    const start = zonedLocalToUtc(2026, 12, 28, 10, 0, 0).toISOString();
    const end = zonedLocalToUtc(2026, 12, 28, 11, 0, 0).toISOString();
    assert.equal(slotOverlapsBusy("2026-12-28", "10:00", [{ start, end }]), true);
    assert.equal(slotOverlapsBusy("2026-12-28", "10:30", [{ start, end }]), true);
    assert.equal(slotOverlapsBusy("2026-12-28", "11:00", [{ start, end }]), false);
  });

  it("blocks a 60-minute start inside a booked hour and lets a 30-minute visit fit a 30-minute gap", () => {
    const start = zonedLocalToUtc(2026, 12, 28, 10, 0, 0).toISOString();
    const end = zonedLocalToUtc(2026, 12, 28, 11, 0, 0).toISOString();
    const busy = [{ start, end }];
    assert.equal(slotOverlapsBusy("2026-12-28", "09:30", busy, 60), true);
    assert.equal(slotOverlapsBusy("2026-12-28", "10:00", busy, 60), true);
    assert.equal(slotOverlapsBusy("2026-12-28", "10:30", busy, 60), true);
    assert.equal(slotOverlapsBusy("2026-12-28", "11:00", busy, 60), false);

    const gapBusy = [
      {
        start: zonedLocalToUtc(2026, 12, 28, 9, 0, 0).toISOString(),
        end: zonedLocalToUtc(2026, 12, 28, 9, 30, 0).toISOString(),
      },
      {
        start: zonedLocalToUtc(2026, 12, 28, 10, 0, 0).toISOString(),
        end: zonedLocalToUtc(2026, 12, 28, 10, 30, 0).toISOString(),
      },
    ];
    assert.equal(slotOverlapsBusy("2026-12-28", "09:30", gapBusy, 30), false);
    assert.equal(slotOverlapsBusy("2026-12-28", "09:30", gapBusy, 60), true);
  });
});
