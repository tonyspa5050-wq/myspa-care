import { PARTNER_BRAND, PARTNERSHIP_FEE_LABEL, PARTNERSHIP_TERMS_POINTS } from "@/data/partnership";

export function PartnershipTerms({ headingId }: { headingId?: string }) {
  return (
    <section
      id="partnership-terms"
      className="rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7"
      aria-labelledby={headingId ?? "partnership-terms-heading"}
    >
      <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Partner program</p>
      <h2
        id={headingId ?? "partnership-terms-heading"}
        className="mt-2 font-display text-3xl font-medium"
      >
        {PARTNER_BRAND} Partnership Terms & Policy
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Please read these terms before you apply. The partnership fee is {PARTNERSHIP_FEE_LABEL}.
        Nothing is charged by signing up.
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed">
        {PARTNERSHIP_TERMS_POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </section>
  );
}
