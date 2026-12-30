import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { copyrightLine, copyrightYear } from "./copyright.ts";

const root = readFileSync(new URL("../routes/__root.tsx", import.meta.url), "utf8");
const line = readFileSync(new URL("../components/copyright-line.tsx", import.meta.url), "utf8");

describe("site copyright line", () => {
  it("uses the salon year so it stays 2026 until January 1 in Eastern time", () => {
    assert.equal(copyrightYear(new Date("2026-12-30T16:00:00.000Z")), 2026);
    assert.equal(copyrightYear(new Date("2027-01-01T04:30:00.000Z")), 2026);
    assert.equal(copyrightYear(new Date("2027-01-01T05:30:00.000Z")), 2027);
    assert.equal(
      copyrightLine(new Date("2026-12-30T16:00:00.000Z")),
      "© 2026 CT Nails & Spa · Created by business owner Anthony Hartline (A.H.) · All rights reserved.",
    );
    assert.equal(
      copyrightLine(new Date("2027-01-01T05:30:00.000Z")),
      "© 2027 CT Nails & Spa · Created by business owner Anthony Hartline (A.H.) · All rights reserved.",
    );
  });

  it("renders the shared line from the root layout on every page", () => {
    assert.match(root, /<CopyrightLine \/>/);
    assert.match(line, /copyrightLine\(\)/);
    assert.match(line, /text-center/);
    assert.match(line, /text-base/);
    assert.match(line, /text-ink/);
  });
});
