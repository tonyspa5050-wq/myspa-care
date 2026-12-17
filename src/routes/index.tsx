import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Search } from "lucide-react";

export const Route = createFileRoute("/")({ component: Home });

type Item = {
  name: string;
  price: string;
  detail?: string;
  deposit?: string;
};

type Section = {
  id: string;
  title: string;
  items: Item[];
  depositNote?: string;
  blurb?: string;
};

type Selected = {
  id: string;
  name: string;
  price: string;
  deposit?: string;
};

const SALON = {
  name: "CT Nails & Spa",
  city: "Barnesville, Georgia",
  address: "775 Veterans Pkwy #B, Barnesville, GA 30204",
  phoneDisplay: "470-592-2011",
  phoneTel: "+14705922011",
  facebook: "https://www.facebook.com/p/CT-Nails-Beauty-Spa-61564225803369/",
  maps: "https://maps.google.com/?q=775+Veterans+Pkwy+Suite+B+Barnesville+GA+30204",
  priceNote:
    "Prices marked “& up” start at the listed amount and depend on length, design, and condition.",
};

const SECTIONS: Section[] = [
  {
    id: "manicures",
    title: "Manicures",
    items: [
      { name: "Regular Manicure", price: "$30" },
      { name: "Signature Manicure", detail: "Hot towel, paraffin", price: "$35" },
      { name: "Phoenix Manicure", detail: "Sugar scrub, clay masque, paraffin", price: "$45" },
    ],
  },
  {
    id: "pedicures",
    title: "Pedicures",
    items: [
      { name: "Basic Pedicure", price: "$45" },
      { name: "Deluxe Pedicure", price: "$50" },
      { name: "Ultimate Pedicure", detail: "Citrus, paraffin", price: "$60" },
      { name: "Collagen Treatment", price: "$70" },
      { name: "Volcano Pedicure", price: "$80" },
      { name: "Phoenix Jelly Pedicure", price: "$95" },
      { name: "Add gel polish to any pedicure", price: "$10" },
    ],
  },
  {
    id: "enhancements",
    title: "Nail Enhancements",
    items: [
      { name: "Acrylic Full Set", price: "$45 & up" },
      { name: "Acrylic Fill-In", price: "$35 & up" },
      { name: "Acrylic Full Set with Gel", price: "$55 & up" },
      { name: "Acrylic Fill-In with Gel", price: "$45 & up" },
      { name: "Gel-X Full Set", price: "$65" },
      { name: "Gel-X Fill-In", price: "$55" },
      { name: "Builder Gel Fill-In", price: "$55" },
      { name: "Color Powder Full Set", price: "$60" },
      { name: "Color Powder Fill-In", price: "$50 & up" },
      { name: "Gel Color Manicure", price: "$40 & up" },
      { name: "Pink & White Full Set", price: "$65" },
      { name: "Pink & White Fill-In", price: "$50 & up" },
      { name: "Full Set Ombre", price: "$65 & up" },
      { name: "SNS / Dipping Powder", detail: "With tips, $55 & up", price: "$50 & up" },
      { name: "French Tip", price: "$55 & up" },
      { name: "Gel Polish Change", price: "$27 & up" },
    ],
  },
  {
    id: "nail-care",
    title: "Nail Care",
    items: [
      { name: "Nail Shape", price: "$7 & up" },
      { name: "Nail Repair / Removal", price: "$10 & up" },
      { name: "Nail Design", price: "$5 & up" },
      { name: "Paraffin, French, or Cat Eye", price: "$10 each" },
      { name: "Polish Change, Hands", price: "$16" },
      { name: "Polish Change, Feet", price: "$20" },
    ],
  },
  {
    id: "waxing",
    title: "Waxing",
    items: [
      { name: "Eyebrows", price: "$15" },
      { name: "Lip", price: "$10" },
      { name: "Chin", price: "$20 & up" },
      { name: "Underarm", price: "$30 & up" },
      { name: "Half Legs", price: "$45" },
      { name: "Whole Legs", price: "$65 & up" },
      { name: "Full Arm", price: "$40 & up" },
      { name: "Bikini", price: "$40 & up" },
      { name: "Brazilian", price: "$65 & up" },
    ],
  },
  {
    id: "lashes",
    title: "Lashes & Brows",
    items: [
      { name: "Eyebrow Tinting", price: "$25 & up" },
      {
        name: "Eyebrow permanent makeup",
        detail:
          "Microblading, or combination hairstrokes with shading. Includes mapping and repositioning the arches to fit your face. The first session is meant to last, so a return touch-up is not expected. Only if the brows change later: $120 & up at 4–6 weeks, or $150 after one year, depending on condition.",
        price: "$450–$800",
        deposit: "50% deposit",
      },
      { name: "Strip Eyelash", price: "$20" },
      { name: "Individual Lashes", price: "$50 & up" },
      { name: "Classic Extensions", price: "$110 & up" },
      { name: "Volume Lashes", price: "$130 & up" },
      { name: "Mega Volume Lashes", price: "$160 & up" },
    ],
  },
  {
    id: "signature-facials",
    title: "Signature Facials",
    depositNote: "Regular skincare. A 25% deposit holds the visit.",
    items: [
      { name: "Derma Plane Express", detail: "30 min", price: "$65", deposit: "25% deposit · $16" },
      { name: "Signature Glow", detail: "60 min", price: "$90", deposit: "25% deposit · $23" },
      {
        name: "Calm & Restore",
        detail: "Sensitive skin, 60 min",
        price: "$110",
        deposit: "25% deposit · $28",
      },
      { name: "Blemish Control", detail: "60 min", price: "$130", deposit: "25% deposit · $33" },
      { name: "Age Rewind & Renew", detail: "60 min", price: "$135", deposit: "25% deposit · $34" },
      { name: "Derma Plane Deluxe", detail: "60 min", price: "$145", deposit: "25% deposit · $36" },
    ],
  },
  {
    id: "advanced-facials",
    title: "Advanced Facials",
    depositNote:
      "Specialized care. A 50% deposit holds the time. These visits need more preparation and a reserved block.",
    items: [
      { name: "Hydra Fusion", detail: "60 min", price: "$160", deposit: "50% deposit · $80" },
      { name: "Oxygen Facial", detail: "60 min", price: "$175", deposit: "50% deposit · $88" },
      { name: "Hydra Fusion Luxe", detail: "90 min", price: "$225", deposit: "50% deposit · $113" },
      {
        name: "Collagen Boost Therapy",
        detail: "60 min",
        price: "$250",
        deposit: "50% deposit · $125",
      },
      { name: "Salmon DNA Therapy", detail: "75 min", price: "$400", deposit: "50% deposit · $200" },
      { name: "Youth Plasma Therapy", detail: "60 min", price: "$500", deposit: "50% deposit · $250" },
    ],
  },
  {
    id: "laser",
    title: "Laser Hair Removal",
    blurb:
      "Ask us about current laser pricing. Bundle 2 areas and save 15%. Refer a friend: $25 off for both of you. A 50% deposit holds a treatment time. The consultation is free.",
    items: [{ name: "Free consultation for all new clients", price: "Free" }],
  },
  {
    id: "kids",
    title: "Kids Menu",
    items: [
      { name: "Polish Change, Hands", price: "$12" },
      { name: "Polish Change, Feet", price: "$18" },
      { name: "Manicure", price: "$15" },
      { name: "Gel Manicure", price: "$25" },
      { name: "Pedicure", price: "$25" },
      { name: "Gel Pedicure", price: "$35" },
    ],
  },
];

const TIMES = ["Morning", "Midday", "Afternoon", "Late afternoon"] as const;

function itemId(sectionId: string, index: number) {
  return `${sectionId}-${index}`;
}

function Home() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Selected[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState<(typeof TIMES)[number]>("Morning");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const needle = query.trim().toLowerCase();
  const visible = useMemo(() => {
    if (!needle) return SECTIONS;
    return SECTIONS.map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        `${item.name} ${item.detail ?? ""} ${section.title}`.toLowerCase().includes(needle),
      ),
    })).filter(
      (section) =>
        section.items.length > 0 ||
        (section.blurb && section.title.toLowerCase().includes(needle)),
    );
  }, [needle]);

  function toggle(id: string, item: Item) {
    setSelected((current) =>
      current.some((entry) => entry.id === id)
        ? current.filter((entry) => entry.id !== id)
        : [...current, { id, name: item.name, price: item.price, deposit: item.deposit }],
    );
    setCopied(false);
  }

  const request = [
    `Hello ${SALON.name}, I would like to book:`,
    selected.length
      ? selected
          .map((item) => `- ${item.name} (${item.price})${item.deposit ? ` — ${item.deposit}` : ""}`)
          .join("\n")
      : "- (please help me choose)",
    `Name: ${name || "—"}`,
    `Phone: ${phone || "—"}`,
    `Day: ${day || "—"}`,
    `Time: ${time}`,
    note.trim() ? `Note: ${note.trim()}` : "",
    agreed ? "Policy: I have read and accept the booking policy." : "",
  ]
    .filter((line) => line !== "")
    .join("\n");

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
    <div className="min-h-dvh bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3">
          <a href="#top" className="font-display text-lg leading-none tracking-tight">
            CT Nails <span className="text-wine italic">& Spa</span>
          </a>
          <a
            href={`tel:${SALON.phoneTel}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-wine px-4 text-sm font-medium text-on-wine"
          >
            <Phone className="size-4" aria-hidden />
            Call
          </a>
        </div>
      </header>

      <section aria-label="CT Nails & Spa">
        <img
          src="/studio/banner.jpg"
          alt="CT Nails & Spa: skin analysis, manicures, and pedicures"
          className="block h-auto w-full"
        />
      </section>

      <main id="top" className="mx-auto max-w-3xl px-5 pt-8 pb-28">
        <p className="text-xs font-medium tracking-widest text-wine uppercase">{SALON.city}</p>
        <h1 className="mt-3 font-display text-5xl leading-[1.05] font-medium tracking-tight sm:text-6xl">
          CT Nails
          <span className="block text-wine italic">& Spa</span>
        </h1>
        <p className="mt-5 max-w-xl text-muted">{SALON.priceNote}</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <a
            className="inline-flex items-center gap-1.5 underline decoration-line underline-offset-4"
            href={SALON.maps}
          >
            <MapPin className="size-4 text-wine" aria-hidden />
            {SALON.address}
          </a>
          <span className="text-line" aria-hidden>
            /
          </span>
          <a className="underline decoration-line underline-offset-4" href={`tel:${SALON.phoneTel}`}>
            {SALON.phoneDisplay}
          </a>
          <span className="text-line" aria-hidden>
            /
          </span>
          <a className="underline decoration-line underline-offset-4" href={SALON.facebook}>
            Facebook
          </a>
        </p>

        <div className="mt-8">
          <label className="relative block">
            <span className="sr-only">Search services</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search services"
              className="w-full rounded-full border border-line bg-paper py-3 pr-4 pl-11 text-base outline-none focus:border-wine"
            />
          </label>
        </div>

        <nav className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Menu sections">
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="shrink-0 rounded-full border border-line bg-paper px-3 py-2 text-sm whitespace-nowrap"
            >
              {section.title}
            </a>
          ))}
        </nav>

        {visible.length === 0 ? (
          <p className="mt-10 text-muted">Nothing matches that. Try manicure, lashes, or wax.</p>
        ) : (
          visible.map((section) => (
            <section key={section.id} id={section.id} className="mt-12 scroll-mt-24">
              <h2 className="font-display text-3xl font-medium tracking-tight">{section.title}</h2>
              {section.depositNote ? (
                <p className="mt-3 max-w-xl text-muted">{section.depositNote}</p>
              ) : null}
              {section.blurb ? <p className="mt-3 max-w-xl text-muted">{section.blurb}</p> : null}
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {section.items.map((item) => {
                  const source = SECTIONS.find((entry) => entry.id === section.id);
                  const index = source ? source.items.indexOf(item) : 0;
                  const id = itemId(section.id, index);
                  const added = selected.some((entry) => entry.id === id);
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => toggle(id, item)}
                        aria-pressed={added}
                        className={`flex w-full items-start gap-4 py-4 text-left ${added ? "bg-paper" : ""}`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">{item.name}</span>
                          {item.detail ? (
                            <span className="mt-1 block text-sm leading-relaxed text-muted">
                              {item.detail}
                            </span>
                          ) : null}
                          <span className="mt-1 block text-xs tracking-wide text-wine">
                            {added ? "Added to your request" : "Tap to add"}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block font-display text-lg">{item.price}</span>
                          {item.deposit ? (
                            <span className="mt-1 block text-xs text-wine">{item.deposit}</span>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}

        <section id="book" className="mt-14 scroll-mt-24 rounded-card bg-paper p-5 ring-1 ring-line sm:p-7">
          <p className="text-xs font-medium tracking-widest text-wine uppercase">Your visit</p>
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
                    onClick={() => toggle(item.id, item)}
                    className="rounded-full bg-bg px-3 py-1.5 text-sm"
                  >
                    {item.name} · {item.price}
                    <span className="sr-only">, remove</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">Tap any service above to add it here.</p>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Name
              <input
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setCopied(false);
                }}
                className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-3 outline-none focus:border-wine"
                autoComplete="name"
              />
            </label>
            <label className="block text-sm">
              Phone
              <input
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setCopied(false);
                }}
                className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-3 outline-none focus:border-wine"
                inputMode="tel"
                autoComplete="tel"
              />
            </label>
            <label className="block text-sm">
              Day you want
              <input
                value={day}
                onChange={(event) => {
                  setDay(event.target.value);
                  setCopied(false);
                }}
                placeholder="Friday afternoon"
                className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-3 outline-none focus:border-wine"
              />
            </label>
            <label className="block text-sm">
              Time of day
              <select
                value={time}
                onChange={(event) => {
                  setTime(event.target.value as (typeof TIMES)[number]);
                  setCopied(false);
                }}
                className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-3 outline-none focus:border-wine"
              >
                {TIMES.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-3 block text-sm">
            Note for the salon
            <textarea
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                setCopied(false);
              }}
              rows={3}
              className="mt-1 w-full resize-y rounded-xl border border-line bg-bg px-3 py-3 outline-none focus:border-wine"
            />
          </label>

          <div className="mt-5 rounded-xl bg-bg p-4 text-sm leading-relaxed">
            <h3 className="font-display text-xl font-medium">Spa Policy</h3>
            <p className="mt-2 text-muted">
              Our Spa policy may require a deposit to protect a reserved time from no-shows and
              last-minute cancellations. These terms are shown and you agree before the visit is
              booked.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>This request does not charge your card. A deposit is taken only after you agree to this policy.</li>
              <li>
                Regular skincare (Signature Facials) needs a 25% deposit to hold the visit. The dollar
                amount is listed on each service.
              </li>
              <li>
                Specialized treatments that need more preparation and a reserved block of time —
                Advanced Facials, laser hair removal, and eyebrow permanent makeup — need a 50%
                deposit. The dollar amount is listed on each service.
              </li>
              <li>Nails, waxing, lashes, and the kids menu do not need a deposit.</li>
              <li>
                A deposit stands for the time we hold and may lose if we cannot refill it. It is not a
                punishment, and we do not add a fee on top.
              </li>
              <li>
                Cancel or move your visit at least 24 hours ahead: we refund the deposit, or move it to
                a new time if you prefer.
              </li>
              <li>
                Cancel with less than 24 hours, or miss the visit: we may keep the deposit, and only up
                to the value of the time we held and could not rebook. If no deposit was paid, we do not
                create a new charge.
              </li>
              <li>If we cancel your visit, we refund any deposit in full.</li>
              <li>
                Prices marked “& up” can be higher for length, design, and nail condition. We confirm
                the price before we start.
              </li>
            </ul>
          </div>

          <label className="mt-4 flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => {
                setAgreed(event.target.checked);
                setCopied(false);
              }}
              className="mt-1 size-5 shrink-0 accent-wine"
            />
            <span>I have read this policy and I agree to it before this visit is booked.</span>
          </label>

          <pre className="mt-4 overflow-x-auto rounded-xl bg-bg p-4 text-sm leading-relaxed whitespace-pre-wrap">
            {request}
          </pre>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={copyRequest}
              disabled={!agreed}
              className="min-h-12 rounded-full bg-wine px-5 font-medium text-on-wine disabled:opacity-40"
            >
              {copied ? "Copied" : "Copy my request"}
            </button>
            {agreed ? (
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
        </section>

        <footer className="mt-10 pb-4 text-sm text-muted">
          <p>
            Thank you for choosing {SALON.name}. Call {SALON.phoneDisplay}.
          </p>
        </footer>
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
