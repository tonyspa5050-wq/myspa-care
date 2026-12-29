import { SALON } from "@/data/salon";
import type { SavedAppointment } from "@/lib/appointments";
import { formatDisplayDate, formatDisplayTime } from "@/lib/salon-time";

function endTime(time: string, durationMinutes: number) {
  const [hours, minutes] = time.split(":").map(Number);
  const total = hours * 60 + minutes + durationMinutes;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function AppointmentDetails({ appointment }: { appointment: SavedAppointment }) {
  const rows = [
    { label: "Date", value: formatDisplayDate(appointment.date) },
    {
      label: "Time",
      value: appointment.durationMinutes
        ? `${formatDisplayTime(appointment.time)}–${formatDisplayTime(endTime(appointment.time, appointment.durationMinutes))} Eastern`
        : `${formatDisplayTime(appointment.time)} Eastern`,
    },
    {
      label: "Selected Services",
      value: appointment.services.length ? appointment.services.join(", ") : "The salon will help you choose",
    },
    { label: "Name", value: appointment.name },
    { label: "Note", value: appointment.note || "—" },
    { label: "Salon Address", value: SALON.address },
    { label: "Salon Phone", value: SALON.phoneDisplay },
  ];

  return (
    <dl className="grid gap-3">
      {rows.map((row) => (
        <div key={row.label} className="rounded-xl bg-bg px-4 py-3">
          <dt className="text-xs font-medium tracking-[0.16em] text-wine uppercase">{row.label}</dt>
          <dd className="mt-1 text-sm leading-relaxed">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
