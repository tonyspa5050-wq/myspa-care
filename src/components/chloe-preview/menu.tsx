import { Link } from "@tanstack/react-router";
import { CHLOE_MENU, CHLOE_SALON } from "@/data/chloe-nails-spa";

export function ChloeServiceMenu() {
  return (
    <section id="menu" className="scroll-mt-6">
      <p className="text-xs font-medium tracking-[0.18em] text-[var(--chloe-rose)] uppercase">
        Service menu
      </p>
      <h2 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">
        {CHLOE_SALON.name} prices
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--chloe-muted)]">
        These services and prices come from the salon wall board. Tap Book on any service to open
        the preview booking form.
      </p>

      <nav
        className="chloe-day-strip mt-6 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
        aria-label="Menu categories"
      >
        {CHLOE_MENU.map((category) => (
          <a
            key={category.id}
            href={`#${category.id}`}
            className="shrink-0 rounded-full border border-[var(--chloe-line)] bg-[var(--chloe-paper)] px-3 py-2 text-sm whitespace-nowrap"
          >
            {category.title}
          </a>
        ))}
      </nav>

      <div className="mt-8 grid gap-8">
        {CHLOE_MENU.map((category) => (
          <section
            key={category.id}
            id={category.id}
            className="scroll-mt-6 rounded-[1.5rem] bg-[var(--chloe-paper)] p-5 ring-1 ring-[var(--chloe-line)] sm:p-6"
          >
            <h3 className="font-display text-2xl font-medium tracking-tight">{category.title}</h3>
            {category.note ? (
              <p className="mt-2 text-sm leading-relaxed text-[var(--chloe-muted)]">{category.note}</p>
            ) : null}
            <ul className="mt-4 divide-y divide-[var(--chloe-line)] border-y border-[var(--chloe-line)]">
              {category.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">{item.name}</p>
                    <p className="mt-1 font-display text-lg text-[var(--chloe-rose-deep)]">{item.price}</p>
                  </div>
                  <Link
                    to="/preview/chloe-nails-spa/book"
                    search={{ service: item.id }}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-[var(--chloe-rose)] px-4 text-sm font-medium text-[var(--chloe-on-rose)]"
                  >
                    Book
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-6 text-sm leading-relaxed text-[var(--chloe-muted)]">{CHLOE_SALON.priceNote}</p>
    </section>
  );
}
