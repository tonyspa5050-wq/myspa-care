import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  chloePreviewDays,
  formatChloeDate,
  type ChloePreviewDay,
} from "@/lib/chloe-preview-schedule";

export function ChloeSlotCalendar() {
  const days = useMemo(() => chloePreviewDays(), []);
  const [selectedDate, setSelectedDate] = useState(days[0]?.date ?? "");
  const selected = days.find((day) => day.date === selectedDate) ?? days[0];

  if (!selected) return null;

  return (
    <section id="calendar" className="mt-12 scroll-mt-6">
      <p className="text-xs font-medium tracking-[0.18em] text-[var(--chloe-rose)] uppercase">
        Booked & open slots
      </p>
      <h2 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">
        Next 7 days
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--chloe-muted)]">
        Sample availability for this preview. Booked times stay private — no client names, emails, or
        phone numbers are shown. Open times continue to the booking form.
      </p>

      <DayStrip days={days} selectedDate={selected.date} onSelect={setSelectedDate} />

      <div className="mt-5 rounded-[1.5rem] bg-[var(--chloe-paper)] p-5 ring-1 ring-[var(--chloe-line)] sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[var(--chloe-gold)] uppercase">
              {selected.isToday ? "Today" : selected.weekday}
            </p>
            <h3 className="mt-1 font-display text-2xl font-medium">{formatChloeDate(selected.date)}</h3>
          </div>
          <p className="text-sm text-[var(--chloe-muted)]">
            {selected.slots.filter((slot) => slot.status === "open").length} open ·{" "}
            {selected.slots.filter((slot) => slot.status === "booked").length} booked
          </p>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {selected.slots.map((slot) => (
            <li key={slot.time}>
              {slot.status === "open" ? (
                <Link
                  to="/preview/chloe-nails-spa/book"
                  search={{ date: selected.date, time: slot.time }}
                  className="chloe-slot-open flex min-h-14 flex-col items-center justify-center rounded-2xl px-3 py-2 text-center"
                >
                  <span className="text-sm font-medium">{slot.label}</span>
                  <span className="text-xs tracking-wide text-[var(--chloe-rose)] uppercase">Open</span>
                </Link>
              ) : (
                <div
                  className={`${
                    slot.status === "booked" ? "chloe-slot-booked" : "chloe-slot-passed"
                  } flex min-h-14 flex-col items-center justify-center rounded-2xl px-3 py-2 text-center`}
                  aria-disabled="true"
                >
                  <span className="text-sm font-medium">{slot.label}</span>
                  <span className="text-xs tracking-wide uppercase">
                    {slot.status === "booked" ? "Booked" : "Passed"}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function DayStrip({
  days,
  selectedDate,
  onSelect,
}: {
  days: ChloePreviewDay[];
  selectedDate: string;
  onSelect: (date: string) => void;
}) {
  return (
    <div className="chloe-day-strip mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Preview days">
      {days.map((day) => {
        const active = day.date === selectedDate;
        const openCount = day.slots.filter((slot) => slot.status === "open").length;
        return (
          <button
            key={day.date}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(day.date)}
            className={`min-w-[4.6rem] shrink-0 rounded-2xl px-3 py-3 text-center ${
              active
                ? "bg-[var(--chloe-rose)] text-[var(--chloe-on-rose)]"
                : "border border-[var(--chloe-line)] bg-[var(--chloe-paper)]"
            }`}
          >
            <span className="block text-xs tracking-wide uppercase">{day.isToday ? "Today" : day.weekday}</span>
            <span className="mt-1 block font-display text-xl leading-none">{day.dayNumber}</span>
            <span className="mt-1 block text-[0.7rem] opacity-80">{openCount} open</span>
          </button>
        );
      })}
    </div>
  );
}
