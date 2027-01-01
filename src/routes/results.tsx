import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { RimanWatermark } from "@/components/riman-watermark";
import { SiteHeader } from "@/components/site-header";
import { metricNote, OVERALL_SCORE_SCALE } from "@/lib/skin-results/metrics";
import { splitNoteLinks } from "@/lib/skin-results/notes";
import {
  RESULTS_IDLE_MS,
  RESULTS_IDLE_WARNING,
  RESULTS_IDLE_WARNING_MS,
  RESULTS_PRIVACY_REMINDER,
} from "@/lib/skin-results/privacy";
import {
  M6_METRICS,
  RIMAN_SHOP_URL,
  SKIN_RESULTS_CODE_MESSAGE,
  SKIN_RESULTS_DISCLAIMER,
  type PublicSkinResult,
} from "@/lib/skin-results/types";

export const Route = createFileRoute("/results")({
  component: ResultsPage,
  head: () => ({
    meta: [
      { title: "Your Skin Results · CT Nails & Spa" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function NoteText({ text }: { text: string }) {
  return (
    <p className="mt-3 text-base leading-relaxed">
      {splitNoteLinks(text).map((part, index) =>
        part.type === "link" ? (
          <a
            key={`${part.value}-${index}`}
            href={part.value}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-wine underline underline-offset-4"
          >
            {part.value}
          </a>
        ) : (
          <span key={`${part.value}-${index}`}>{part.value}</span>
        ),
      )}
    </p>
  );
}

function SignOutBlock({ onSignOut }: { onSignOut: () => void }) {
  return (
    <div className="grid gap-2">
      <p className="text-base leading-relaxed text-ink">{RESULTS_PRIVACY_REMINDER}</p>
      <button
        type="button"
        onClick={onSignOut}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-5 text-base font-medium text-on-wine"
      >
        Log out
      </button>
    </div>
  );
}

function ResultsPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code" | "results">("email");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PublicSkinResult | null>(null);
  const [idleWarning, setIdleWarning] = useState(false);
  const idleWarningRef = useRef(false);
  const signedInRef = useRef(false);
  const armIdleTimerRef = useRef<() => void>(() => undefined);

  function clearResultsFromPage() {
    setResult(null);
    setCode("");
    setEmail("");
    setMessage("");
    setError("");
    setIdleWarning(false);
    idleWarningRef.current = false;
    signedInRef.current = false;
    setStep("email");
    window.history.replaceState(null, "", "/results");
  }

  async function leaveResults() {
    try {
      await fetch("/api/results/logout", { method: "POST", cache: "no-store" });
    } catch {
      // The page still clears even if the sign-out request cannot be reached.
    }
    clearResultsFromPage();
  }

  useEffect(() => {
    void fetch("/api/results/session", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { result?: PublicSkinResult };
        if (data.result) {
          setResult(data.result);
          setStep("results");
          signedInRef.current = true;
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      void fetch("/api/results/session", { cache: "no-store" })
        .then(async (response) => {
          const data = response.ok
            ? ((await response.json()) as { result?: PublicSkinResult })
            : null;
          if (data?.result) {
            setResult(data.result);
            setStep("results");
            signedInRef.current = true;
            return;
          }
          clearResultsFromPage();
        })
        .catch(() => clearResultsFromPage());
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  useEffect(() => {
    idleWarningRef.current = idleWarning;
  }, [idleWarning]);

  useEffect(() => {
    signedInRef.current = step === "results" && Boolean(result);
    if (step !== "results" || !result) return;

    let idleTimer = 0;
    let warningTimer = 0;

    function clearTimers() {
      window.clearTimeout(idleTimer);
      window.clearTimeout(warningTimer);
    }

    function armIdleTimer() {
      clearTimers();
      idleWarningRef.current = false;
      setIdleWarning(false);
      idleTimer = window.setTimeout(() => {
        idleWarningRef.current = true;
        setIdleWarning(true);
        warningTimer = window.setTimeout(() => {
          void leaveResults();
        }, RESULTS_IDLE_WARNING_MS);
      }, RESULTS_IDLE_MS);
    }

    function onActivity() {
      if (!signedInRef.current || idleWarningRef.current) return;
      armIdleTimer();
    }

    const events = ["mousemove", "mousedown", "touchstart", "scroll", "keydown", "wheel"] as const;
    for (const eventName of events) {
      window.addEventListener(eventName, onActivity, { passive: true });
    }
    armIdleTimerRef.current = armIdleTimer;
    armIdleTimer();

    return () => {
      armIdleTimerRef.current = () => undefined;
      clearTimers();
      for (const eventName of events) {
        window.removeEventListener(eventName, onActivity);
      }
    };
  }, [step, result]);

  async function requestCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/results/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string };
      setMessage(data.message || SKIN_RESULTS_CODE_MESSAGE);
      if (response.ok) setStep("code");
      else setError(data.message || "Please wait a few minutes before requesting another code.");
    } catch {
      setError("Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/results/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ email, code }),
      });
      const data = (await response.json()) as { result?: PublicSkinResult; message?: string };
      if (!response.ok || !data.result) {
        setError(data.message || "That code did not match. Please try again.");
        return;
      }
      setResult(data.result);
      setStep("results");
    } catch {
      setError("Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  const signedIn = step === "results" && Boolean(result);

  return (
    <div className="relative isolate min-h-dvh text-ink">
      <RimanWatermark />
      <div className="relative z-10">
      <SiteHeader variant="page" />
      <main className="mx-auto max-w-3xl px-4 pt-[calc(var(--site-header-h)+1.5rem)] pb-28 sm:px-6">
        <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Private client page</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Your Skin Results</h1>
        {step !== "results" ? (
          <p className="mt-3 text-lg leading-relaxed text-ink">
            Enter the email from your visit. We will send a one-time code if results are on file.
          </p>
        ) : null}

        {step === "email" ? (
          <form className="mt-6 rounded-[1.4rem] bg-paper p-5 ring-1 ring-line" onSubmit={requestCode}>
            <label className="block text-base">
              Email address
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-bg px-3 py-3 text-base outline-none focus:border-wine"
                autoComplete="email"
                required
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="mt-4 inline-flex min-h-12 items-center rounded-full bg-wine px-5 text-base font-medium text-on-wine disabled:opacity-40"
            >
              {busy ? "Sending…" : "Email me a code"}
            </button>
          </form>
        ) : null}

        {step === "code" ? (
          <form className="mt-6 rounded-[1.4rem] bg-paper p-5 ring-1 ring-line" onSubmit={verifyCode}>
            <p className="text-base leading-relaxed text-ink">{message || SKIN_RESULTS_CODE_MESSAGE}</p>
            <label className="mt-4 block text-base">
              6-digit code
              <input
                inputMode="numeric"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-bg px-3 py-3 text-base outline-none focus:border-wine"
                autoComplete="one-time-code"
                required
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="mt-4 inline-flex min-h-12 items-center rounded-full bg-wine px-5 text-base font-medium text-on-wine disabled:opacity-40"
            >
              {busy ? "Checking…" : "View my results"}
            </button>
          </form>
        ) : null}

        {error ? <p className="mt-4 text-base text-wine">{error}</p> : null}

        {signedIn && result ? (
          <div className="mt-6 grid gap-5">
            {idleWarning ? (
              <section className="rounded-[1.4rem] bg-wine-soft p-5 ring-1 ring-wine" role="status">
                <p className="text-lg font-medium text-ink">{RESULTS_IDLE_WARNING}</p>
                <button
                  type="button"
                  onClick={() => {
                    armIdleTimerRef.current();
                  }}
                  className="mt-4 inline-flex min-h-12 items-center rounded-full bg-wine px-5 text-base font-medium text-on-wine"
                >
                  Keep viewing
                </button>
              </section>
            ) : null}

            <SignOutBlock onSignOut={() => void leaveResults()} />

            <section className="rounded-[1.4rem] bg-paper p-5 ring-1 ring-line">
              <p className="text-base text-muted">Hello {result.firstName}</p>
              <p className="mt-2 text-lg">Scan date: {result.scanDate}</p>
              <p className="mt-2 font-display text-3xl">Overall score: {result.overall}%</p>
              <p className="mt-2 text-base leading-relaxed text-ink">{OVERALL_SCORE_SCALE}</p>
              {result.notes ? <NoteText text={result.notes} /> : null}
            </section>

            <a
              href={RIMAN_SHOP_URL}
              target="_blank"
              rel="noopener sponsored"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-5 text-base font-medium text-on-wine"
            >
              Shop RIMAN products
            </a>

            <section className="rounded-[1.4rem] bg-paper p-5 ring-1 ring-line">
              <h2 className="font-display text-2xl font-medium">M6 skin check</h2>
              <ul className="mt-4 grid gap-4">
                {M6_METRICS.map((name) => {
                  const value = result.metrics[name] ?? 0;
                  return (
                    <li key={name}>
                      <div className="flex items-baseline justify-between gap-3 text-base">
                        <span className="font-medium">{name}</span>
                        <span>{value}%</span>
                      </div>
                      <div className="mt-2 h-3 overflow-hidden rounded-full bg-bg">
                        <div className="h-full rounded-full bg-wine" style={{ width: `${value}%` }} />
                      </div>
                      <p className="mt-2 text-base leading-relaxed text-muted">{metricNote(name, value)}</p>
                    </li>
                  );
                })}
              </ul>
            </section>

            <SignOutBlock onSignOut={() => void leaveResults()} />

            <section className="rounded-[1.4rem] bg-paper p-5 ring-1 ring-line">
              <h2 className="font-display text-2xl font-medium">Recommended RIMAN routine</h2>
              <ul className="mt-4 grid gap-4">
                {result.routine.map((item) => (
                  <li key={`${item.step}-${item.product}`} className="rounded-xl bg-bg p-4">
                    <p className="text-sm font-medium tracking-wide text-wine uppercase">{item.step}</p>
                    <p className="mt-1 text-lg font-medium">{item.product}</p>
                    <p className="mt-1 text-base leading-relaxed text-muted">{item.why}</p>
                    <p className="mt-2 text-base">{item.price}</p>
                    <a
                      href={RIMAN_SHOP_URL}
                      target="_blank"
                      rel="noopener sponsored"
                      className="mt-3 inline-flex min-h-11 items-center rounded-full border border-line px-4 text-base font-medium"
                    >
                      Shop
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <a
              href="/#book"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-5 text-base font-medium text-on-wine"
            >
              Book a RIMAN Facial + M6 Skin Check, from $45
            </a>
            <p className="text-base leading-relaxed text-muted">{SKIN_RESULTS_DISCLAIMER}</p>
            <SignOutBlock onSignOut={() => void leaveResults()} />
          </div>
        ) : null}

        <p className="mt-8 text-base">
          <Link to="/" className="text-wine underline-offset-4 hover:underline">
            Back to the salon menu
          </Link>
        </p>
      </main>

      {signedIn ? (
        <div className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-3xl items-center gap-3 rounded-2xl bg-paper p-3 shadow-lg ring-1 ring-line sm:inset-x-auto sm:right-4 sm:left-auto sm:w-[22rem]">
          <p className="min-w-0 flex-1 text-sm leading-snug text-ink">{RESULTS_PRIVACY_REMINDER}</p>
          <button
            type="button"
            onClick={() => void leaveResults()}
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-wine px-5 text-base font-medium text-on-wine"
          >
            Log out
          </button>
        </div>
      ) : null}
      </div>
    </div>
  );
}
