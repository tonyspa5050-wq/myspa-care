import { busyIntervalsFromIcs } from "./ics.ts";
import { fetchIcalText, salonIcalUrl } from "./ical-feed.server.ts";
import { isIsoDate, type BusyInterval } from "./salon-time.ts";

export type AvailabilityResponse = {
  date: string;
  busy: BusyInterval[];
  calendarConnected: boolean;
};

export async function getAvailability(date: string): Promise<AvailabilityResponse> {
  if (!isIsoDate(date)) {
    return { date, busy: [], calendarConnected: false };
  }

  const icalUrl = salonIcalUrl();
  if (!icalUrl) {
    return { date, busy: [], calendarConnected: false };
  }

  try {
    const text = await fetchIcalText(icalUrl);
    return {
      date,
      busy: busyIntervalsFromIcs(text, date),
      calendarConnected: true,
    };
  } catch {
    return { date, busy: [], calendarConnected: false };
  }
}
