import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppointmentActions } from "@/components/appointment-actions";
import { AppointmentDetails } from "@/components/appointment-details";
import { SALON } from "@/data/salon";
import {
  appointmentFromSearch,
  readSavedAppointments,
  type AppointmentSearch,
  type SavedAppointment,
} from "@/lib/appointments";

export const Route = createFileRoute("/appointment")({
  validateSearch: (search: Record<string, unknown>): AppointmentSearch => ({
    ref: typeof search.ref === "string" ? search.ref : undefined,
    name: typeof search.name === "string" ? search.name : undefined,
    date: typeof search.date === "string" ? search.date : undefined,
    time: typeof search.time === "string" ? search.time : undefined,
    services: typeof search.services === "string" ? search.services : undefined,
    note: typeof search.note === "string" ? search.note : undefined,
    duration: typeof search.duration === "string" ? search.duration : undefined,
  }),
  component: AppointmentPage,
});

function AppointmentPage() {
  const search = Route.useSearch();
  const fromLink = useMemo(() => appointmentFromSearch(search), [search]);
  const [saved, setSaved] = useState<SavedAppointment[]>([]);

  useEffect(() => {
    setSaved(readSavedAppointments());
  }, []);

  const appointments = fromLink
    ? [fromLink, ...saved.filter((item) => item.ref !== fromLink.ref && !(item.date === fromLink.date && item.time === fromLink.time && item.name === fromLink.name))]
    : saved;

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
        <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Your visit</p>
        <h1 className="mt-2 font-display text-3xl font-medium">Your appointment</h1>
        <p className="mt-2 text-sm text-muted">
          Keep this page handy for the date, time, salon address, and free phone reminders.
        </p>

        {appointments.length === 0 ? (
          <section className="mt-6 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
            <h2 className="font-display text-2xl font-medium">No appointment found</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Open the confirmation link from your request, or send a new time request and it will be
              saved on this phone.
            </p>
            <a
              href="/#book"
              className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-5 font-medium text-on-wine"
            >
              Request a time
            </a>
          </section>
        ) : (
          <div className="mt-6 grid gap-5">
            {appointments.map((appointment) => (
              <section
                key={`${appointment.ref}-${appointment.date}-${appointment.time}`}
                className="rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7"
              >
                <AppointmentDetails appointment={appointment} />
                <div className="mt-5">
                  <AppointmentActions appointment={appointment} />
                </div>
              </section>
            ))}
            <a href="/#book" className="text-sm text-wine underline-offset-4 hover:underline">
              Request another time
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
