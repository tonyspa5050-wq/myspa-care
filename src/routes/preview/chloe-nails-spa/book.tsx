import { useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChloePreviewShell } from "@/components/chloe-preview/shell";
import {
  CHLOE_MENU,
  CHLOE_SALON,
  chloeServiceLabel,
  findChloeService,
} from "@/data/chloe-nails-spa";
import {
  chloePreviewDays,
  firstOpenChloeSlot,
  formatChloeDate,
  formatChloeTime,
  isChloeOpenSlot,
  parseChloeBookSearch,
} from "@/lib/chloe-preview-schedule";
import { submitPartnerBooking } from "@/lib/partner-booking";

export const Route = createFileRoute("/preview/chloe-nails-spa/book")({
  validateSearch: (search: Record<string, unknown>) => parseChloeBookSearch(search),
  component: ChloeBookPreviewPage,
  head: () => ({
    meta: [
      { title: `Book Online · ${CHLOE_SALON.name} Partner Preview` },
      {
        name: "description",
        content: `${CHLOE_SALON.name} partner preview booking form. Preview only — no live calendar booking.`,
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function ChloeBookPreviewPage() {
  const search = Route.useSearch();
  const days = useMemo(() => chloePreviewDays(), []);
  const fallback = firstOpenChloeSlot();
  const initialService = search.service && findChloeService(search.service) ? search.service : "";
  const initialDate =
    search.date && days.some((day) => day.date === search.date) ? search.date : (fallback?.date ?? days[0]?.date ?? "");
  const initialTime =
    search.time && initialDate && isChloeOpenSlot(initialDate, search.time) ? search.time : "";

  const [serviceId, setServiceId] = useState(initialService);
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [sending, setSending] = useState(false);
  const [honey, setHoney] = useState("");

  const selectedDay = days.find((day) => day.date === date) ?? days[0];
  const selectedService = serviceId ? findChloeService(serviceId) : undefined;

  function onDateChange(nextDate: string) {
    setDate(nextDate);
    setTime((current) => (current && isChloeOpenSlot(nextDate, current) ? current : ""));
    setConfirmed(false);
    setError("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    if (!selectedService) {
      setError("Please choose a service.");
      return;
    }
    if (!date || !time || !isChloeOpenSlot(date, time)) {
      setError("Please choose an open time slot.");
      return;
    }
    if (!name.trim()) {
      setError("Please add the client name.");
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setError("Please add a phone number or email.");
      return;
    }
    setError("");
    setSending(true);
    try {
      await submitPartnerBooking({
        partnerSlug: CHLOE_SALON.slug,
        service: chloeServiceLabel(selectedService),
        date,
        time,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        notes: notes.trim(),
        pageUrl: window.location.href,
        honey,
      });
      setConfirmed(true);
    } catch {
      setConfirmed(false);
      setError("We could not send this booking just now. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  if (confirmed && selectedService) {
    return (
      <ChloePreviewShell showBookButton={false}>
        <p className="text-sm">
          <Link to="/preview/chloe-nails-spa" className="text-[var(--chloe-rose)] underline-offset-4 hover:underline">
            View Menu & Open Slots
          </Link>
        </p>
        <section className="mt-5 rounded-[1.5rem] bg-[var(--chloe-paper)] p-5 ring-1 ring-[var(--chloe-line)] sm:p-7">
          <p className="text-xs font-medium tracking-[0.18em] text-[var(--chloe-rose)] uppercase">
            Preview Mode — once activated, this books directly into your Google Calendar and notifies your salon.
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium">Preview request saved on this screen</h2>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--chloe-bg)] px-4 py-3">
              <dt className="text-xs font-medium tracking-[0.16em] text-[var(--chloe-gold)] uppercase">Service</dt>
              <dd className="mt-1 text-sm leading-relaxed">{chloeServiceLabel(selectedService)}</dd>
            </div>
            <div className="rounded-xl bg-[var(--chloe-bg)] px-4 py-3">
              <dt className="text-xs font-medium tracking-[0.16em] text-[var(--chloe-gold)] uppercase">Date</dt>
              <dd className="mt-1 text-sm leading-relaxed">{formatChloeDate(date)}</dd>
            </div>
            <div className="rounded-xl bg-[var(--chloe-bg)] px-4 py-3">
              <dt className="text-xs font-medium tracking-[0.16em] text-[var(--chloe-gold)] uppercase">Time</dt>
              <dd className="mt-1 text-sm leading-relaxed">{formatChloeTime(time)}</dd>
            </div>
            <div className="rounded-xl bg-[var(--chloe-bg)] px-4 py-3">
              <dt className="text-xs font-medium tracking-[0.16em] text-[var(--chloe-gold)] uppercase">Client</dt>
              <dd className="mt-1 text-sm leading-relaxed">{name.trim()}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-[var(--chloe-muted)]">
            mySpa.care received this preview booking so partner referrals can be counted. It did not
            book a live Google Calendar time for the salon.
          </p>
          <button
            type="button"
            onClick={() => setConfirmed(false)}
            className="mt-5 inline-flex min-h-12 items-center rounded-full border border-[var(--chloe-line)] px-5"
          >
            Edit this preview request
          </button>
        </section>
      </ChloePreviewShell>
    );
  }

  return (
    <ChloePreviewShell showBookButton={false}>
      <p className="text-sm">
        <Link to="/preview/chloe-nails-spa" className="text-[var(--chloe-rose)] underline-offset-4 hover:underline">
          View Menu & Open Slots
        </Link>
      </p>
      <p className="mt-5 text-xs font-medium tracking-[0.18em] text-[var(--chloe-rose)] uppercase">
        Online booking
      </p>
      <h2 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">
        Google Calendar preview
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--chloe-muted)]">
        Choose a service and an open sample slot. Booked times stay unavailable and never show client
        details.
      </p>

      <form
        className="relative mt-6 rounded-[1.5rem] bg-[var(--chloe-paper)] p-5 ring-1 ring-[var(--chloe-line)] sm:p-7"
        onSubmit={onSubmit}
        noValidate
      >
        <label className="block text-sm">
          Service
          <select
            value={serviceId}
            onChange={(event) => {
              setServiceId(event.target.value);
              setConfirmed(false);
              setError("");
            }}
            className="mt-1 w-full rounded-xl border border-[var(--chloe-line)] bg-[var(--chloe-bg)] px-3 py-3 outline-none focus:border-[var(--chloe-rose)]"
          >
            <option value="">Select a service</option>
            {CHLOE_MENU.map((category) => (
              <optgroup key={category.id} label={category.title}>
                {category.items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {chloeServiceLabel(item)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Date
            <select
              value={date}
              onChange={(event) => onDateChange(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--chloe-line)] bg-[var(--chloe-bg)] px-3 py-3 outline-none focus:border-[var(--chloe-rose)]"
            >
              {days.map((day) => (
                <option key={day.date} value={day.date}>
                  {formatChloeDate(day.date)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Open time slot
            <select
              value={time}
              onChange={(event) => {
                setTime(event.target.value);
                setConfirmed(false);
                setError("");
              }}
              className="mt-1 w-full rounded-xl border border-[var(--chloe-line)] bg-[var(--chloe-bg)] px-3 py-3 outline-none focus:border-[var(--chloe-rose)]"
            >
              <option value="">Select an open time</option>
              {selectedDay?.slots.map((slot) => (
                <option key={slot.time} value={slot.time} disabled={slot.status !== "open"}>
                  {slot.label} · {slot.status === "open" ? "Open" : slot.status === "booked" ? "Booked" : "Passed"}
                </option>
              ))}
            </select>
          </label>
        </div>

        {selectedDay ? (
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {selectedDay.slots.map((slot) => {
              const selected = time === slot.time && slot.status === "open";
              if (slot.status !== "open") {
                return (
                  <li
                    key={slot.time}
                    className="chloe-slot-booked flex min-h-12 flex-col items-center justify-center rounded-2xl px-3 py-2 text-center"
                  >
                    <span className="text-sm">{slot.label}</span>
                    <span className="text-xs uppercase">{slot.status === "booked" ? "Booked" : "Passed"}</span>
                  </li>
                );
              }
              return (
                <li key={slot.time}>
                  <button
                    type="button"
                    onClick={() => {
                      setTime(slot.time);
                      setError("");
                    }}
                    className={`flex min-h-12 w-full flex-col items-center justify-center rounded-2xl px-3 py-2 text-center ${
                      selected
                        ? "bg-[var(--chloe-rose)] text-[var(--chloe-on-rose)]"
                        : "chloe-slot-open"
                    }`}
                  >
                    <span className="text-sm font-medium">{slot.label}</span>
                    <span className="text-xs uppercase">{selected ? "Selected" : "Open"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}

        <p className="mt-4 rounded-xl bg-[var(--chloe-gold-soft)] px-4 py-3 text-sm leading-relaxed">
          Synced with Chloe Nails & Spa&apos;s Google Calendar once activated
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Client Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--chloe-line)] bg-[var(--chloe-bg)] px-3 py-3 outline-none focus:border-[var(--chloe-rose)]"
              autoComplete="name"
            />
          </label>
          <label className="block text-sm">
            Phone
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--chloe-line)] bg-[var(--chloe-bg)] px-3 py-3 outline-none focus:border-[var(--chloe-rose)]"
              inputMode="tel"
              autoComplete="tel"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--chloe-line)] bg-[var(--chloe-bg)] px-3 py-3 outline-none focus:border-[var(--chloe-rose)]"
              autoComplete="email"
            />
          </label>
        </div>

        <label className="mt-3 block text-sm">
          Optional Notes
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
            className="mt-1 w-full resize-y rounded-xl border border-[var(--chloe-line)] bg-[var(--chloe-bg)] px-3 py-3 outline-none focus:border-[var(--chloe-rose)]"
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

        {error ? (
          <p className="mt-4 rounded-xl bg-[var(--chloe-blush)] px-4 py-3 text-sm" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={sending}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--chloe-rose)] px-5 font-medium text-[var(--chloe-on-rose)] disabled:opacity-40 sm:w-auto"
        >
          {sending ? "Sending…" : "Preview booking"}
        </button>
        <p className="mt-3 text-sm leading-relaxed text-[var(--chloe-muted)]">
          Preview only. This notifies mySpa.care and does not book a live salon calendar.
        </p>
      </form>
    </ChloePreviewShell>
  );
}
