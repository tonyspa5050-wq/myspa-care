import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  PARTNER_CHECKBOX_INFO,
  PARTNER_CHECKBOX_TERMS,
  PARTNER_CHECKBOX_WORKMANSHIP,
  PARTNER_SUCCESS_MESSAGE,
  PARTNERSHIP_TERMS_POINTS,
} from "../data/partnership.ts";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const partnersPage = readFileSync(new URL("../routes/partners/index.tsx", import.meta.url), "utf8");
const termsPage = readFileSync(new URL("../routes/partners/terms.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
const terms = readFileSync(new URL("../components/partnership-terms.tsx", import.meta.url), "utf8");
const partnerApi = readFileSync(new URL("../routes/api/partner.ts", import.meta.url), "utf8");
const partnership = readFileSync(new URL("../data/partnership.ts", import.meta.url), "utf8");
const partnerRequest = readFileSync(new URL("./partner-request.ts", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");

const heroStart = homepage.indexOf('<main id="top">');
const heroEnd = homepage.indexOf('<section className="border-b border-line/80 bg-bg">');
const hero = homepage.slice(heroStart, heroEnd);

describe("partner sign-up page", () => {
  it("keeps Become a Partner out of the homepage hero", () => {
    assert.doesNotMatch(hero, /Become a Partner/);
    assert.doesNotMatch(hero, /\/partners/);
    assert.doesNotMatch(hero, /mySpa\.care/);
  });

  it("links the partner page from the site menu and footer", () => {
    assert.match(header, /to="\/partners"/);
    assert.match(header, /Become a Partner/);
    assert.match(homepage, /<SiteFooter/);
    assert.match(partnersPage, /<SiteHeader variant="page"/);
    assert.match(partnersPage, /<PartnerFooter/);
    assert.doesNotMatch(partnersPage, /<SiteFooter/);
    assert.match(termsPage, /<PartnerFooter/);
    assert.doesNotMatch(termsPage, /<SiteFooter/);
  });

  it("uses mySpa.care on the partner page, terms, checkboxes, and success message", () => {
    assert.match(partnersPage, /PARTNER_BRAND/);
    assert.match(partnership, /mySpa\.care/);
    assert.equal(
      PARTNER_CHECKBOX_TERMS.startsWith("I accept the mySpa.care Partnership Terms & Policy"),
      true,
    );
    assert.equal(
      PARTNER_CHECKBOX_WORKMANSHIP.startsWith("I understand mySpa.care does not guarantee my workmanship"),
      true,
    );
    assert.equal(
      PARTNER_SUCCESS_MESSAGE,
      "Thank you! mySpa.care received your partner application and will contact you soon.",
    );
    assert.match(partnersPage, /PARTNER_CHECKBOX_INFO/);
    assert.match(partnersPage, /PARTNER_CHECKBOX_TERMS/);
    assert.match(partnersPage, /PARTNER_CHECKBOX_WORKMANSHIP/);
    assert.match(partnersPage, /PARTNER_SUCCESS_MESSAGE/);
    assert.equal(PARTNER_CHECKBOX_INFO.includes("I confirm the information I provided is correct"), true);
    assert.doesNotMatch(partnersPage, /CT Nails/);
    assert.doesNotMatch(termsPage, /CT Nails/);
    assert.doesNotMatch(terms, /CT Nails/);
    assert.doesNotMatch(partnership, /CT Nails/);
    assert.doesNotMatch(partnerRequest, /CT Nails/);
    assert.equal(
      PARTNERSHIP_TERMS_POINTS.every((point) => !/CT Nails/.test(point)),
      true,
    );
  });

  it("uses a mySpa.care footer on partner pages and keeps the salon footer elsewhere", () => {
    assert.match(footer, /export function SiteFooter/);
    assert.match(footer, /\{SALON\.name\}/);
    assert.match(footer, /Thank you for choosing \{SALON\.name\}/);
    assert.match(footer, /export function PartnerFooter/);
    assert.match(footer, /\{PARTNER_BRAND\}/);
    assert.match(footer, /PARTNER_FOOTER_BLURB/);
    assert.match(partnership, /Connecting clients, partner salons, and licensed beauty professionals/);
    const partnerFooter = footer.slice(footer.indexOf("export function PartnerFooter"));
    assert.doesNotMatch(partnerFooter, /SALON\.address/);
    assert.doesNotMatch(partnerFooter, /SALON\.hours/);
    assert.doesNotMatch(partnerFooter, /SALON\.phoneDisplay/);
    assert.doesNotMatch(partnerFooter, /CT Nails/);
    assert.match(homepage, /<SiteFooter/);
    assert.doesNotMatch(homepage, /<PartnerFooter/);
  });

  it("states the TBA fee, no charge at signup, and the workmanship disclaimer", () => {
    assert.match(partnership, /TBA/);
    assert.match(partnership, /Nothing is charged by signing up|does not charge you|Signing up on this form does not charge/);
    assert.equal(
      PARTNERSHIP_TERMS_POINTS.some((point) => /does not guarantee a partner's workmanship/.test(point)),
      true,
    );
    assert.equal(
      PARTNERSHIP_TERMS_POINTS.some((point) => /work ethics/.test(point)),
      true,
    );
    assert.match(terms, /PARTNERSHIP_TERMS_POINTS/);
    assert.match(partnersPage, /\/partners\/terms/);
  });

  it("does not publish submitted partner applications", () => {
    assert.doesNotMatch(partnersPage, /localStorage/);
    assert.doesNotMatch(partnerApi, /partner applications/);
    assert.match(partnerApi, /relayPartnerRequest/);
    assert.match(partnersPage, /not posted on this site/);
    assert.match(partnersPage, /setFields\(EMPTY_FIELDS\)/);
  });
});
