import {
  clientEmailFromEvent,
  closeOutTimestamp,
  findOwnerEvent,
  isBlockedClientEmail,
  isClosedOut,
  markCloseOutSending,
  markCloseOutSent,
  clearCloseOutSending,
  ownerAppointmentsFromIcs,
  CLOSE_OUT_REPLY_TO,
  CLOSE_OUT_SUBJECT,
} from "./close-out.ts";
import { closeOutEmailHtml, closeOutEmailText } from "./close-out-email.ts";
import { splitAppointmentSummary } from "./calendar-schedule.ts";
import { stripCloseOutPrefix, firstNameFrom } from "./close-out.ts";
import { clearIcalCache, fetchIcalText, salonIcalUrl } from "./ical-feed.server.ts";
import {
  calendarWriteConfigured,
  findCalendarEventByUid,
  patchCalendarEvent,
} from "./google-calendar.server.ts";
import { sendClientEmail } from "./resend.server.ts";

export async function loadOwnerAppointments(now = new Date()) {
  const icalUrl = salonIcalUrl();
  if (!icalUrl) return { calendarConnected: false, appointments: [] };
  const text = await fetchIcalText(icalUrl);
  return { calendarConnected: true, appointments: ownerAppointmentsFromIcs(text, now) };
}

export async function closeOutAppointment(uid: string, now = new Date()) {
  const icalUrl = salonIcalUrl();
  if (!icalUrl) return { ok: false as const, message: "The calendar is not connected." };

  const text = await fetchIcalText(icalUrl);
  const event = findOwnerEvent(text, uid);
  if (!event) return { ok: false as const, message: "That appointment could not be found." };

  if (isClosedOut(event.summary, event.description)) {
    return { ok: true as const, alreadySent: true, message: "Thank-you already sent." };
  }

  const email = clientEmailFromEvent(event.description, event.attendees);
  if (!email) return { ok: false as const, message: "No email on file" };
  if (isBlockedClientEmail(email)) {
    return { ok: false as const, message: "This visit is not emailed." };
  }
  if (!calendarWriteConfigured()) {
    return { ok: false as const, message: "Calendar updates are not connected yet." };
  }

  const calendarEvent = await findCalendarEventByUid(uid);
  if (!calendarEvent?.id) {
    return { ok: false as const, message: "That appointment could not be found." };
  }

  const stamp = closeOutTimestamp(now);
  const sending = markCloseOutSending(
    calendarEvent.summary || event.summary,
    calendarEvent.description || event.description,
    stamp,
  );
  await patchCalendarEvent(calendarEvent.id, sending);

  const split = splitAppointmentSummary(stripCloseOutPrefix(event.summary));
  const sent = await sendClientEmail({
    to: email,
    subject: CLOSE_OUT_SUBJECT,
    text: closeOutEmailText(firstNameFrom(split.clientName), split.service),
    html: closeOutEmailHtml(firstNameFrom(split.clientName), split.service),
    replyTo: CLOSE_OUT_REPLY_TO,
  });

  if (!sent.ok) {
    await patchCalendarEvent(
      calendarEvent.id,
      clearCloseOutSending(sending.summary, sending.description),
    );
    return { ok: false as const, message: "The thank-you email could not be sent." };
  }

  await patchCalendarEvent(
    calendarEvent.id,
    markCloseOutSent(sending.summary, sending.description, stamp),
  );
  clearIcalCache();
  return { ok: true as const, alreadySent: false, message: "Thank-you sent." };
}
