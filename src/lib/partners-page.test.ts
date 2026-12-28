import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  PARTNER_CHECKBOX_INFO,
  PARTNER_CHECKBOX_NO_GUARANTEE,
  PARTNER_CHECKBOX_TERMS,
  PARTNER_CHECKBOX_WORKMANSHIP,
  PARTNERSHIP_NO_GUARANTEE_FULL,
  PARTNERSHIP_NO_GUARANTEE_SUMMARY,
  PARTNERSHIP_NO_GUARANTEE_TITLE,
  PARTNERSHIP_TOOLS_SENTENCE,
  PARTNER_BENEFITS,
  PARTNER_SUCCESS_MESSAGE,
  PARTNERSHIP_FEE_LABEL,
  PARTNERSHIP_FEE_NOTE,
  PARTNERSHIP_FEE_PER_LOCATION,
  PARTNERSHIP_FOUNDING_RATE_LOCK,
  PARTNERSHIP_NO_CHARGE,
  PARTNERSHIP_MEDICAL_RESPONSIBILITY,
  PARTNERSHIP_TERMS_POINTS,
  BUSINESS_TYPES,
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
const heroEnd = homepage.indexOf('<section className="border-b border-line/80 bg-paper">');
const hero = homepage.slice(heroStart, heroEnd);

describe("partner sign-up page", () => {
  it("keeps the partner button out of the homepage hero actions", () => {
    assert.doesNotMatch(hero, /Become Partner/);
    assert.doesNotMatch(hero, /Become a Partner/);
    assert.doesNotMatch(hero, /\/partners/);
    assert.doesNotMatch(hero, /mySpa\.care/);
  });

  it("shows a Become Partner button on the homepage, header, and mobile menu", () => {
    assert.match(header, /to="\/partners"/);
    assert.match(header, /Become Partner/);
    assert.match(header, /hidden min-h-11[\s\S]*Become Partner/);
    assert.match(homepage, /to="\/partners"/);
    assert.match(homepage, /Become Partner/);
    assert.ok(homepage.indexOf("Become Partner") > homepage.indexOf("hero-copy-actions"));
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
      PARTNER_CHECKBOX_TERMS,
      "I accept the mySpa.care Partnership Terms & Policy, including the Founding Partner fee of $12/month or $120/year PER LOCATION for marketing and networking. Full payment of the chosen plan must be paid in full by Zelle before the partnership is activated. No partial payments.",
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
    assert.match(partnersPage, /PARTNER_CHECKBOX_NO_GUARANTEE/);
    assert.match(partnersPage, /PARTNER_SUCCESS_MESSAGE/);
    assert.match(partnersPage, /variant="summary"/);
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
    assert.match(
      partnership,
      /Connecting clients, partner salons, spas, med spas, and wellness centers, and licensed beauty professionals/,
    );
    const partnerFooter = footer.slice(footer.indexOf("export function PartnerFooter"));
    assert.doesNotMatch(partnerFooter, /SALON\.address/);
    assert.doesNotMatch(partnerFooter, /SALON\.hours/);
    assert.doesNotMatch(partnerFooter, /SALON\.phoneDisplay/);
    assert.doesNotMatch(partnerFooter, /CT Nails/);
    assert.match(homepage, /<SiteFooter/);
    assert.doesNotMatch(homepage, /<PartnerFooter/);
  });

  it("states the Founding Partner fee, no charge at signup, and the workmanship disclaimer", () => {
    assert.equal(
      PARTNERSHIP_FEE_LABEL,
      "Founding Partner rate: $12/month per location, or $120/year per location (two months free).",
    );
    assert.equal(
      PARTNERSHIP_NO_CHARGE,
      "Signing up on this form does not charge a card.",
    );
    assert.equal(
      PARTNERSHIP_FOUNDING_RATE_LOCK,
      "Founding Partners keep this rate as long as their membership stays active, even if prices go up later for new partners.",
    );
    assert.equal(
      PARTNERSHIP_FEE_NOTE,
      "Each salon location is billed separately. Example: 3 locations = $36/month or $360/year.",
    );
    assert.equal(
      PARTNERSHIP_FEE_PER_LOCATION,
      "The fee applies to each business location. Owners with more than one location pay the Founding Partner rate for each location.",
    );
    assert.equal(PARTNERSHIP_TERMS_POINTS.includes(PARTNERSHIP_FEE_LABEL), true);
    assert.equal(PARTNERSHIP_TERMS_POINTS.includes(PARTNERSHIP_FEE_PER_LOCATION), true);
    assert.equal(PARTNERSHIP_TERMS_POINTS.includes(PARTNERSHIP_FOUNDING_RATE_LOCK), true);
    assert.match(partnersPage, /Number of locations/);
    assert.match(partnersPage, /locationCount: "1"/);
    assert.match(partnersPage, /PartnershipFeeNote/);
    assert.match(terms, /PartnershipFeeNote/);
    assert.equal(PARTNERSHIP_TERMS_POINTS.includes(PARTNERSHIP_NO_CHARGE), true);
    assert.doesNotMatch(partnership, /TBA|to be announced/i);
    assert.doesNotMatch(partnersPage, /TBA|to be announced/i);
    assert.doesNotMatch(termsPage, /TBA|to be announced/i);
    assert.doesNotMatch(terms, /TBA|to be announced/i);
    assert.doesNotMatch(partnerRequest, /TBA|to be announced/i);
    assert.match(partnersPage, /PARTNERSHIP_FEE_LABEL/);
    assert.match(partnership, /does not charge a card/);
    assert.match(partnership, /paid in full by Zelle to tonyspa5050@gmail.com/);
    assert.match(partnership, /No partial payments/);
    assert.match(partnersPage, /PARTNERSHIP_ZELLE_PAYMENT/);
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

  it("states network access and that clients are not guaranteed", () => {
    assert.equal(PARTNERSHIP_NO_GUARANTEE_TITLE, "Network Access & No Guarantee of Clients");
    assert.equal(
      PARTNERSHIP_NO_GUARANTEE_FULL,
      "By joining, your business is given access to use the mySpa.care network. mySpa.care acts as a liaison to support and grow our partnership. We will do our best to promote your business name locally, in your city, and across your state. However, mySpa.care does not guarantee any number of clients, bookings, or income, and does not guarantee that clients will be sent to you every day. Results depend on your own performance at your location. Clients may choose not to return to a business for reasons such as poor sanitation, failure to sterilize tools, an unclean or unpleasant atmosphere or environment, poor quality of work, poor customer service, or poor communication. These are the partner's responsibility and are not the fault of mySpa.care.",
    );
    assert.match(PARTNERSHIP_NO_GUARANTEE_SUMMARY, /does not guarantee any number of clients/);
    assert.equal(
      PARTNER_CHECKBOX_NO_GUARANTEE,
      "I understand mySpa.care gives my business access to its network and will do its best to promote my business, but does not guarantee any number of clients or bookings. Results depend on my own service, sanitation, atmosphere, customer service, and communication.",
    );
    assert.match(terms, /PARTNERSHIP_NO_GUARANTEE_FULL/);
    assert.match(terms, /PARTNERSHIP_NO_GUARANTEE_SUMMARY/);
    assert.equal(
      PARTNERSHIP_TOOLS_SENTENCE,
      "mySpa.care also provides convenient tools, such as online booking, reservations, and calendar scheduling, to help partners communicate with their clients.",
    );
    assert.match(terms, /PARTNERSHIP_TOOLS_SENTENCE/);
    assert.match(partnerRequest, /PARTNER_CHECKBOX_NO_GUARANTEE/);
  });

  it("lists what partners get above the application form", () => {
    assert.deepEqual(PARTNER_BENEFITS, [
      "Access to the mySpa.care network and promotion of your business name locally, in your city, and across your state.",
      "Easy online booking and reservations for your clients.",
      "A calendar to keep your appointments organized.",
      "Smooth, clear communication with your clients about their bookings.",
      "Connection to licensed beauty professionals when you need to hire.",
    ]);
    assert.match(partnersPage, /What partners get/);
    assert.match(partnersPage, /PARTNER_BENEFITS/);
    assert.ok(partnersPage.indexOf("<PartnerBenefits") < partnersPage.indexOf("Partner application"));
  });

  it("welcomes salons, spas, med spas, and wellness centers", () => {
    assert.match(partnersPage, /salons, spas, med spas, and wellness centers/);
    assert.match(homepage, /Own a salon, spa, med spa, or wellness center\?/);
    assert.match(homepage, /salons, spas, med spas, and wellness centers/);
    assert.doesNotMatch(partnersPage, /nail and beauty salon owners/);
    assert.doesNotMatch(homepage, /Own a nail or beauty salon\?/);
    assert.deepEqual(BUSINESS_TYPES, [
      "Nail salon",
      "Beauty/hair salon",
      "Day spa",
      "Med spa / aesthetics",
      "Wellness center (IV infusion, etc.)",
      "Other",
    ]);
    assert.match(partnersPage, /Business type/);
    assert.match(partnersPage, /BUSINESS_TYPES/);
    assert.match(partnerRequest, /Business Type/);
    assert.equal(
      PARTNERSHIP_MEDICAL_RESPONSIBILITY,
      "Partners offering medical or injectable services (such as Botox or IV infusion) are solely responsible for holding all required licenses, medical supervision, and compliance with state law, and mySpa.care does not provide or verify medical services.",
    );
    assert.equal(PARTNERSHIP_TERMS_POINTS.includes(PARTNERSHIP_MEDICAL_RESPONSIBILITY), true);
    assert.match(PARTNERSHIP_NO_GUARANTEE_FULL, /does not guarantee any number of clients, bookings, or income/);
    assert.match(PARTNERSHIP_FEE_LABEL, /per location/);
  });

  it("does not publish submitted partner applications", () => {
    assert.doesNotMatch(partnersPage, /localStorage/);
    assert.doesNotMatch(partnerApi, /partner applications/);
    assert.match(partnerApi, /relayPartnerRequest/);
    assert.match(partnersPage, /not posted on this site/);
    assert.match(partnersPage, /setFields\(EMPTY_FIELDS\)/);
  });
});
