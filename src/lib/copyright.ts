import { SALON_TIMEZONE, zonedParts } from "./salon-time.ts";

export function copyrightYear(now = new Date(), timeZone = SALON_TIMEZONE) {
  return zonedParts(now, timeZone).year;
}

export function copyrightLine(now = new Date(), timeZone = SALON_TIMEZONE) {
  return `© ${copyrightYear(now, timeZone)} CT Nails & Spa · Created by business owner Anthony Hartline (A.H.) · All rights reserved.`;
}
