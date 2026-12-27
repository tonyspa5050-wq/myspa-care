import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const headerSource = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
const heroStart = homepage.indexOf('<main id="top">');
const heroEnd = homepage.indexOf('<section className="border-b border-line/80 bg-paper">');
const headerStart = headerSource.indexOf("<header");
const headerEnd = headerSource.indexOf("</header>");
const header = headerSource.slice(headerStart, headerEnd);
const hero = homepage.slice(heroStart, heroEnd);
const actionsStart = hero.indexOf("hero-copy-actions");
const actions = hero.slice(actionsStart);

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

  it("centers opening hours under for Men and Women", () => {
    assert.match(
      hero,
      /for Men and Women[\s\S]*hero-headline-hours mt-1\.5 block text-center[\s\S]*\{SALON\.hours\} · Walk-ins Welcome/,
    );
    assert.match(hero, /hero-headline-hours[\s\S]*text-\[0\.95rem\]/);
    assert.ok(hero.indexOf("for Men and Women") < hero.indexOf("hero-headline-hours"));
    assert.doesNotMatch(hero, /Walk-ins welcome\./);
  });

  it("aligns header controls to the far right of a full-width bar", () => {
    assert.match(header, /flex w-full items-center justify-between/);
    assert.match(header, /ml-auto flex shrink-0 items-center gap-2/);
    assert.doesNotMatch(header, /max-w-6xl/);
    assert.match(header, /470-592-2011|SALON\.phoneDisplay/);
    assert.match(header, /Request a time/);
    assert.match(header, /Open menu/);
  });

  it("moves shop categories into a top navigation strip", () => {
    assert.match(headerSource, /function HeaderCategoryNav/);
    assert.match(header, /<HeaderCategoryNav/);
    assert.match(headerSource, /aria-label="Shop by category"/);
    assert.match(headerSource, /category-nav-track[\s\S]*overflow-x-auto/);
    assert.match(headerSource, /CATEGORIES\.map/);
    assert.match(headerSource, /PRODUCTS_CATEGORY\.title/);
    assert.match(homepage, /<SiteHeader/);
    assert.doesNotMatch(hero, /Shop by category/);
    assert.doesNotMatch(hero, /hero-copy-cats/);
  });

  it("keeps hours above one hero action row with Our Calendar Now", () => {
    assert.match(hero, /\{SALON\.hours\} · Walk-ins Welcome/);
    assert.ok(hero.indexOf("hero-headline-hours") < hero.indexOf("hero-copy-actions"));
    assert.ok(hero.indexOf("Walk-ins Welcome") < hero.indexOf("hero-copy-actions"));
    assert.match(actions, /Our Calendar Now/);
    assert.match(actions, /Shop services/);
    assert.match(actions, /Request a time/);
    assert.match(actions, /Facebook/);
    assert.match(hero, /hero-copy-actions mt-4 flex flex-wrap items-center gap-2 md:flex-nowrap/);
    assert.doesNotMatch(hero.slice(0, actionsStart), /Our Calendar Now/);
  });
});
