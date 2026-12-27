import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const root = readFileSync(new URL("../routes/__root.tsx", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as {
  dependencies?: Record<string, string>;
};

describe("Vercel Web Analytics", () => {
  it("renders Analytics once from the React entry in the root layout", () => {
    assert.equal(typeof pkg.dependencies?.["@vercel/analytics"], "string");
    assert.match(root, /import \{ Analytics \} from "@vercel\/analytics\/react"/);
    assert.equal(root.split("<Analytics").length - 1, 1);
    assert.doesNotMatch(root, /analytics.*counter|page views/i);
  });
});
