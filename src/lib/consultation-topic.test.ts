import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { findService } from "../data/salon.ts";
import { splitAppointmentSummary } from "./calendar-schedule.ts";
import {
  CONSULTATION_OTHER_REQUIRED,
  CONSULTATION_TOPIC_REQUIRED,
  applyConsultationTopic,
  consultationTopicError,
  defaultConsultationTopic,
  isGeneralFreeConsultation,
  isSpecificLaserConsultation,
  labeledConsultationName,
  needsConsultationTopic,
} from "./consultation-topic.ts";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");

const generalConsult = {
  id: "laser-consult",
  name: "Free consultation for all new clients",
  price: "Free",
};

const laserConsult = {
  id: "laser-consult-specific",
  name: "Free laser consultation",
  price: "Free",
};

describe("consultation topic picker", () => {
  it("treats the current free consultation as general and a laser consult as specific", () => {
    const current = findService("laser-consult");
    assert.equal(current?.name, "Free consultation for all new clients");
    assert.equal(isGeneralFreeConsultation(current!), true);
    assert.equal(isSpecificLaserConsultation(laserConsult), true);
    assert.equal(isGeneralFreeConsultation(laserConsult), false);
    assert.equal(
      isGeneralFreeConsultation({ id: "skincare-m6-analysis", name: "M6 Skin Analysis consultation" }),
      false,
    );
  });

  it("requires a topic for a general free consultation and skips a laser-only consult", () => {
    assert.equal(needsConsultationTopic([generalConsult]), true);
    assert.equal(needsConsultationTopic([laserConsult]), false);
    assert.equal(needsConsultationTopic([generalConsult, laserConsult]), true);
    assert.equal(defaultConsultationTopic([generalConsult]), "");
    assert.equal(defaultConsultationTopic([laserConsult]), "");
    assert.equal(defaultConsultationTopic([generalConsult, laserConsult]), "Laser Hair Reduction");
    assert.equal(consultationTopicError([generalConsult], ""), CONSULTATION_TOPIC_REQUIRED);
    assert.equal(consultationTopicError([generalConsult], "Other", "  "), CONSULTATION_OTHER_REQUIRED);
    assert.equal(consultationTopicError([generalConsult], "Skin Care & Facials"), undefined);
    assert.equal(consultationTopicError([laserConsult], ""), undefined);
  });

  it("writes the chosen topic into the selected service name", () => {
    assert.equal(
      labeledConsultationName(generalConsult.name, "Skin Care & Facials"),
      "Free consultation — Skin Care & Facials",
    );
    const labeled = applyConsultationTopic([generalConsult], "Other", "Bridal makeup");
    assert.equal(labeled[0]?.name, "Free consultation — Bridal makeup");
    const split = splitAppointmentSummary(`Maya Chen — ${labeled[0]?.name}`);
    assert.equal(split.clientName, "Maya Chen");
    assert.equal(split.service, "Free consultation — Bridal makeup");
  });

  it("shows the required picker on the booking form", () => {
    assert.match(homepage, /What is your consultation for\?/);
    assert.match(homepage, /CONSULTATION_TOPICS/);
    assert.match(homepage, /consultation-topic-error/);
    assert.match(homepage, /needsConsultationTopic/);
  });
});
