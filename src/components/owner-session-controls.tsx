import { useEffect, useRef, useState } from "react";
import {
  OWNER_HOME_URL,
  OWNER_IDLE_MS,
  OWNER_IDLE_WARNING,
  OWNER_IDLE_WARNING_MS,
  OWNER_PRIVACY_REMINDER,
} from "@/lib/owner-privacy";

async function clearOwnerSession() {
  try {
    await fetch("/api/owner/logout", { method: "POST", cache: "no-store" });
  } catch {
    // Still leave the owner pages if the logout request cannot be reached.
  }
  window.location.assign(OWNER_HOME_URL);
}

export function OwnerHomeLink() {
  return (
    <a
      href={OWNER_HOME_URL}
      className="inline-flex min-h-14 w-full items-center justify-center rounded-full border border-line bg-paper px-5 text-lg font-medium text-ink"
    >
      Home
    </a>
  );
}

export function OwnerLogOutButton({ onLogOut }: { onLogOut: () => void }) {
  return (
    <div className="grid gap-2">
      <p className="text-base leading-relaxed text-ink">{OWNER_PRIVACY_REMINDER}</p>
      <button
        type="button"
        onClick={onLogOut}
        className="inline-flex min-h-14 w-full items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine"
      >
        Log out
      </button>
    </div>
  );
}

export function useOwnerIdleLogout(active: boolean) {
  const [idleWarning, setIdleWarning] = useState(false);
  const idleWarningRef = useRef(false);
  const armIdleTimerRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    idleWarningRef.current = idleWarning;
  }, [idleWarning]);

  useEffect(() => {
    if (!active) return;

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
          void clearOwnerSession();
        }, OWNER_IDLE_WARNING_MS);
      }, OWNER_IDLE_MS);
    }

    function onActivity() {
      if (idleWarningRef.current) return;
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
  }, [active]);

  return {
    idleWarning,
    keepSignedIn: () => armIdleTimerRef.current(),
    logOut: () => void clearOwnerSession(),
  };
}

export function OwnerIdleWarning({
  visible,
  onKeepSignedIn,
}: {
  visible: boolean;
  onKeepSignedIn: () => void;
}) {
  if (!visible) return null;
  return (
    <section className="rounded-[1.4rem] bg-wine-soft p-5 ring-1 ring-wine" role="status">
      <p className="text-lg font-medium text-ink">{OWNER_IDLE_WARNING}</p>
      <button
        type="button"
        onClick={onKeepSignedIn}
        className="mt-4 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-wine px-5 text-lg font-medium text-on-wine"
      >
        Keep viewing
      </button>
    </section>
  );
}
