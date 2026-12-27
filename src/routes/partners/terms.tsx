import { createFileRoute, Link } from "@tanstack/react-router";
import { PartnershipTerms } from "@/components/partnership-terms";
import { PartnerFooter, SiteHeader } from "@/components/site-header";
import { PARTNER_BRAND } from "@/data/partnership";

export const Route = createFileRoute("/partners/terms")({
  component: PartnerTermsPage,
  head: () => ({
    meta: [
      { title: `Partnership Terms & Policy · ${PARTNER_BRAND}` },
      {
        name: "description",
        content:
          "Plain-language mySpa.care Partnership Terms & Policy, including the Founding Partner rate of $12/month or $120/year per location and workmanship responsibility.",
      },
    ],
  }),
});

function PartnerTermsPage() {
  return (
    <div className="min-h-dvh text-ink">
      <SiteHeader variant="page" />
      <main className="mx-auto max-w-3xl px-4 pt-[calc(var(--site-header-h)+1.5rem)] pb-16 sm:px-6">
        <p className="text-sm">
          <Link to="/partners" className="text-wine underline-offset-4 hover:underline">
            Back to partner sign-up
          </Link>
        </p>
        <div className="mt-5">
          <PartnershipTerms headingId="partner-terms-page-heading" />
        </div>
        <PartnerFooter extraTopClass="mt-10" />
      </main>
    </div>
  );
}
