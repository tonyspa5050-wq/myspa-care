import {
  publicCalendarPayload,
  upcomingAppointmentsFromIcs,
  type PublicAppointment,
} from "./calendar-schedule.ts";
import { fetchIcalText, salonIcalUrl } from "./ical-feed.server.ts";

export type PublicCalendarResponse = {
  calendarConnected: boolean;
  appointments: PublicAppointment[];
};

export async function getPublicCalendar(now = new Date()): Promise<PublicCalendarResponse> {
  const icalUrl = salonIcalUrl();
  if (!icalUrl) {
    return { calendarConnected: false, appointments: [] };
  }

  try {
    const text = await fetchIcalText(icalUrl);
    return publicCalendarPayload(upcomingAppointmentsFromIcs(text, now));
  } catch {
    return { calendarConnected: false, appointments: [] };
  }
}
