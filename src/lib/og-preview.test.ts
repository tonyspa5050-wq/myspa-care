import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { injectGrokPwaHead, snapshotOgIdentity } from "../../scripts/grok-pwa-shared.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const OG_PATH = join(ROOT, "public/og.jpg");
const OG_HREF = "/og.jpg?v=20261227";
const OG_URL = `https://www.myspa.care${OG_HREF}`;
const DESCRIPTION =
  "CT Nails & Spa in Barnesville, GA. Shop nails, skincare, lashes, brows, waxing, and request a visit. Open 9:00 AM – 6:00 PM.";

function jpegDimensions(buf: Buffer) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) {
    throw new Error("public/og.jpg is not a JPEG");
  }
  let offset = 2;
  while (offset < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buf[offset + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: buf.readUInt16BE(offset + 5),
        width: buf.readUInt16BE(offset + 7),
      };
    }
    const length = buf.readUInt16BE(offset + 2);
    offset += 2 + length;
  }
  throw new Error("public/og.jpg is missing JPEG size markers");
}

describe("link preview card", () => {
  it("ships a 1200×630 public/og.jpg under 300 KB", () => {
    const bytes = readFileSync(OG_PATH);
    const { width, height } = jpegDimensions(bytes);
    assert.equal(width, 1200);
    assert.equal(height, 630);
    assert.ok(statSync(OG_PATH).size < 300_000);
    assert.ok(statSync(OG_PATH).size > 20_000);
  });

  it("points og:image and twitter:image at the cache-busted card", () => {
    const html = injectGrokPwaHead(
      `<html><head><title>CT Nails & Spa</title><meta name="description" content="${DESCRIPTION}"></head></html>`,
      { host: "www.myspa.care", cwd: ROOT },
    );
    assert.match(html, new RegExp(`property="og:image" content="${OG_URL.replace("?", "\\?")}"`));
    assert.match(html, /property="og:image:width" content="1200"/);
    assert.match(html, /property="og:image:height" content="630"/);
    assert.match(html, new RegExp(`name="twitter:image" content="${OG_URL.replace("?", "\\?")}"`));
    assert.match(html, /property="og:description" content="CT Nails &amp; Spa in Barnesville, GA\./);
    assert.equal(html.split('property="og:image"').length - 1, 1);
    assert.equal(html.split('name="twitter:image"').length - 1, 1);
  });

  it("bakes the cache-busted card path into the OG identity snapshot", () => {
    const { site } = snapshotOgIdentity(ROOT);
    assert.equal(site.card, "custom");
    assert.equal(site.image, OG_HREF);
    assert.equal(site.description, DESCRIPTION);
  });
});
