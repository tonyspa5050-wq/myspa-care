import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { localBusyForDate } from "@/lib/appointments";
import {
  compareIsoDates,
  daysInMonth,
  defaultBookingDate,
  formatDisplayDate,
  isClosedHoliday,
  isPastDate,
  monthLabel,
  slotFitsBooking,
  todayIso,
  visibleSlots,
  weekdayOfIso,
  type BusyInterval,
} from "@/lib/salon-time";


const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type DateTimePickerProps = {
  date: string;
  time: string;
  dateError?: string;
  timeError?: string;
  onDate: (value: string) => void;
  onTime: (value: string) => void;
  durationMinutes?: number;
};

export function DateTimePicker({
  date,
  time,
  dateError,
  timeError,
  onDate,
  onTime,
  durationMinutes = 30,
}: DateTimePickerProps) {
  const today = todayIso();
  const selected = date || defaultBookingDate();
  const [view, setView] = useState(() => {
    const [year, month] = selected.split("-").map(Number);
    return { year, month };
  });
  const [busy, setBusy] = useState<BusyInterval[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!date) onDate(defaultBookingDate());
  }, [date, onDate]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      let remote: BusyInterval[] = [];
      try {
        const response = await fetch(`/api/availability?date=${encodeURIComponent(selected)}`);
        const data = (await response.json().catch(() => null)) as { busy?: BusyInterval[] } | null;
        if (Array.isArray(data?.busy)) remote = data.busy;
      } catch {
        remote = [];
      }
      if (!cancelled) {
        setBusy([...remote, ...localBusyForDate(selected)]);
        setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const slots = useMemo(() => visibleSlots(selected, new Date(), durationMinutes), [selected, durationMinutes]);
  const cells = useMemo(() => monthCells(view.year, view.month), [view.year, view.month]);
  const canGoPrev = compareIsoDates(`${view.year}-${String(view.month).padStart(2, "0")}-01`, `${today.slice(0, 7)}-01`) > 0;

  function shiftMonth(delta: number) {
    const next = new Date(Date.UTC(view.year, view.month - 1 + delta, 1));
    setView({ year: next.getUTCFullYear(), month: next.getUTCMonth() + 1 });
  }

  return (
    <div className="sm:col-span-2">
      <p className="text-sm">Date and Time</p>
      <div className="mt-2 max-w-xl rounded-[1.2rem] border border-line bg-bg p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-paper disabled:opacity-30"
            onClick={() => shiftMonth(-1)}
            disabled={!canGoPrev}
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <p className="font-display text-lg">{monthLabel(view.year, view.month)}</p>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-paper"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-muted">
          {WEEKDAY_LABELS.map((label) => (
            <span key={label} className="py-1">
              {label}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell, index) => {
            if (!cell) return <span key={`empty-${index}`} />;
            const disabled = isPastDate(cell) || isClosedHoliday(cell);
            const isSelected = cell === selected;
            const isToday = cell === today;
            return (
              <button
                key={cell}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                aria-label={formatDisplayDate(cell)}
                onClick={() => {
                  onDate(cell);
                  onTime("");
                }}
                className={`min-h-11 rounded-xl text-sm ${
                  isSelected
                    ? "bg-wine font-medium text-on-wine"
                    : disabled
                      ? "text-muted/40"
                      : isToday
                        ? "bg-paper ring-1 ring-wine/40"
                        : "bg-paper hover:bg-wine-soft"
                }`}
              >
                {Number(cell.slice(-2))}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-sm text-muted">
          {formatDisplayDate(selected)} · {durationMinutes} min visit
        </p>
        {dateError ? <p className="mt-1 text-sm text-wine">{dateError}</p> : null}

        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {slots.map((slot) => {
            const booked = !slotFitsBooking(selected, slot.time, durationMinutes, busy);
            const isSelected = time === slot.time;
            return (
              <button
                key={slot.time}
                type="button"
                disabled={booked}
                aria-pressed={isSelected}
                onClick={() => onTime(slot.time)}
                className={`min-h-12 rounded-xl px-2 text-sm ${
                  booked
                    ? "cursor-not-allowed bg-line/60 text-muted"
                    : isSelected
                      ? "bg-wine font-medium text-on-wine"
                      : "border border-line bg-paper"
                }`}
              >
                <span className="block">{slot.label}</span>
                {booked ? <span className="block text-[11px] tracking-wide uppercase">Booked</span> : null}
              </button>
            );
          })}
        </div>
        {loading ? <p className="mt-2 text-xs text-muted">Checking open times…</p> : null}
        {!loading && slots.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No open times left this day. Pick another date.</p>
        ) : null}
        {timeError ? <p className="mt-2 text-sm text-wine">{timeError}</p> : null}
      </div>
    </div>
  );
}

function monthCells(year: number, month: number) {
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const blanks = weekdayOfIso(first);
  const count = daysInMonth(year, month);
  const cells: (string | null)[] = Array.from({ length: blanks }, () => null);
  for (let day = 1; day <= count; day += 1) {
    cells.push(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  }
  return cells;
}
