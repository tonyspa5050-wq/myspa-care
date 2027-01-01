import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  OwnerHomeLink,
  OwnerIdleWarning,
  OwnerLogOutButton,
  useOwnerIdleLogout,
} from "@/components/owner-session-controls";

export const Route = createFileRoute("/owner/")({
  component: OwnerSignInPage,
  head: () => ({
    meta: [
      { title: "Owner sign-in · CT Nails & Spa" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OwnerSignInPage() {
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState(false);
  const [pin, setPin] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { idleWarning, keepSignedIn, logOut } = useOwnerIdleLogout(signedIn);

  useEffect(() => {
    void fetch("/api/owner/session", { cache: "no-store" })
      .then((response) => setSignedIn(response.ok))
      .catch(() => setSignedIn(false));
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/owner/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        setError(data.message || "That owner code did not match.");
        return;
      }
      await navigate({ to: "/owner/calendar" });
    } catch {
      setError("Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  async function onChangeCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/owner/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, next, again }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        setError(data.message || "The owner code could not be changed.");
        return;
      }
      setCurrent("");
      setNext("");
      setAgain("");
      setMessage(data.message || "Owner code saved.");
    } catch {
      setError("Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto min-h-dvh max-w-lg px-4 py-10 text-ink">
      <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Owner only</p>
      <h1 className="mt-2 font-display text-4xl font-medium">
        {signedIn ? "Owner tools" : "Owner sign-in"}
      </h1>
      {signedIn ? (
        <div className="mt-6 grid gap-5">
          <OwnerLogOutButton onLogOut={logOut} />
          <OwnerHomeLink />
          <OwnerIdleWarning visible={idleWarning} onKeepSignedIn={keepSignedIn} />
          <Link
            to="/owner/calendar"
            className="inline-flex min-h-14 items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine"
          >
            Open close-out calendar
          </Link>
          <form className="rounded-[1.4rem] bg-paper p-5 ring-1 ring-line" onSubmit={onChangeCode}>
            <h2 className="font-display text-3xl font-medium">Change owner code</h2>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Use at least 4 characters. A longer code is safer.
            </p>
            <label className="mt-4 block text-base">
              Current code
              <input
                type="password"
                value={current}
                onChange={(event) => setCurrent(event.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-bg px-3 py-3 text-base outline-none focus:border-wine"
                autoComplete="current-password"
                required
              />
            </label>
            <label className="mt-4 block text-base">
              New code
              <input
                type="password"
                value={next}
                onChange={(event) => setNext(event.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-bg px-3 py-3 text-base outline-none focus:border-wine"
                autoComplete="new-password"
                minLength={4}
                required
              />
            </label>
            <label className="mt-4 block text-base">
              New code again
              <input
                type="password"
                value={again}
                onChange={(event) => setAgain(event.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-bg px-3 py-3 text-base outline-none focus:border-wine"
                autoComplete="new-password"
                minLength={4}
                required
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="mt-4 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine disabled:opacity-40"
            >
              {busy ? "Saving…" : "Save new code"}
            </button>
            {message ? <p className="mt-3 text-base">{message}</p> : null}
            {error ? <p className="mt-3 text-base text-wine">{error}</p> : null}
          </form>
          <OwnerHomeLink />
          <OwnerLogOutButton onLogOut={logOut} />
        </div>
      ) : (
        <>
          <p className="mt-3 text-lg leading-relaxed">Enter the owner code to open the close-out calendar.</p>
          <form className="mt-6 rounded-[1.4rem] bg-paper p-5 ring-1 ring-line" onSubmit={onSubmit}>
            <label className="block text-base">
              Owner code
              <input
                type="password"
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-bg px-3 py-3 text-base outline-none focus:border-wine"
                autoComplete="current-password"
                required
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="mt-4 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine disabled:opacity-40"
            >
              {busy ? "Checking…" : "Open calendar"}
            </button>
            {error ? <p className="mt-3 text-base text-wine">{error}</p> : null}
          </form>
          <div className="mt-5">
            <OwnerHomeLink />
          </div>
        </>
      )}
    </main>
  );
}
