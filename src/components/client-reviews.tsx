import { useState } from "react";
import { Star } from "lucide-react";
import {
  CLIENT_REVIEWS,
  FACEBOOK_RECOMMEND_SUMMARY,
  FACEBOOK_REVIEWS_URL,
  INITIAL_REVIEW_COUNT,
  REVIEWS_SUBHEADING,
  type ReviewSource,
} from "@/data/reviews";

function StarRow({ stars }: { stars: number }) {
  return (
    <p className="flex items-center gap-0.5 text-wine" aria-label={`${stars} stars`}>
      {Array.from({ length: stars }, (_, index) => (
        <Star key={index} className="size-5 fill-current" aria-hidden />
      ))}
    </p>
  );
}

function SourceBadge({ source }: { source: ReviewSource }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-bg px-2.5 py-1 text-sm font-medium text-ink">
      {source}
    </span>
  );
}

export function ClientReviews() {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? CLIENT_REVIEWS : CLIENT_REVIEWS.slice(0, INITIAL_REVIEW_COUNT);

  return (
    <section
      id="reviews"
      className="scroll-mt-[calc(var(--site-header-h)+0.5rem)] border-t border-line/80 bg-paper/60"
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Client reviews</p>
        <h2 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">
          What Our Clients Say
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-ink">{REVIEWS_SUBHEADING}</p>
        <p className="mt-2 text-lg leading-relaxed text-ink">{FACEBOOK_RECOMMEND_SUMMARY}</p>
        <a
          href={FACEBOOK_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-11 items-center text-base font-medium text-wine underline-offset-4 hover:underline"
        >
          Read all reviews on Facebook
        </a>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((review) => (
            <li
              key={`${review.source}-${review.name}-${review.date}`}
              className="rounded-[1.3rem] border border-line bg-paper p-5 shadow-[0_8px_24px_rgba(36,24,22,0.04)]"
            >
              <div className="flex items-center justify-between gap-3">
                <StarRow stars={review.stars} />
                <SourceBadge source={review.source} />
              </div>
              <blockquote className="mt-3 text-lg leading-relaxed text-ink">
                “{review.quote}”
              </blockquote>
              <p className="mt-4 text-base font-medium text-ink">{review.name}</p>
              <p className="mt-1 text-base text-muted">{review.date}</p>
            </li>
          ))}
        </ul>

        {CLIENT_REVIEWS.length > INITIAL_REVIEW_COUNT ? (
          <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => setExpanded((open) => !open)}
              className="inline-flex min-h-12 items-center rounded-full border border-line bg-paper px-5 text-base font-medium text-ink"
            >
              {expanded ? "Show fewer reviews" : "Show more reviews"}
            </button>
          </div>
        ) : null}

        <a
          href="#book"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-6 text-base font-medium text-on-wine"
        >
          Book your visit
        </a>
      </div>
    </section>
  );
}
