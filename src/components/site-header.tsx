import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Phone, X } from "lucide-react";
import { ShopRimanNote } from "@/components/riman-shop";
import { PARTNER_BRAND, PARTNER_FOOTER_BLURB } from "@/data/partnership";
import { CATEGORIES, PRODUCTS_CATEGORY, SALON } from "@/data/salon";

export type ShopView = "home" | string;

const CATEGORY_CHIPS = [
  ...CATEGORIES.map((category) => ({ id: category.id, label: category.title })),
  { id: PRODUCTS_CATEGORY.id, label: PRODUCTS_CATEGORY.title },
];

export function SiteHeader({
  variant,
  view = "home",
  selectedCount = 0,
  onOpenView,
}: {
  variant: "home" | "page";
  view?: ShopView;
  selectedCount?: number;
  onOpenView?: (id: ShopView) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(variant === "page");
  const overlay = variant === "home" && !scrolled;

  useEffect(() => {
    if (variant !== "home") return;
    function onScroll() {
      setScrolled(window.scrollY > 28);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  function openView(next: ShopView) {
    setMenuOpen(false);
    onOpenView?.(next);
  }

  return (
    <>
      <header
        className={`site-header fixed inset-x-0 top-0 z-30 border-b backdrop-blur-md transition-colors ${
          overlay
            ? "border-white/15 bg-[#140c09]/78 text-white"
            : "border-line/80 bg-bg/95 text-ink"
        }`}
      >
        <div className="flex w-full items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <Link
            to="/"
            className={`header-brand min-w-0 shrink font-display text-lg leading-none font-bold tracking-tight sm:text-xl md:text-[1.4rem] ${
              overlay ? "text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.7)]" : "text-ink"
            }`}
          >
            Relax-Renew-Revitalize
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <a
              href={`tel:${SALON.phoneTel}`}
              className={`hidden min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium sm:inline-flex ${
                overlay ? "border-white/25 bg-white/10 text-[#fffaf6]" : "border-line bg-paper"
              }`}
            >
              <Phone className={`size-4 ${overlay ? "text-[#f0c9a0]" : "text-wine"}`} aria-hidden />
              {SALON.phoneDisplay}
            </a>
            <Link
              to="/partners"
              className={`hidden min-h-11 items-center rounded-full border px-4 text-sm font-medium sm:inline-flex ${
                overlay ? "border-white/25 bg-white/10 text-[#fffaf6]" : "border-line bg-paper text-ink"
              }`}
            >
              Become Partner
            </Link>
            <a
              href={variant === "home" ? "#book" : "/#book"}
              className="hidden min-h-11 items-center rounded-full bg-wine px-4 text-sm font-medium text-on-wine sm:inline-flex"
            >
              Request a time{selectedCount ? ` · ${selectedCount}` : ""}
            </a>
            <button
              type="button"
              className={`inline-flex size-11 items-center justify-center rounded-full shadow-sm ${
                overlay ? "bg-[#fffaf6] text-ink" : "bg-ink text-paper"
              }`}
              aria-expanded={menuOpen}
              aria-controls="corner-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
        <HeaderCategoryNav
          view={view}
          overlay={overlay}
          onOpen={variant === "home" ? openView : undefined}
        />
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-40">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            id="corner-menu"
            className="absolute top-3 right-3 w-[min(20rem,calc(100vw-1.5rem))] rounded-[1.4rem] bg-paper p-4 shadow-2xl ring-1 ring-line"
            aria-label="Salon menu"
          >
            <p className="px-2 text-xs font-medium tracking-[0.18em] text-wine uppercase">Browse</p>
            <ul className="mt-2 grid gap-1">
              <li>
                {variant === "home" ? (
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                    onClick={() => openView("home")}
                  >
                    All Categories
                  </button>
                ) : (
                  <Link
                    to="/"
                    className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                    onClick={() => setMenuOpen(false)}
                  >
                    All Categories
                  </Link>
                )}
              </li>
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  {variant === "home" ? (
                    <button
                      type="button"
                      className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                      onClick={() => openView(category.id)}
                    >
                      {category.title}
                    </button>
                  ) : (
                    <Link
                      to="/"
                      search={{ view: category.id }}
                      className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                      onClick={() => setMenuOpen(false)}
                    >
                      {category.title}
                    </Link>
                  )}
                </li>
              ))}
              <li>
                {variant === "home" ? (
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                    onClick={() => openView(PRODUCTS_CATEGORY.id)}
                  >
                    Products
                  </button>
                ) : (
                  <Link
                    to="/"
                    search={{ view: PRODUCTS_CATEGORY.id }}
                    className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                    onClick={() => setMenuOpen(false)}
                  >
                    Products
                  </Link>
                )}
              </li>
            </ul>
            <div className="mt-3 grid gap-2 border-t border-line pt-3">
              <a
                href={variant === "home" ? "#book" : "/#book"}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-wine px-4 text-sm font-medium text-on-wine"
                onClick={() => setMenuOpen(false)}
              >
                Request a time
              </a>
              <a
                href={variant === "home" ? "#reviews" : "/#reviews"}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm"
                onClick={() => setMenuOpen(false)}
              >
                Reviews
              </a>
              <Link
                to="/results"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm"
                onClick={() => setMenuOpen(false)}
              >
                Your Skin Results
              </Link>
              <Link
                to="/calendar"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm"
                onClick={() => setMenuOpen(false)}
              >
                Our Calendar Now
              </Link>
              <Link
                to="/appointment"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm"
                onClick={() => setMenuOpen(false)}
              >
                My appointment
              </Link>
              <Link
                to="/partners"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-wine px-4 text-sm font-medium text-on-wine"
                onClick={() => setMenuOpen(false)}
              >
                Become Partner
              </Link>
              <a
                href={`tel:${SALON.phoneTel}`}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm"
              >
                Call {SALON.phoneDisplay}
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}

function HeaderCategoryNav({
  view,
  overlay,
  onOpen,
}: {
  view: ShopView;
  overlay: boolean;
  onOpen?: (id: string) => void;
}) {
  return (
    <nav
      className={`category-nav border-t ${overlay ? "border-white/10" : "border-line/70"}`}
      aria-label="Shop by category"
    >
      <div className="category-nav-track flex w-full items-center gap-1.5 overflow-x-auto px-4 py-2 sm:gap-2 sm:px-6 lg:px-8">
        {CATEGORY_CHIPS.map((chip) => {
          const active = view === chip.id;
          const className = `category-nav-link shrink-0 rounded-full px-3 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm ${
            active
              ? "bg-wine text-on-wine"
              : overlay
                ? "border border-white/25 bg-white/10 text-[#fffaf6] hover:bg-white/20"
                : "border border-line bg-paper text-ink hover:border-wine/40"
          }`;

          if (onOpen) {
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => onOpen(chip.id)}
                aria-pressed={active}
                className={className}
              >
                {chip.label}
              </button>
            );
          }

          return (
            <Link
              key={chip.id}
              to="/"
              search={{ view: chip.id }}
              aria-current={active ? "page" : undefined}
              className={className}
            >
              {chip.label}
            </Link>
          );
        })}
        <a
          href={onOpen ? "#reviews" : "/#reviews"}
          className={`category-nav-link shrink-0 rounded-full px-3 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm ${
            overlay
              ? "border border-white/25 bg-white/10 text-[#fffaf6] hover:bg-white/20"
              : "border border-line bg-paper text-ink hover:border-wine/40"
          }`}
        >
          Reviews
        </a>
        <Link
          to="/results"
          className={`category-nav-link shrink-0 rounded-full px-3 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm ${
            overlay
              ? "border border-white/25 bg-white/10 text-[#fffaf6] hover:bg-white/20"
              : "border border-line bg-paper text-ink hover:border-wine/40"
          }`}
        >
          Your Skin Results
        </Link>
      </div>
    </nav>
  );
}

export function SiteFooter({ extraTopClass = "" }: { extraTopClass?: string }) {
  return (
    <footer className={`text-sm text-muted ${extraTopClass}`}>
      <p className="font-display text-2xl text-ink">{SALON.name}</p>
      <p className="mt-2">{SALON.address}</p>
      <p className="mt-1">
        {SALON.hours}. {SALON.hoursNote}
      </p>
      <p className="mt-1">
        Call {SALON.phoneDisplay}. Thank you for choosing {SALON.name}.
      </p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        <Link to="/calendar" className="text-wine underline-offset-4 hover:underline">
          Our Calendar Now
        </Link>
        <Link to="/appointment" className="text-wine underline-offset-4 hover:underline">
          View your appointment
        </Link>
        <Link to="/partners" className="text-wine underline-offset-4 hover:underline">
          Become a Partner
        </Link>
      </p>
      <ShopRimanNote className="mt-5" />
    </footer>
  );
}

export function PartnerFooter({ extraTopClass = "" }: { extraTopClass?: string }) {
  return (
    <footer className={`text-sm text-muted ${extraTopClass}`}>
      <p className="font-display text-2xl text-ink">{PARTNER_BRAND}</p>
      <p className="mt-2">{PARTNER_FOOTER_BLURB}</p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        <Link to="/partners" className="text-wine underline-offset-4 hover:underline">
          Become a Partner
        </Link>
        <Link to="/partners/terms" className="text-wine underline-offset-4 hover:underline">
          Partnership Terms
        </Link>
      </p>
      <ShopRimanNote className="mt-5" />
    </footer>
  );
}
