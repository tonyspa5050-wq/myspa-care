import {
  publicCalendarPayload,
  upcomingAppointmentsFromIcs,
  type PublicCalendarAppointment,
} from "./calendar-schedule.ts";
import { readCloseOut } from "./close-out-store.server.ts";
import { fetchIcalText, salonIcalUrl } from "./ical-feed.server.ts";
import { todayIso } from "./salon-time.ts";

export type PublicCalendarResponse = {
  calendarConnected: boolean;
  appointments: PublicCalendarAppointment[];
};

export async function getPublicCalendar(now = new Date()): Promise<PublicCalendarResponse> {
  const icalUrl = salonIcalUrl();
  if (!icalUrl) {
    return { calendarConnected: false, appointments: [] };
  }

  try {
    const text = await fetchIcalText(icalUrl);
    const today = todayIso(now);
    const appointments = upcomingAppointmentsFromIcs(text, now).filter(
      (appointment) => appointment.isoDate >= today,
    );
    const withStatus = await Promise.all(
      appointments.map(async (appointment) => {
        const record = await readCloseOut(appointment.id);
        return {
          ...appointment,
          completed:
            appointment.completed || record?.status === "sent" || record?.status === "sending",
        };
      }),
    );
    return publicCalendarPayload(withStatus);
  } catch {
    return { calendarConnected: false, appointments: [] };
  }
}
