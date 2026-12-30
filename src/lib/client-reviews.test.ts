import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  CLIENT_REVIEWS,
  FACEBOOK_RECOMMEND_SUMMARY,
  FACEBOOK_REVIEWS_URL,
  INITIAL_REVIEW_COUNT,
  REVIEWS_SUBHEADING,
} from "../data/reviews.ts";

const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
const reviewsUi = readFileSync(new URL("../components/client-reviews.tsx", import.meta.url), "utf8");

describe("homepage client reviews", () => {
  it("keeps Facebook, Google, and Yelp quotes exactly as written", () => {
    assert.equal(CLIENT_REVIEWS.length, 44);
    assert.equal(INITIAL_REVIEW_COUNT, 9);
    assert.equal(REVIEWS_SUBHEADING, "Real reviews from our clients on Facebook, Google & Yelp");
    assert.equal(FACEBOOK_RECOMMEND_SUMMARY, "96% recommend on Facebook (48 reviews)");
    assert.equal(
      FACEBOOK_REVIEWS_URL,
      "https://www.facebook.com/profile.php?id=61564225803369&sk=reviews",
    );
    assert.equal(CLIENT_REVIEWS.filter((review) => review.source === "Facebook").length, 29);
    assert.equal(CLIENT_REVIEWS.filter((review) => review.source === "Google").length, 12);
    assert.equal(CLIENT_REVIEWS.filter((review) => review.source === "Yelp").length, 3);
    assert.ok(CLIENT_REVIEWS.every((review) => review.source === "Facebook" || review.source === "Google" || review.source === "Yelp"));
    assert.equal(
      CLIENT_REVIEWS.find((review) => review.name === "Trinidy M.")?.quote,
      "absolutely love getting my nails done here! he does an amazing job and keeps you entertained as well! if your lucky his cute receptionist (Macaroni the cat) will greet you at the door!",
    );
    assert.equal(
      CLIENT_REVIEWS.find((review) => review.name === "W. R.")?.quote,
      "Tony did a great job on my mom's and my pedicures. We walked out so relaxed. Thank you, Tony!",
    );
    assert.equal(
      CLIENT_REVIEWS.find((review) => review.name === "Donna L.")?.stars,
      4,
    );
    assert.equal(
      CLIENT_REVIEWS.find((review) => review.name === "Cassidy W.")?.quote,
      "This is my go to nail salon! They have great service and prices! Very clean and friendly! I love my nails",
    );
    const firstNine = CLIENT_REVIEWS.slice(0, INITIAL_REVIEW_COUNT);
    assert.ok(firstNine.filter((review) => review.source === "Google").length >= 3);
    assert.ok(firstNine.some((review) => review.source === "Facebook"));
    assert.ok(firstNine.some((review) => review.source === "Yelp"));
  });

  it("places the reviews section after booking and before the copyright footer", () => {
    assert.match(homepage, /<ClientReviews \/>/);
    assert.ok(homepage.indexOf("<BookingPanel") < homepage.indexOf("<ClientReviews"));
    assert.ok(homepage.indexOf("<ClientReviews") < homepage.indexOf("<SiteFooter"));
    assert.match(reviewsUi, /id="reviews"/);
    assert.match(reviewsUi, /What Our Clients Say/);
    assert.match(reviewsUi, /REVIEWS_SUBHEADING/);
    assert.match(reviewsUi, /Read all reviews on Facebook/);
    assert.match(reviewsUi, /Show more reviews/);
    assert.match(reviewsUi, /Book your visit/);
    assert.match(reviewsUi, /SourceBadge/);
    assert.doesNotMatch(reviewsUi, /Google rating|Yelp rating|star average/i);
    assert.match(reviewsUi, /href="#book"/);
    assert.match(reviewsUi, /target="_blank"/);
  });

  it("adds a Reviews link in the header that points to #reviews", () => {
    assert.match(header, /href=\{onOpen \? "#reviews" : "\/#reviews"\}/);
    assert.match(header, />\s*Reviews\s*</);
    assert.match(header, /variant === "home" \? "#reviews" : "\/#reviews"/);
  });
});
