import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SERVICE_DURATION_MINUTES,
  allServices,
  bookingDurationMinutes,
  durationForService,
} from "../data/salon.ts";

describe("service durations", () => {
  it("gives every menu service a duration", () => {
    for (const service of allServices()) {
      assert.equal(typeof SERVICE_DURATION_MINUTES[service.id], "number", service.id);
      assert.ok(durationForService(service.id) > 0, service.id);
    }
  });

  it("uses the owner durations for pedicures, full sets, and facials", () => {
    assert.equal(durationForService("pedicures-phoenix-jelly"), 60);
    assert.equal(durationForService("pedicures-basic"), 30);
    assert.equal(durationForService("pedicures-deluxe"), 45);
    assert.equal(durationForService("enhancements-gelx-full"), 60);
    assert.equal(durationForService("signature-glow"), 60);
    assert.equal(durationForService("signature-derma-express"), 30);
    assert.equal(durationForService("signature-age-rewind"), 60);
    assert.equal(durationForService("signature-derma-deluxe"), 60);
    assert.equal(durationForService("advanced-hydra-fusion"), 60);
    assert.equal(durationForService("advanced-oxygen"), 60);
    assert.equal(durationForService("advanced-collagen"), 60);
    assert.equal(durationForService("advanced-salmon"), 75);
    assert.equal(durationForService("advanced-plasma"), 60);
    assert.equal(durationForService("skincare-m6-analysis"), 55);
    assert.equal(durationForService("laser-consult"), 30);
    assert.equal(durationForService("laser-lip-chin"), 15);
    assert.equal(durationForService("laser-full-body"), 90);
    assert.equal(bookingDurationMinutes([{ id: "pedicures-basic" }, { id: "manicures-regular" }]), 60);
  });
});
