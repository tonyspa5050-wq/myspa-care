import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  OwnerHomeLink,
  OwnerIdleWarning,
  OwnerLogOutButton,
  useOwnerIdleLogout,
} from "@/components/owner-session-controls";
import type { OwnerAppointment } from "@/lib/close-out";

export const Route = createFileRoute("/owner/calendar")({
  component: OwnerCalendarPage,
  head: () => ({
    meta: [
      { title: "Close out visits · CT Nails & Spa" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OwnerCalendarPage() {
  const [status, setStatus] = useState<"loading" | "ready" | "signed-out" | "error">("loading");
  const [appointments, setAppointments] = useState<OwnerAppointment[]>([]);
  const [pending, setPending] = useState<OwnerAppointment | null>(null);
  const [markDone, setMarkDone] = useState<OwnerAppointment | null>(null);
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");
  const signedIn = status === "ready" || status === "loading" || status === "error";
  const { idleWarning, keepSignedIn, logOut } = useOwnerIdleLogout(
    status === "ready" || status === "error",
  );

  async function load() {
    const response = await fetch("/api/owner/calendar", { cache: "no-store" });
    if (response.status === 401) {
      setStatus("signed-out");
      return;
    }
    if (!response.ok) {
      setStatus("error");
      return;
    }
    const data = (await response.json()) as { appointments?: OwnerAppointment[] };
    setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
    setStatus("ready");
  }

  useEffect(() => {
    void load().catch(() => setStatus("error"));
  }, []);

  async function confirmMarkDone() {
    if (!markDone) return;
    setBusyId(markDone.id);
    setMessage("");
    try {
      const response = await fetch("/api/owner/mark-done", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: markDone.id }),
      });
      const data = (await response.json()) as { ok?: boolean; message?: string };
      setMessage(
        data.message || (response.ok ? "Marked completed. No email sent." : "That visit could not be marked completed."),
      );
      setMarkDone(null);
      await load();
    } catch {
      setMessage("That visit could not be marked completed just now.");
    } finally {
      setBusyId("");
    }
  }

  async function confirmCloseOut() {
    if (!pending) return;
    setBusyId(pending.id);
    setMessage("");
    try {
      const response = await fetch("/api/owner/close-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pending.id }),
      });
      const data = (await response.json()) as { ok?: boolean; message?: string };
      setMessage(data.message || (response.ok ? "Thank-you sent." : "The thank-you could not be sent."));
      setPending(null);
      await load();
    } catch {
      setMessage("The thank-you could not be sent just now.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-4 py-8 text-ink sm:px-6">
      <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Owner only</p>
      <h1 className="mt-2 font-display text-4xl font-medium">Close out visits</h1>
      <p className="mt-3 text-lg leading-relaxed">
        When a service is finished, tap Close out. The client gets a thank-you email.
      </p>

      {signedIn ? (
        <div className="mt-5 grid gap-3">
          <OwnerLogOutButton onLogOut={logOut} />
          <OwnerHomeLink />
          <Link
            to="/owner"
            className="inline-flex min-h-14 items-center justify-center rounded-full border border-line bg-paper px-5 text-lg font-medium"
          >
            Change owner code
          </Link>
          <OwnerIdleWarning visible={idleWarning} onKeepSignedIn={keepSignedIn} />
        </div>
      ) : (
        <div className="mt-5">
          <OwnerHomeLink />
        </div>
      )}

      {status === "signed-out" ? (
        <p className="mt-6 text-lg">
          <Link to="/owner" className="text-wine underline-offset-4 hover:underline">
            Sign in to close out visits
          </Link>
        </p>
      ) : null}
      {status === "loading" ? <p className="mt-6 text-lg">Loading visits…</p> : null}
      {status === "error" ? <p className="mt-6 text-lg">The calendar could not be loaded.</p> : null}
      {message ? <p className="mt-4 text-lg text-wine">{message}</p> : null}

      {status === "ready" ? (
        <ol className="mt-6 grid gap-4">
          {appointments.map((appointment) => (
            <li
              key={appointment.id}
              className={`rounded-[1.5rem] bg-paper p-5 ring-1 ring-line ${
                appointment.closedOut ? "opacity-60 grayscale" : ""
              }`}
            >
              <p className="text-sm font-medium tracking-[0.14em] text-wine uppercase">
                {appointment.date}
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium">{appointment.clientName}</h2>
              <p className="mt-2 text-lg">
                {appointment.time} Eastern · {appointment.service}
              </p>
              {appointment.closedOut ? (
                <p className="mt-4 text-lg font-medium">Completed ✓</p>
              ) : (
                <div className="mt-4 grid gap-3">
                  {appointment.emailBlocked ? (
                    <p className="text-lg">This visit is not emailed.</p>
                  ) : !appointment.hasEmail ? (
                    <p className="text-lg">No email on file</p>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === appointment.id}
                      onClick={() => setPending(appointment)}
                      className="inline-flex min-h-14 w-full items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine disabled:opacity-40"
                    >
                      Close out
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === appointment.id}
                    onClick={() => setMarkDone(appointment)}
                    className="inline-flex min-h-14 w-full items-center justify-center rounded-full border border-line bg-paper px-5 text-lg font-medium disabled:opacity-40"
                  >
                    Mark done (no email)
                  </button>
                </div>
              )}
            </li>
          ))}
        </ol>
      ) : null}

      {status === "ready" ? (
        <div className="mt-8 grid gap-3">
          <OwnerHomeLink />
          <OwnerLogOutButton onLogOut={logOut} />
        </div>
      ) : null}

      {markDone ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-[1.5rem] bg-paper p-5 ring-1 ring-line">
            <p className="font-display text-3xl font-medium">
              Mark {markDone.firstName} done without sending an email?
            </p>
            <div className="mt-5 grid gap-3">
              <button
                type="button"
                onClick={() => void confirmMarkDone()}
                className="inline-flex min-h-14 items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine"
              >
                Mark done
              </button>
              <button
                type="button"
                onClick={() => setMarkDone(null)}
                className="inline-flex min-h-14 items-center justify-center rounded-full border border-line px-5 text-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {pending ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-[1.5rem] bg-paper p-5 ring-1 ring-line">
            <p className="font-display text-3xl font-medium">Send thank-you to {pending.firstName}?</p>
            <div className="mt-5 grid gap-3">
              <button
                type="button"
                onClick={() => void confirmCloseOut()}
                className="inline-flex min-h-14 items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine"
              >
                Send thank-you
              </button>
              <button
                type="button"
                onClick={() => setPending(null)}
                className="inline-flex min-h-14 items-center justify-center rounded-full border border-line px-5 text-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
