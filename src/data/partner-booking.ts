export type PartnerBookingProfile = {
  slug: string;
  name: string;
  preview: boolean;
  bookPath: string;
};

export const PARTNER_BOOKING_API_PATH = "/api/partner-booking";
export const PARTNER_BOOKING_INBOX = "https://www.myspa.care";

export const PARTNER_BOOKING_PROFILES: Record<string, PartnerBookingProfile> = {
  "chloe-nails-spa": {
    slug: "chloe-nails-spa",
    name: "Chloe Nails & Spa",
    preview: true,
    bookPath: "/preview/chloe-nails-spa/book",
  },
};

export function partnerBookingProfile(slug: string): PartnerBookingProfile | undefined {
  return PARTNER_BOOKING_PROFILES[slug];
}

export function partnerBookingSubject(profile: PartnerBookingProfile) {
  const subject = `mySpa.care Partner Booking — ${profile.name}`;
  return profile.preview ? `[PREVIEW] ${subject}` : subject;
}

export function partnerBookingPageUrl(profile: PartnerBookingProfile, pageUrl?: string) {
  const fallback = `${PARTNER_BOOKING_INBOX}${profile.bookPath}`;
  if (!pageUrl) return fallback;
  try {
    const url = new URL(pageUrl);
    const host = url.hostname.replace(/^www\./, "");
    if (host !== "myspa.care") return fallback;
    if (url.pathname !== profile.bookPath) return fallback;
    return `${PARTNER_BOOKING_INBOX}${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
}
