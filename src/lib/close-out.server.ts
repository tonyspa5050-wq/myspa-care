import {
  clientEmailFromEvent,
  findOwnerEvent,
  firstNameFrom,
  isBlockedClientEmail,
  ownerAppointmentsFromIcs,
  stripCloseOutPrefix,
  CLOSE_OUT_REPLY_TO,
  CLOSE_OUT_SUBJECT,
} from "./close-out.ts";
import { closeOutEmailHtml, closeOutEmailText } from "./close-out-email.ts";
import {
  claimCloseOut,
  clearCloseOut,
  readCloseOut,
  saveCloseOut,
  type CloseOutRecord,
} from "./close-out-store.server.ts";
import { splitAppointmentSummary } from "./calendar-schedule.ts";
import { fetchIcalText, salonIcalUrl } from "./ical-feed.server.ts";
import { sendClientEmail } from "./resend.server.ts";
import { SALON_TIMEZONE, zonedParts } from "./salon-time.ts";

function appointmentDate(start: Date) {
  const parts = zonedParts(start, SALON_TIMEZONE);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

export async function loadOwnerAppointments(now = new Date()) {
  const icalUrl = salonIcalUrl();
  if (!icalUrl) return { calendarConnected: false, appointments: [] };
  const text = await fetchIcalText(icalUrl);
  const appointments = ownerAppointmentsFromIcs(text, now);
  const withCloseOut = await Promise.all(
    appointments.map(async (appointment) => {
      const record = await readCloseOut(appointment.id);
      return {
        ...appointment,
        closedOut: record?.status === "sent" || record?.status === "sending",
      };
    }),
  );
  return { calendarConnected: true, appointments: withCloseOut };
}

export async function closeOutAppointment(uid: string, now = new Date()) {
  const icalUrl = salonIcalUrl();
  if (!icalUrl) return { ok: false as const, message: "The calendar is not connected." };

  const text = await fetchIcalText(icalUrl);
  const event = findOwnerEvent(text, uid);
  if (!event?.start) return { ok: false as const, message: "That appointment could not be found." };

  const existing = await readCloseOut(uid);
  if (existing?.status === "sent" || existing?.status === "sending") {
    return { ok: true as const, alreadySent: true, message: "Thank-you already sent." };
  }

  const email = clientEmailFromEvent(event.description, event.attendees);
  if (!email) return { ok: false as const, message: "No email on file" };
  if (isBlockedClientEmail(email)) {
    return { ok: false as const, message: "This visit is not emailed." };
  }

  const split = splitAppointmentSummary(stripCloseOutPrefix(event.summary));
  const pending: CloseOutRecord = {
    eventId: uid,
    email,
    firstName: firstNameFrom(split.clientName),
    service: split.service,
    appointmentDate: appointmentDate(event.start),
    closedOutAt: now.toISOString(),
    status: "sending",
  };
  const claimed = await claimCloseOut(pending);
  if (claimed) {
    return { ok: true as const, alreadySent: true, message: "Thank-you already sent." };
  }

  const sent = await sendClientEmail({
    to: email,
    subject: CLOSE_OUT_SUBJECT,
    text: closeOutEmailText(pending.firstName, pending.service),
    html: closeOutEmailHtml(pending.firstName, pending.service),
    replyTo: CLOSE_OUT_REPLY_TO,
  });

  if (!sent.ok) {
    await clearCloseOut(pending);
    return { ok: false as const, message: "The thank-you email could not be sent." };
  }

  await saveCloseOut({
    ...pending,
    status: "sent",
    closedOutAt: new Date().toISOString(),
    source: "owner close-out",
  });
  return { ok: true as const, alreadySent: false, message: "Thank-you sent." };
}

export async function markAppointmentDone(uid: string, now = new Date()) {
  const icalUrl = salonIcalUrl();
  if (!icalUrl) return { ok: false as const, message: "The calendar is not connected." };

  const text = await fetchIcalText(icalUrl);
  const event = findOwnerEvent(text, uid);
  if (!event?.start) return { ok: false as const, message: "That appointment could not be found." };

  const existing = await readCloseOut(uid);
  if (existing?.status === "sent" || existing?.status === "sending") {
    return { ok: true as const, alreadySent: true, message: "Already marked completed." };
  }

  const split = splitAppointmentSummary(stripCloseOutPrefix(event.summary));
  const email = clientEmailFromEvent(event.description, event.attendees);
  await saveCloseOut({
    eventId: uid,
    email,
    firstName: firstNameFrom(split.clientName),
    service: split.service,
    appointmentDate: appointmentDate(event.start),
    closedOutAt: now.toISOString(),
    status: "sent",
    source: "owner mark done",
  });
  return { ok: true as const, alreadySent: false, message: "Marked completed. No email sent." };
}
