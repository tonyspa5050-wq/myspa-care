import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { AppointmentActions } from "@/components/appointment-actions";
import { DateTimePicker } from "@/components/date-time-picker";
import { HeroMedia } from "@/components/hero-media";
import {
  CATEGORIES,
  POLICY_POINTS,
  PRODUCTS,
  PRODUCTS_CATEGORY,
  SALON,
  categoryById,
  findService,
  type Category,
  type SelectedService,
  type ServiceItem,
} from "@/data/salon";
import {
  createAppointmentRef,
  saveAppointment,
  type SavedAppointment,
} from "@/lib/appointments";
import {
  BOOKING_STILL_SENDING_MS,
  BookingNetworkError,
  buildRequestSummary,
  hasBookingErrors,
  submitBookingRequest,
  validateBooking,
  type BookingErrors,
} from "@/lib/booking-request";
import { defaultBookingDate } from "@/lib/salon-time";

export const Route = createFileRoute("/")({ component: Home });

type ShopView = "home" | string;

function Home() {
  const [view, setView] = useState<ShopView>("home");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SelectedService[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [appointmentRef, setAppointmentRef] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const needle = query.trim().toLowerCase();
  const activeCategory = view !== "home" && view !== PRODUCTS_CATEGORY.id ? categoryById(view) : undefined;
  const showingProducts = view === PRODUCTS_CATEGORY.id;
  const searching = needle.length > 0;

  const searchHits = useMemo(() => {
    if (!needle) return [];
    return CATEGORIES.flatMap((category) =>
      category.groups.flatMap((group) =>
        group.items
          .filter((item) =>
            `${item.name} ${item.detail ?? ""} ${group.title} ${category.title}`
              .toLowerCase()
              .includes(needle),
          )
          .map((item) => ({ category, groupTitle: group.title, item })),
      ),
    );
  }, [needle]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    setAppointmentRef(createAppointmentRef());
    setDate((current) => current || defaultBookingDate());
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 28);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToShop() {
    window.requestAnimationFrame(() => {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function openView(next: ShopView) {
    setView(next);
    setQuery("");
    setMenuOpen(false);
    scrollToShop();
  }

  function toggle(item: ServiceItem) {
    setSelected((current) =>
      current.some((entry) => entry.id === item.id)
        ? current.filter((entry) => entry.id !== item.id)
        : [...current, { id: item.id, name: item.name, price: item.price, deposit: item.deposit }],
    );
    setCopied(false);
  }

  const appointment = useMemo<SavedAppointment | undefined>(() => {
    if (!appointmentRef || !date || !time || !name.trim()) return undefined;
    return {
      ref: appointmentRef,
      name: name.trim(),
      date,
      time,
      services: selected.map((item) => item.name),
      note: note.trim(),
      createdAt: "",
    };
  }, [appointmentRef, date, time, name, note, selected]);

  const request = buildRequestSummary({
    name,
    phone,
    email,
    date,
    time,
    note,
    agreed,
    selected,
    appointment,
  });

  async function copyRequest() {
    if (!agreed) return;
    try {
      await navigator.clipboard.writeText(request);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-dvh text-ink">
      <header
        className={`site-header fixed inset-x-0 top-0 z-30 border-b backdrop-blur-md transition-colors ${
          scrolled
            ? "border-line/80 bg-bg/95 text-ink"
            : "border-white/15 bg-[#140c09]/78 text-white"
        }`}
      >
        <div className="flex w-full items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <Link
            to="/"
            className={`header-brand min-w-0 shrink font-display text-lg leading-none font-bold tracking-tight sm:text-xl md:text-[1.4rem] ${
              scrolled
                ? "text-ink"
                : "text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.7)]"
            }`}
          >
            Relax-Renew-Revitalize
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <a
              href={`tel:${SALON.phoneTel}`}
              className={`hidden min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium sm:inline-flex ${
                scrolled
                  ? "border-line bg-paper"
                  : "border-white/25 bg-white/10 text-[#fffaf6]"
              }`}
            >
              <Phone className={`size-4 ${scrolled ? "text-wine" : "text-[#f0c9a0]"}`} aria-hidden />
              {SALON.phoneDisplay}
            </a>
            <a
              href="#book"
              className="hidden min-h-11 items-center rounded-full bg-wine px-4 text-sm font-medium text-on-wine sm:inline-flex"
            >
              Request a time{selected.length ? ` · ${selected.length}` : ""}
            </a>
            <button
              type="button"
              className={`inline-flex size-11 items-center justify-center rounded-full shadow-sm ${
                scrolled ? "bg-ink text-paper" : "bg-[#fffaf6] text-ink"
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
        <HeaderCategoryNav view={view} scrolled={scrolled} onOpen={openView} />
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
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                  onClick={() => openView("home")}
                >
                  All Categories
                </button>
              </li>
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                    onClick={() => openView(category.id)}
                  >
                    {category.title}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-bg"
                  onClick={() => openView(PRODUCTS_CATEGORY.id)}
                >
                  Products
                </button>
              </li>
            </ul>
            <div className="mt-3 grid gap-2 border-t border-line pt-3">
              <a
                href="#book"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-wine px-4 text-sm font-medium text-on-wine"
                onClick={() => setMenuOpen(false)}
              >
                Request a time
              </a>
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

      <main id="top">
        <section className="bg-[#1a110e] pt-[var(--site-header-h)]">
          <div className="hero-frame relative">
            <div className="hero-video-stage relative w-full md:absolute md:inset-0">
              <HeroMedia />
              <div className="hero-scrim pointer-events-none absolute inset-0 hidden md:block" />
            </div>

            <div className="hero-copy relative z-10 bg-[#1a110e] px-4 pt-6 pb-28 md:absolute md:inset-y-0 md:left-0 md:flex md:w-[min(40rem,54%)] md:flex-col md:justify-start md:bg-transparent md:px-8 md:pt-10 md:pb-8 lg:px-10">
              <h1 className="hero-headline w-fit max-w-full font-display text-[1.85rem] leading-[1.08] font-medium tracking-tight text-[#fffaf6] md:text-[2.05rem] lg:text-[2.85rem]">
                <span className="hero-headline-title block md:whitespace-nowrap">
                  Welcome to CT Nails{" "}
                  <span className="text-[#f0c9a0] italic">& Spa</span>
                </span>
                <span className="hero-headline-sub mt-1 block text-center text-[1.15rem] leading-snug font-medium tracking-tight text-[#fffaf6] md:text-[1.35rem] lg:text-[1.55rem]">
                  for Men and Women
                </span>
                <span className="hero-headline-hours mt-1.5 block text-center text-[0.95rem] leading-snug font-medium tracking-[0.04em] text-[#f6ebe3] md:text-[1.05rem] lg:text-[1.15rem]">
                  {SALON.hours} · Walk-ins Welcome
                </span>
              </h1>

              <div className="hero-copy-actions mt-4 flex flex-wrap items-center gap-2 md:flex-nowrap">
                <Link
                  to="/calendar"
                  className="hero-copy-calendar inline-flex min-h-12 items-center rounded-full bg-[#fffaf6] px-4 text-sm font-medium text-ink shadow-sm sm:px-5"
                >
                  Our Calendar Now
                </Link>
                <a
                  href="#shop"
                  className="inline-flex min-h-12 items-center rounded-full bg-wine px-4 text-sm font-medium text-on-wine sm:px-5"
                  onClick={() => openView("home")}
                >
                  Shop services
                </a>
                <a
                  href="#book"
                  className="inline-flex min-h-12 items-center rounded-full border border-white/30 bg-white/10 px-4 text-sm font-medium text-[#fffaf6] backdrop-blur-sm sm:px-5"
                >
                  Request a time
                </a>
                <a
                  href={SALON.facebook}
                  className="inline-flex min-h-12 items-center rounded-full border border-white/30 bg-white/10 px-4 text-sm text-[#fffaf6] backdrop-blur-sm sm:px-5"
                >
                  Facebook
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-line/80 bg-bg">
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
            <p className="text-sm leading-relaxed text-muted">{SALON.hoursNote}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{SALON.priceNote}</p>
          </div>
        </section>

        <section id="shop" className="scroll-mt-[calc(var(--site-header-h)+0.5rem)] border-t border-line/80 bg-paper/50">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
            {view === "home" && !searching ? (
              <div className="hidden lg:block">
                <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">The menu</p>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-tight">
                  Open a category to browse
                </h2>
                <p className="mt-2 max-w-2xl text-muted">
                  Services stay grouped until you choose. Switch categories anytime and keep every
                  selection in one booking request.
                </p>
              </div>
            ) : null}

            {view !== "home" || searching ? (
              <CategorySwitcher view={view} onOpen={openView} />
            ) : null}

            <label className="relative mt-6 block">
              <span className="sr-only">Search services</span>
              <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search services, such as pedicure or facial"
                className="w-full rounded-full border border-line bg-paper py-3 pr-4 pl-11 text-base outline-none focus:border-wine"
              />
            </label>

            {searching ? (
              <SearchResults hits={searchHits} selected={selected} onToggle={toggle} />
            ) : showingProducts ? (
              <ProductsShop />
            ) : activeCategory ? (
              <CategoryServices
                category={activeCategory}
                selected={selected}
                onToggle={toggle}
              />
            ) : (
              <div className="mt-8">
                <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">
                  Shop by category
                </p>
                <CategoryGrid onOpen={openView} />
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <BookingPanel
            selected={selected}
            name={name}
            phone={phone}
            email={email}
            date={date}
            time={time}
            note={note}
            copied={copied}
            agreed={agreed}
            request={request}
            appointment={appointment}
            appointmentRef={appointmentRef}
            onToggleId={(id) => {
              const item = findService(id);
              if (item) toggle(item);
            }}
            onName={setName}
            onPhone={setPhone}
            onEmail={setEmail}
            onDate={setDate}
            onTime={setTime}
            onNote={setNote}
            onAgreed={setAgreed}
            onCopy={copyRequest}
            onResetCopied={() => setCopied(false)}
          />

          <footer className="mt-10 pb-24 text-sm text-muted sm:pb-8">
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
            </p>
          </footer>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-3xl gap-2">
          <a
            href={`tel:${SALON.phoneTel}`}
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-line"
          >
            Call
          </a>
          <a
            href="#book"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-wine font-medium text-on-wine"
          >
            Book{selected.length ? ` · ${selected.length}` : ""}
          </a>
        </div>
      </div>
    </div>
  );
}

function HeaderCategoryNav({
  view,
  scrolled,
  onOpen,
}: {
  view: ShopView;
  scrolled: boolean;
  onOpen: (id: string) => void;
}) {
  const chips = [
    ...CATEGORIES.map((category) => ({ id: category.id, label: category.title })),
    { id: PRODUCTS_CATEGORY.id, label: PRODUCTS_CATEGORY.title },
  ];

  return (
    <nav
      className={`category-nav border-t ${
        scrolled ? "border-line/70" : "border-white/10"
      }`}
      aria-label="Shop by category"
    >
      <div className="category-nav-track flex w-full items-center gap-1.5 overflow-x-auto px-4 py-2 sm:gap-2 sm:px-6 lg:px-8">
        {chips.map((chip) => {
          const active = view === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => onOpen(chip.id)}
              aria-pressed={active}
              className={`category-nav-link shrink-0 rounded-full px-3 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm ${
                active
                  ? "bg-wine text-on-wine"
                  : scrolled
                    ? "border border-line bg-paper text-ink hover:border-wine/40"
                    : "border border-white/25 bg-white/10 text-[#fffaf6] hover:bg-white/20"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function CategoryGrid({
  onOpen,
  compact = false,
}: {
  onOpen: (id: string) => void;
  compact?: boolean;
}) {
  const tiles = [
    ...CATEGORIES.map((category) => ({
      id: category.id,
      title: category.title,
      summary: category.summary,
    })),
    {
      id: PRODUCTS_CATEGORY.id,
      title: PRODUCTS_CATEGORY.title,
      summary: PRODUCTS_CATEGORY.summary,
    },
  ];

  return (
    <div className={`mt-4 grid gap-3 ${compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-2"}`}>
      {tiles.map((tile) => (
        <button
          key={tile.id}
          type="button"
          onClick={() => onOpen(tile.id)}
          className="min-h-[5.5rem] rounded-[1.2rem] border border-line bg-paper px-4 py-4 text-left shadow-[0_8px_24px_rgba(36,24,22,0.04)] transition hover:-translate-y-0.5 hover:border-wine/40"
        >
          <span className="block font-display text-xl leading-tight">{tile.title}</span>
          <span className="mt-1 block text-sm leading-snug text-muted">{tile.summary}</span>
        </button>
      ))}
    </div>
  );
}

function CategorySwitcher({
  view,
  onOpen,
}: {
  view: ShopView;
  onOpen: (id: string) => void;
}) {
  const chips = [
    { id: "home", label: "All Categories" },
    ...CATEGORIES.map((category) => ({ id: category.id, label: category.title })),
    { id: PRODUCTS_CATEGORY.id, label: PRODUCTS_CATEGORY.title },
  ];

  return (
    <nav
      className="sticky top-[var(--site-header-h)] z-10 -mx-4 mt-2 flex gap-2 overflow-x-auto bg-paper/95 px-4 py-2 backdrop-blur-md"
      aria-label="Service categories"
    >
      {chips.map((chip) => {
        const active = view === chip.id;
        return (
          <button
            key={chip.id}
            type="button"
            onClick={() => onOpen(chip.id)}
            aria-pressed={active}
            className={`shrink-0 rounded-full px-3 py-2 text-sm whitespace-nowrap ${
              active ? "bg-wine text-on-wine" : "border border-line bg-paper"
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </nav>
  );
}

function CategoryServices({
  category,
  selected,
  onToggle,
}: {
  category: Category;
  selected: SelectedService[];
  onToggle: (item: ServiceItem) => void;
}) {
  const highlightItem = category.highlight?.serviceId
    ? findService(category.highlight.serviceId)
    : undefined;
  const highlightAdded = highlightItem
    ? selected.some((entry) => entry.id === highlightItem.id)
    : false;

  return (
    <div className="mt-8">
      <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Now browsing</p>
      <h2 className="mt-2 font-display text-4xl font-medium tracking-tight">{category.title}</h2>
      <p className="mt-2 max-w-2xl text-muted">{category.summary}</p>

      {category.highlight ? (
        <aside className="mt-6 rounded-[1.4rem] bg-wine-soft p-5 ring-1 ring-wine/10 sm:p-6">
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-wine uppercase">
            <Sparkles className="size-4" aria-hidden />
            {category.highlight.eyebrow}
          </p>
          <h3 className="mt-2 font-display text-2xl font-medium">{category.highlight.title}</h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{category.highlight.body}</p>
          {highlightItem ? (
            <button
              type="button"
              onClick={() => onToggle(highlightItem)}
              aria-pressed={highlightAdded}
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-wine px-4 text-sm font-medium text-on-wine"
            >
              {highlightAdded ? "Added to your request" : category.highlight.actionLabel}
            </button>
          ) : null}
        </aside>
      ) : null}

      {category.groups.map((group) => (
        <section key={group.id} id={group.id} className="mt-10">
          {category.groups.length > 1 || group.title !== category.title ? (
            <h3 className="font-display text-2xl font-medium tracking-tight">{group.title}</h3>
          ) : null}
          {group.depositNote ? <p className="mt-2 max-w-xl text-muted">{group.depositNote}</p> : null}
          {group.blurb ? <p className="mt-2 max-w-xl text-muted">{group.blurb}</p> : null}
          <ServiceList items={group.items} selected={selected} onToggle={onToggle} />
        </section>
      ))}
    </div>
  );
}

function SearchResults({
  hits,
  selected,
  onToggle,
}: {
  hits: { category: Category; groupTitle: string; item: ServiceItem }[];
  selected: SelectedService[];
  onToggle: (item: ServiceItem) => void;
}) {
  if (hits.length === 0) {
    return <p className="mt-8 text-muted">Nothing matches that. Try manicure, lashes, or wax.</p>;
  }

  return (
    <div className="mt-8">
      <h2 className="font-display text-3xl font-medium">Search results</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {hits.map(({ category, groupTitle, item }) => (
          <li key={item.id}>
            <ServiceButton
              item={item}
              added={selected.some((entry) => entry.id === item.id)}
              onToggle={onToggle}
              meta={`${category.title} · ${groupTitle}`}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ServiceList({
  items,
  selected,
  onToggle,
}: {
  items: ServiceItem[];
  selected: SelectedService[];
  onToggle: (item: ServiceItem) => void;
}) {
  return (
    <ul className="mt-4 divide-y divide-line border-y border-line">
      {items.map((item) => (
        <li key={item.id}>
          <ServiceButton
            item={item}
            added={selected.some((entry) => entry.id === item.id)}
            onToggle={onToggle}
          />
        </li>
      ))}
    </ul>
  );
}

function ServiceButton({
  item,
  added,
  onToggle,
  meta,
}: {
  item: ServiceItem;
  added: boolean;
  onToggle: (item: ServiceItem) => void;
  meta?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(item)}
      aria-pressed={added}
      className={`flex w-full items-start gap-4 py-4 text-left ${added ? "bg-bg" : ""}`}
    >
      <span className="min-w-0 flex-1">
        {meta ? <span className="mb-1 block text-xs tracking-wide text-wine uppercase">{meta}</span> : null}
        <span className="block font-medium">{item.name}</span>
        {item.detail ? (
          <span className="mt-1 block text-sm leading-relaxed text-muted">{item.detail}</span>
        ) : null}
        <span className="mt-1 block text-xs tracking-wide text-wine">
          {added ? "Added to your request" : "Tap to add"}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block font-display text-lg">{item.price}</span>
        {item.deposit ? <span className="mt-1 block text-xs text-wine">{item.deposit}</span> : null}
      </span>
    </button>
  );
}

function ProductsShop() {
  return (
    <div className="mt-8">
      <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Shop</p>
      <h2 className="mt-2 font-display text-4xl font-medium tracking-tight">Products</h2>
      <p className="mt-2 max-w-2xl text-muted">
        CT Nails & Spa is an authorized RIMAN skincare store. Browse the current collection online,
        and check back as more products are added here.
      </p>

      <a
        href={SALON.rimanStore}
        target="_blank"
        rel="noreferrer"
        className="mt-6 flex items-start gap-4 rounded-[1.4rem] bg-ink px-5 py-5 text-paper"
      >
        <ShoppingBag className="mt-1 size-6 shrink-0" aria-hidden />
        <span>
          <span className="block font-display text-2xl">Authorized RIMAN store</span>
          <span className="mt-1 block text-sm text-paper/80">
            Open the CT Nails & Spa RIMAN shop to browse and bag skincare.
          </span>
        </span>
      </a>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {PRODUCTS.map((product) => (
          <li key={product.id}>
            <a
              href={product.href}
              target="_blank"
              rel="noreferrer"
              className="block h-full rounded-[1.3rem] border border-line bg-paper p-5"
            >
              {product.featured ? (
                <span className="text-xs font-medium tracking-[0.16em] text-wine uppercase">
                  Featured
                </span>
              ) : null}
              <span className="mt-2 block font-display text-2xl">{product.name}</span>
              <span className="mt-2 block text-sm leading-relaxed text-muted">{product.detail}</span>
              <span className="mt-4 inline-flex text-sm font-medium text-wine">Shop this product</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BookingPanel({
  selected,
  name,
  phone,
  email,
  date,
  time,
  note,
  copied,
  agreed,
  request,
  appointment,
  appointmentRef,
  onToggleId,
  onName,
  onPhone,
  onEmail,
  onDate,
  onTime,
  onNote,
  onAgreed,
  onCopy,
  onResetCopied,
}: {
  selected: SelectedService[];
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  note: string;
  copied: boolean;
  agreed: boolean;
  request: string;
  appointment?: SavedAppointment;
  appointmentRef: string;
  onToggleId: (id: string) => void;
  onName: (value: string) => void;
  onPhone: (value: string) => void;
  onEmail: (value: string) => void;
  onDate: (value: string) => void;
  onTime: (value: string) => void;
  onNote: (value: string) => void;
  onAgreed: (value: boolean) => void;
  onCopy: () => void;
  onResetCopied: () => void;
}) {
  const [honey, setHoney] = useState("");
  const [errors, setErrors] = useState<BookingErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [stillSending, setStillSending] = useState(false);
  const [savedAppointment, setSavedAppointment] = useState<SavedAppointment | undefined>();
  const sending = status === "sending";

  useEffect(() => {
    if (!sending) {
      setStillSending(false);
      return;
    }
    const timer = window.setTimeout(() => setStillSending(true), BOOKING_STILL_SENDING_MS);
    return () => window.clearTimeout(timer);
  }, [sending]);

  function clearFieldError(field: keyof BookingErrors) {
    setErrors((current) => {
      if (!current[field] && !(field !== "contact" && current.contact)) return current;
      const next = { ...current };
      delete next[field];
      if (field === "name" || field === "email") delete next.contact;
      return next;
    });
    if (status === "error") setStatus("idle");
  }

  function currentAppointment(): SavedAppointment {
    return {
      ref: appointment?.ref || appointmentRef || createAppointmentRef(),
      name: name.trim(),
      date,
      time,
      services: selected.map((item) => item.name),
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const nextAppointment = currentAppointment();
    const fields = {
      name,
      phone,
      email,
      date,
      time,
      note,
      agreed,
      selected,
      honey,
      appointment: nextAppointment,
    };
    const nextErrors = validateBooking(fields);
    setErrors(nextErrors);
    if (hasBookingErrors(nextErrors)) {
      setStatus("idle");
      return;
    }

    setStatus("sending");
    try {
      await submitBookingRequest(fields);
      saveAppointment(nextAppointment);
      setSavedAppointment(nextAppointment);
      setStatus("success");
    } catch (error) {
      if (
        error instanceof BookingNetworkError ||
        (error instanceof Error &&
          (error.message === "Could not send the request." ||
            error.message === "Please complete the booking form before sending."))
      ) {
        setStatus("error");
        return;
      }
      saveAppointment(nextAppointment);
      setSavedAppointment(nextAppointment);
      setStatus("success");
    }
  }

  if (status === "success" && savedAppointment) {
    return (
      <section id="book" className="scroll-mt-[calc(var(--site-header-h)+0.5rem)] rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
        <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Your visit</p>
        <h2 className="mt-2 font-display text-3xl font-medium">Request sent</h2>
        <div className="mt-5 rounded-xl bg-bg p-5 text-sm leading-relaxed">
          <p className="font-medium text-ink">
            Request sent! CT Nails & Spa will text or call you to confirm.
          </p>
          <p className="mt-2 text-muted">
            This does not charge a card. If you need the salon sooner, call {SALON.phoneDisplay}.
          </p>
        </div>
        <div className="mt-5">
          <AppointmentActions appointment={savedAppointment} />
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link
            to="/appointment"
            search={{
              ref: savedAppointment.ref,
              name: savedAppointment.name,
              date: savedAppointment.date,
              time: savedAppointment.time,
              services: savedAppointment.services.join(" · "),
              note: savedAppointment.note || undefined,
            }}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-5 font-medium text-on-wine"
          >
            View your appointment
          </Link>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-5"
          >
            Edit or send another request
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="book" className="scroll-mt-[calc(var(--site-header-h)+0.5rem)] rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
      <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Your visit</p>
      <h2 className="mt-2 font-display text-3xl font-medium">Request a time</h2>
      <p className="mt-2 text-sm text-muted">
        This does not charge a card. Read the policy, accept it, then send your request. Regular
        facials are 25%. Specialized treatments are 50%.
      </p>
      {selected.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {selected.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onToggleId(item.id)}
                className="rounded-full bg-bg px-3 py-1.5 text-sm"
              >
                {item.name} · {item.price}
                <span className="sr-only">, remove</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted">
          Open a category, tap a service to add it, then switch categories to add more.
        </p>
      )}

      <form className="relative mt-5" onSubmit={onSubmit} noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Name
            <input
              value={name}
              onChange={(event) => {
                onName(event.target.value);
                onResetCopied();
                clearFieldError("name");
              }}
              className={`mt-1 w-full rounded-xl border bg-bg px-3 py-3 outline-none focus:border-wine ${
                errors.name ? "border-wine" : "border-line"
              }`}
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "booking-name-error" : undefined}
            />
            {errors.name ? (
              <span id="booking-name-error" className="mt-1 block text-sm text-wine">
                {errors.name}
              </span>
            ) : null}
          </label>
          <label className="block text-sm">
            Phone
            <input
              value={phone}
              onChange={(event) => {
                onPhone(event.target.value);
                onResetCopied();
                clearFieldError("contact");
              }}
              className={`mt-1 w-full rounded-xl border bg-bg px-3 py-3 outline-none focus:border-wine ${
                errors.contact && !phone.trim() && !email.trim() ? "border-wine" : "border-line"
              }`}
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.contact)}
              aria-describedby={errors.contact ? "booking-contact-error" : undefined}
            />
          </label>
          <label className="block text-sm">
            Email <span className="text-muted">(optional)</span>
            <input
              type="email"
              value={email}
              onChange={(event) => {
                onEmail(event.target.value);
                onResetCopied();
                clearFieldError("email");
              }}
              className={`mt-1 w-full rounded-xl border bg-bg px-3 py-3 outline-none focus:border-wine ${
                errors.email || (errors.contact && !phone.trim() && !email.trim())
                  ? "border-wine"
                  : "border-line"
              }`}
              autoComplete="email"
              aria-invalid={Boolean(errors.email || errors.contact)}
              aria-describedby={
                errors.email
                  ? "booking-email-error"
                  : errors.contact
                    ? "booking-contact-error"
                    : undefined
              }
            />
            {errors.email ? (
              <span id="booking-email-error" className="mt-1 block text-sm text-wine">
                {errors.email}
              </span>
            ) : null}
          </label>
          <DateTimePicker
            date={date}
            time={time}
            dateError={errors.date}
            timeError={errors.time}
            onDate={(value) => {
              onDate(value);
              onResetCopied();
              clearFieldError("date");
            }}
            onTime={(value) => {
              onTime(value);
              onResetCopied();
              clearFieldError("time");
            }}
          />
        </div>

        {errors.contact ? (
          <p id="booking-contact-error" className="mt-2 text-sm text-wine">
            {errors.contact}
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted">Add a phone number or email so the salon can reach you.</p>
        )}

        <label className="mt-3 block text-sm">
          Note for the salon
          <textarea
            value={note}
            onChange={(event) => {
              onNote(event.target.value);
              onResetCopied();
            }}
            rows={3}
            className="mt-1 w-full resize-y rounded-xl border border-line bg-bg px-3 py-3 outline-none focus:border-wine"
          />
        </label>

        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label>
            Leave this blank
            <input
              type="text"
              name="_honey"
              value={honey}
              onChange={(event) => setHoney(event.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </label>
        </div>

        <div className="mt-5 rounded-xl bg-bg p-4 text-sm leading-relaxed">
          <h3 className="font-display text-xl font-medium">Spa Policy</h3>
          <p className="mt-2 text-muted">
            Our Spa policy may require a deposit to protect a reserved time from no-shows and
            last-minute cancellations. These terms are shown and you agree before the visit is booked.
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {POLICY_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <label className="mt-4 flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => {
              onAgreed(event.target.checked);
              onResetCopied();
              clearFieldError("agreed");
            }}
            className="mt-1 size-5 shrink-0 accent-wine"
            aria-invalid={Boolean(errors.agreed)}
            aria-describedby={errors.agreed ? "booking-policy-error" : undefined}
          />
          <span>I have read this policy and I agree to it before this visit is booked.</span>
        </label>
        {errors.agreed ? (
          <p id="booking-policy-error" className="mt-2 text-sm text-wine">
            {errors.agreed}
          </p>
        ) : null}

        <pre className="mt-4 overflow-x-auto rounded-xl bg-bg p-4 text-sm leading-relaxed whitespace-pre-wrap">
          {request}
        </pre>

        {sending ? (
          <p className="mt-4 rounded-xl bg-bg px-4 py-3 text-sm leading-relaxed text-ink" role="status">
            {stillSending ? "Still sending, please wait" : "Sending your request…"}
          </p>
        ) : null}

        {status === "error" ? (
          <p className="mt-4 rounded-xl bg-wine-soft px-4 py-3 text-sm leading-relaxed text-ink" role="alert">
            We could not send your request just now. Please use Text the salon or Copy my request so
            the salon still gets it right away.
          </p>
        ) : null}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="submit"
            disabled={sending}
            className="min-h-12 rounded-full bg-wine px-5 font-medium text-on-wine disabled:opacity-40"
          >
            {sending ? (stillSending ? "Still sending, please wait" : "Sending…") : "Send request"}
          </button>
          <button
            type="button"
            onClick={onCopy}
            disabled={!agreed || sending}
            className="min-h-12 rounded-full border border-line px-5 disabled:opacity-40"
          >
            {copied ? "Copied" : "Copy my request"}
          </button>
          {agreed && !sending ? (
            <a
              href={`sms:${SALON.phoneTel}?&body=${encodeURIComponent(request)}`}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-5"
            >
              Text the salon
            </a>
          ) : (
            <span className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-5 text-muted">
              Text the salon
            </span>
          )}
          <a
            href={SALON.facebook}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-5"
          >
            Facebook
          </a>
        </div>
      </form>
    </section>
  );
}
