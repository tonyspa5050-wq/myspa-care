import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MapPin, Phone } from "lucide-react";
import { CHLOE_SALON } from "@/data/chloe-nails-spa";
import "./chloe-preview.css";

export function ChloePreviewShell({
  children,
  showBookButton = true,
}: {
  children: ReactNode;
  showBookButton?: boolean;
}) {
  return (
    <div className="chloe-preview">
      <div className="chloe-preview-banner px-4 py-3 text-center text-sm leading-relaxed sm:px-6">
        <p className="font-medium tracking-[0.14em] uppercase">
          Partner Preview Mockup · Powered by mySpa.care
        </p>
        <p className="mx-auto mt-1 max-w-3xl text-[0.92rem] text-[#f3e4cf]">
          Calendar slots shown here are sample availability until {CHLOE_SALON.name}&apos;s Google
          Calendar is connected upon activation.
        </p>
      </div>

      <header className="border-b border-[var(--chloe-line)] bg-[var(--chloe-paper)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-[0.18em] text-[var(--chloe-gold)] uppercase">
              {CHLOE_SALON.locationLabel}
            </p>
            <h1 className="mt-1 font-display text-[2rem] leading-none font-medium tracking-tight sm:text-4xl">
              {CHLOE_SALON.name}
            </h1>
            <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-[var(--chloe-muted)]">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--chloe-rose)]" aria-hidden />
              <a href={CHLOE_SALON.maps} className="underline-offset-4 hover:underline">
                {CHLOE_SALON.address}
              </a>
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-sm">
              <Phone className="size-4 text-[var(--chloe-rose)]" aria-hidden />
              <a href={`tel:${CHLOE_SALON.phoneTel}`} className="font-medium underline-offset-4 hover:underline">
                {CHLOE_SALON.phoneDisplay}
              </a>
            </p>
            <p className="mt-2 text-sm text-[var(--chloe-rose-deep)]">{CHLOE_SALON.hiring}</p>
          </div>
          {showBookButton ? (
            <Link
              to="/preview/chloe-nails-spa/book"
              search={{}}
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-[var(--chloe-rose)] px-6 text-sm font-medium text-[var(--chloe-on-rose)]"
            >
              Book Online
            </Link>
          ) : (
            <Link
              to="/preview/chloe-nails-spa"
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full border border-[var(--chloe-line)] bg-[var(--chloe-paper)] px-5 text-sm font-medium"
            >
              View Menu & Open Slots
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="border-t border-[var(--chloe-line)] px-4 py-8 text-center text-sm text-[var(--chloe-muted)] sm:px-6">
        Powered by mySpa.care — Founding Partner Preview (1 of 3 locations)
      </footer>
    </div>
  );
}
