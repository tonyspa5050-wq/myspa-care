import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { SALON } from "@/data/salon";

const ZELLE_EMAIL = "tonyspa5050@gmail.com";

export const Route = createFileRoute("/pay")({
  component: PayPage,
  head: () => ({
    meta: [
      { title: `Pay with Zelle · ${SALON.name}` },
      {
        name: "description",
        content:
          "Pay a CT Nails & Spa appointment deposit or a mySpa.care partner fee with Zelle.",
      },
    ],
  }),
});

function PayPage() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(ZELLE_EMAIL);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <div className="min-h-dvh text-ink">
      <SiteHeader variant="page" />
      <main className="mx-auto max-w-xl px-4 pt-[calc(var(--site-header-h)+1.5rem)] pb-16 sm:px-6">
        <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Zelle</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          Pay with Zelle
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Send payment to this email. The recipient name may appear as the account holder&apos;s name.
        </p>

        <section className="mt-6 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
          <p className="text-sm font-medium tracking-[0.16em] text-wine uppercase">Zelle email</p>
          <p className="mt-3 break-all font-display text-3xl leading-tight font-medium sm:text-4xl">
            {ZELLE_EMAIL}
          </p>
          <button
            type="button"
            onClick={() => void copyEmail()}
            className="mt-5 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine"
          >
            {copyState === "copied" ? "Copied" : "Copy"}
          </button>
          {copyState === "failed" ? (
            <p className="mt-3 text-base leading-relaxed">Press and hold the email to copy it.</p>
          ) : null}
        </section>

        <section className="mt-6 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
          <h2 className="font-display text-3xl font-medium">How to pay</h2>
          <ol className="mt-4 list-decimal space-y-4 pl-6 text-xl leading-relaxed">
            <li>Open your bank app.</li>
            <li>Choose Zelle, then Send.</li>
            <li>Paste or enter {ZELLE_EMAIL}.</li>
            <li>
              Enter the amount. In the memo, put your name and appointment date, or your business
              name for partners.
            </li>
          </ol>
        </section>

        <section className="mt-6 rounded-[1.5rem] bg-paper p-5 text-lg leading-relaxed ring-1 ring-line sm:p-7">
          <h2 className="font-display text-3xl font-medium">Amounts</h2>
          <p className="mt-4">
            <span className="font-medium">Clients:</span> No deposit is required for nail services or
            services $100 and under. A $10 Zelle deposit is required only for high-priced services
            over $100, and it is taken off the bill on the day of service.
          </p>
          <p className="mt-3">
            <span className="font-medium">Partners:</span> Pay the chosen plan in full, $12/month or
            $120/year per location. No partial payments.
          </p>
        </section>

        <p className="mt-6 text-lg leading-relaxed">
          Questions? Call the salon at{" "}
          <a href={`tel:${SALON.phoneTel}`} className="font-medium text-wine underline-offset-4 hover:underline">
            {SALON.phoneDisplay}
          </a>
          .
        </p>
        <p className="mt-4 text-base">
          <Link to="/pay-print" className="text-wine underline-offset-4 hover:underline">
            Print the Zelle QR code
          </Link>
        </p>

        <SiteFooter extraTopClass="mt-10" />
      </main>
    </div>
  );
}
