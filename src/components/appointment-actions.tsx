import { useState } from "react";
import {
  downloadAppointmentIcs,
  googleCalendarUrl,
  shareableAppointmentUrl,
  type SavedAppointment,
} from "@/lib/appointments";

export function AppointmentActions({ appointment }: { appointment: SavedAppointment }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareableAppointmentUrl(appointment));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <button
        type="button"
        onClick={() => downloadAppointmentIcs(appointment)}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-4 text-sm font-medium text-on-wine"
      >
        Add to Phone Calendar (.ics)
      </button>
      <a
        href={googleCalendarUrl(appointment)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-4 text-sm"
      >
        Add to Google Calendar
      </a>
      <button
        type="button"
        onClick={() => void copyLink()}
        className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-4 text-sm"
      >
        {copied ? "Link copied" : "Copy appointment link"}
      </button>
    </div>
  );
}
