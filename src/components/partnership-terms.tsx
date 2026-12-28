import {
  PARTNER_BRAND,
  PARTNERSHIP_FEE_LABEL,
  PARTNERSHIP_FEE_NOTE,
  PARTNERSHIP_NO_GUARANTEE_FULL,
  PARTNERSHIP_NO_GUARANTEE_SUMMARY,
  PARTNERSHIP_NO_GUARANTEE_TITLE,
  PARTNERSHIP_TERMS_POINTS,
  PARTNERSHIP_TOOLS_SENTENCE,
  PARTNERSHIP_ZELLE_PAYMENT,
} from "@/data/partnership";

export function PartnershipFeeNote() {
  return (
    <p className="mt-3 rounded-xl bg-wine-soft px-4 py-3 text-sm leading-relaxed font-bold text-ink">
      {PARTNERSHIP_FEE_NOTE}
    </p>
  );
}

export function PartnershipTerms({
  headingId,
  variant = "full",
}: {
  headingId?: string;
  variant?: "summary" | "full";
}) {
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
        Please read these terms before you apply. {PARTNERSHIP_FEE_LABEL} Signing up on this form
        does not charge a card.
      </p>
      <PartnershipFeeNote />
      <p className="mt-3 text-sm leading-relaxed font-medium text-ink">{PARTNERSHIP_ZELLE_PAYMENT}</p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed">
        {PARTNERSHIP_TERMS_POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {variant === "summary" ? (
        <div className="mt-5 rounded-xl bg-bg p-4">
          <h3 className="font-display text-xl font-medium">{PARTNERSHIP_NO_GUARANTEE_TITLE}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{PARTNERSHIP_NO_GUARANTEE_SUMMARY}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{PARTNERSHIP_TOOLS_SENTENCE}</p>
        </div>
      ) : (
        <div className="mt-5">
          <h3 className="font-display text-2xl font-medium">{PARTNERSHIP_NO_GUARANTEE_TITLE}</h3>
          <p className="mt-2 text-sm leading-relaxed">{PARTNERSHIP_NO_GUARANTEE_FULL}</p>
          <p className="mt-2 text-sm leading-relaxed">{PARTNERSHIP_TOOLS_SENTENCE}</p>
        </div>
      )}
    </section>
  );
}
