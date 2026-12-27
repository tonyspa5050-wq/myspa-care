import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const heroStart = homepage.indexOf('<main id="top">');
const heroEnd = homepage.indexOf('<section className="border-b border-line/80 bg-bg">');
const headerStart = homepage.indexOf("<header");
const headerEnd = homepage.indexOf("</header>");
const header = homepage.slice(headerStart, headerEnd);
const hero = homepage.slice(heroStart, heroEnd);

describe("homepage header and hero layout", () => {
  it("uses Relax-Renew-Revitalize as the top-left home link", () => {
    assert.match(header, /<Link[\s\S]*to="\/"[\s\S]*Relax-Renew-Revitalize[\s\S]*<\/Link>/);
    assert.doesNotMatch(header, /CT Nails/);
  });

  it("renders the header brand in bold high-contrast type", () => {
    assert.match(header, /header-brand[\s\S]*font-bold/);
    assert.match(header, /text-white/);
    assert.match(header, /text-lg/);
  });

  it("keeps Relax-Renew-Revitalize out of the hero copy", () => {
    assert.doesNotMatch(hero, /Relax-Renew-Revitalize/);
  });

  it("keeps Welcome to CT Nails & Spa on one desktop line", () => {
    assert.match(hero, /Welcome to CT Nails/);
    assert.match(hero, /& Spa/);
    assert.match(hero, /hero-headline-title block md:whitespace-nowrap/);
    assert.doesNotMatch(hero, /<span className="block text-\[#f0c9a0\] italic">& Spa<\/span>/);
  });

  it("centers for Men and Women under the welcome headline", () => {
    assert.match(
      hero,
      /hero-headline-sub mt-1 block text-center[\s\S]*for Men and Women/,
    );
    assert.match(hero, /hero-headline w-fit max-w-full/);
  });

  it("keeps Our Calendar Now, hours, actions, and Shop by Category", () => {
    assert.match(hero, /Our Calendar Now/);
    assert.match(hero, /Walk-ins/);
    assert.match(hero, /Shop services/);
    assert.match(hero, /Request a time/);
    assert.match(hero, /Facebook/);
    assert.match(hero, /Shop by category/);
  });
});
