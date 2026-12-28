import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { describe, it } from "node:test";

const payPage = readFileSync(new URL("../routes/pay.tsx", import.meta.url), "utf8");
const printPage = readFileSync(new URL("../routes/pay-print.tsx", import.meta.url), "utf8");
const qr = readFileSync(new URL("../components/zelle-pay-qr.tsx", import.meta.url), "utf8");
const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const partners = readFileSync(new URL("../routes/partners/index.tsx", import.meta.url), "utf8");

describe("Zelle pay page", () => {
  it("shows the Zelle email, copy button, steps, and salon phone only", () => {
    assert.match(payPage, /Pay with Zelle/);
    assert.match(payPage, /tonyspa5050@gmail.com/);
    assert.match(payPage, /Copy/);
    assert.match(payPage, /Open your bank app/);
    assert.match(payPage, /No deposit is required for nail services/);
    assert.match(payPage, /high-priced services/);
    assert.match(payPage, /No partial payments/);
    assert.match(payPage, /account holder/);
    assert.match(payPage, /SALON\.phoneDisplay/);
    assert.doesNotMatch(payPage, /470-555|phone number except/);
  });

  it("places the pay QR on booking, confirmation, and partners", () => {
    assert.equal(existsSync(new URL("../../public/zelle-pay-qr.png", import.meta.url)), true);
    assert.match(qr, /Scan with your phone camera to pay/);
    assert.match(qr, /\/zelle-pay-qr\.png/);
    assert.equal(homepage.split("<ZellePayQr").length - 1, 2);
    assert.equal(partners.split("<ZellePayQr").length - 1, 2);
    assert.match(printPage, /zelle-pay-qr\.png/);
  });
});
