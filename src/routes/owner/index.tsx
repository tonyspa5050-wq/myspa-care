import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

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
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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
      if (!response.ok) {
        setError("That owner code did not match.");
        return;
      }
      await navigate({ to: "/owner/calendar" });
    } catch {
      setError("Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto min-h-dvh max-w-lg px-4 py-10 text-ink">
      <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Owner only</p>
      <h1 className="mt-2 font-display text-4xl font-medium">Owner sign-in</h1>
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
    </main>
  );
}
