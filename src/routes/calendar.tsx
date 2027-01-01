import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SALON } from "@/data/salon";
import type { PublicCalendarAppointment } from "@/lib/calendar-schedule";

export const Route = createFileRoute("/calendar")({
  component: CalendarPage,
});

type CalendarResponse = {
  calendarConnected: boolean;
  appointments: PublicCalendarAppointment[];
};

function CalendarPage() {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [appointments, setAppointments] = useState<PublicCalendarAppointment[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/calendar");
        if (!response.ok) throw new Error("Calendar request failed");
        const data = (await response.json()) as CalendarResponse;
        if (cancelled) return;
        setCalendarConnected(Boolean(data.calendarConnected));
        setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
        setStatus("ready");
      } catch {
        if (cancelled) return;
        setStatus("error");
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-dvh text-ink">
      <header className="border-b border-line/80 bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="font-display text-lg leading-none tracking-tight sm:text-xl">
            CT Nails <span className="text-wine italic">& Spa</span>
          </Link>
          <a
            href={`tel:${SALON.phoneTel}`}
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-paper px-4 text-sm"
          >
            Call {SALON.phoneDisplay}
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Booked visits</p>
        <h1 className="mt-2 font-display text-3xl font-medium">Our Calendar Now</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          See who is already booked for the next 30 days. Each visit lists the client name, date,
          time, and selected service.
        </p>
        <a
          href="/#book"
          className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-5 font-medium text-on-wine"
        >
          Request an open time
        </a>

        {status === "loading" ? (
          <section className="mt-6 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
            <p className="text-sm text-muted">Loading the booked schedule…</p>
          </section>
        ) : null}

        {status === "error" ? (
          <section className="mt-6 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
            <h2 className="font-display text-2xl font-medium">Schedule unavailable</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              We could not load booked visits just now. Please try again in a moment, or request an
              open time.
            </p>
          </section>
        ) : null}

        {status === "ready" && (!calendarConnected || appointments.length === 0) ? (
          <section className="mt-6 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
            <h2 className="font-display text-2xl font-medium">
              {calendarConnected ? "No upcoming booked visits" : "Booked schedule coming soon"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {calendarConnected
                ? "There are no booked appointments listed for the next 30 days. Request an open time and the salon will confirm your visit."
                : "The live booked schedule is not available here yet. You can still request an open time, and the salon will confirm your visit."}
            </p>
          </section>
        ) : null}

        {status === "ready" && calendarConnected && appointments.length > 0 ? (
          <ol className="mt-6 grid gap-4">
            {appointments.map((appointment, index) => (
              <li
                key={`${appointment.date}-${appointment.time}-${appointment.clientName}-${index}`}
                className={`rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-6 ${
                  appointment.completed ? "opacity-60 grayscale" : ""
                }`}
              >
                <p className="text-xs font-medium tracking-[0.16em] text-wine uppercase">
                  {appointment.date}
                </p>
                <h2 className="mt-2 font-display text-2xl font-medium">{appointment.clientName}</h2>
                {appointment.completed ? (
                  <p className="mt-2 text-sm font-medium text-muted">Completed ✓</p>
                ) : null}
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-bg px-4 py-3">
                    <dt className="text-xs font-medium tracking-[0.16em] text-wine uppercase">Time</dt>
                    <dd className="mt-1 text-sm leading-relaxed">{appointment.time} Eastern</dd>
                  </div>
                  <div className="rounded-xl bg-bg px-4 py-3">
                    <dt className="text-xs font-medium tracking-[0.16em] text-wine uppercase">
                      Selected service
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed">{appointment.service}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        ) : null}
      </main>
    </div>
  );
}
