import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  CLIENT_REVIEWS,
  FACEBOOK_RECOMMEND_SUMMARY,
  FACEBOOK_REVIEWS_URL,
  INITIAL_REVIEW_COUNT,
} from "../data/reviews.ts";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
const reviewsUi = readFileSync(new URL("../components/client-reviews.tsx", import.meta.url), "utf8");

describe("homepage client reviews", () => {
  it("keeps the Facebook quotes exactly as written", () => {
    assert.equal(CLIENT_REVIEWS.length, 29);
    assert.equal(INITIAL_REVIEW_COUNT, 9);
    assert.equal(FACEBOOK_RECOMMEND_SUMMARY, "96% recommend on Facebook (48 reviews)");
    assert.equal(
      FACEBOOK_REVIEWS_URL,
      "https://www.facebook.com/profile.php?id=61564225803369&sk=reviews",
    );
    assert.equal(CLIENT_REVIEWS[0]?.name, "Trinidy M.");
    assert.equal(
      CLIENT_REVIEWS[0]?.quote,
      "absolutely love getting my nails done here! he does an amazing job and keeps you entertained as well! if your lucky his cute receptionist (Macaroni the cat) will greet you at the door!",
    );
    assert.equal(
      CLIENT_REVIEWS[2]?.quote,
      "He did my skincare become awesome jobs, he is very experienced. He's a good coach in a prestige healthy way. I feel my skin become younger and smoothers since I see him. I would recommend Anthony anytime.",
    );
    assert.equal(CLIENT_REVIEWS[10]?.quote, "He devote himself and take pride in what he does he walks you through the health Tips for nails and skin cares. He is very friendly!");
    assert.equal(CLIENT_REVIEWS[28]?.name, "Angie B.");
    assert.equal(CLIENT_REVIEWS[28]?.date, "Jul 2025");
  });

  it("places the reviews section after booking and before the copyright footer", () => {
    assert.match(homepage, /<ClientReviews \/>/);
    assert.ok(homepage.indexOf("<BookingPanel") < homepage.indexOf("<ClientReviews"));
    assert.ok(homepage.indexOf("<ClientReviews") < homepage.indexOf("<SiteFooter"));
    assert.match(reviewsUi, /id="reviews"/);
    assert.match(reviewsUi, /What Our Clients Say/);
    assert.match(reviewsUi, /Read all reviews on Facebook/);
    assert.match(reviewsUi, /Show more reviews/);
    assert.match(reviewsUi, /Book your visit/);
    assert.match(reviewsUi, /href="#book"/);
    assert.match(reviewsUi, /target="_blank"/);
  });

  it("adds a Reviews link in the header that points to #reviews", () => {
    assert.match(header, /href=\{onOpen \? "#reviews" : "\/#reviews"\}/);
    assert.match(header, />\s*Reviews\s*</);
    assert.match(header, /variant === "home" \? "#reviews" : "\/#reviews"/);
  });
});
