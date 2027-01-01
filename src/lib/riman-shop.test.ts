import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { SALON } from "../data/salon.ts";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
const shop = readFileSync(new URL("../components/riman-shop.tsx", import.meta.url), "utf8");
const appointment = readFileSync(new URL("../routes/appointment.tsx", import.meta.url), "utf8");
const calendar = readFileSync(new URL("../routes/calendar.tsx", import.meta.url), "utf8");
const salon = readFileSync(new URL("../data/salon.ts", import.meta.url), "utf8");
const resultsPage = readFileSync(new URL("../routes/results.tsx", import.meta.url), "utf8");
const watermark = readFileSync(new URL("../components/riman-watermark.tsx", import.meta.url), "utf8");

describe("RIMAN referral links", () => {
  it("points shop links at the myspa referral URL", () => {
    assert.equal(SALON.rimanStore, "https://riman.com/myspa/en-us/skincare");
    assert.match(salon, /href: SALON\.rimanStore/);
    assert.doesNotMatch(salon, /bag-management/);
    assert.doesNotMatch(homepage, /myspa\.riman\.com/);
  });

  it("links user-visible RIMAN mentions and adds Shop RIMAN buttons", () => {
    assert.match(shop, /rel="noopener sponsored"/);
    assert.match(shop, /target="_blank"/);
    assert.match(shop, /Shop RIMAN/);
    assert.match(shop, /Shop the Korean skincare we use at CT Nails & Spa\./);
    assert.match(homepage, /authorized <RimanLink \/> skincare store/);
    assert.match(homepage, /category\.id === "skincare"/);
    assert.match(homepage, /<ShopRimanNote/);
    assert.match(homepage, /<CategoryGrid[\s\S]*<ShopRimanNote/);
    assert.match(homepage, /Authorized RIMAN store/);
    assert.match(footer, /<ShopRimanNote/);
    assert.match(footer, /export function SiteFooter[\s\S]*<ShopRimanNote/);
    assert.match(footer, /export function PartnerFooter[\s\S]*<ShopRimanNote/);
  });

  it("uses a soft product lineup watermark on Products and Results", () => {
    assert.match(homepage, /<RimanWatermark/);
    assert.match(resultsPage, /<RimanWatermark/);
    assert.match(watermark, /aria-hidden="true"/);
    assert.equal(readFileSync(new URL("../../public/riman-watermark/lineup.webp", import.meta.url)).byteLength < 20000, true);
  });

  it("leaves appointment and calendar pages unchanged", () => {
    assert.doesNotMatch(appointment, /RIMAN|riman\.com/);
    assert.doesNotMatch(calendar, /RIMAN|riman\.com/);
  });
});
