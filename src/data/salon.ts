export type ServiceItem = {
  id: string;
  name: string;
  price: string;
  detail?: string;
  deposit?: string;
};

export type ServiceGroup = {
  id: string;
  title: string;
  items: ServiceItem[];
  depositNote?: string;
  blurb?: string;
};

export type CategoryHighlight = {
  eyebrow: string;
  title: string;
  body: string;
  actionLabel?: string;
  serviceId?: string;
};

export type Category = {
  id: string;
  title: string;
  shortLabel: string;
  summary: string;
  groups: ServiceGroup[];
  highlight?: CategoryHighlight;
};

export type Product = {
  id: string;
  name: string;
  detail: string;
  href: string;
  featured?: boolean;
};

export type SelectedService = {
  id: string;
  name: string;
  price: string;
  deposit?: string;
};

export const SALON = {
  name: "CT Nails & Spa",
  city: "Barnesville, Georgia",
  address: "775 Veterans Pkwy #B, Barnesville, GA 30204",
  phoneDisplay: "470-592-2011",
  phoneTel: "+14705922011",
  facebook: "https://www.facebook.com/p/CT-Nails-Beauty-Spa-61564225803369/",
  maps: "https://maps.google.com/?q=775+Veterans+Pkwy+Suite+B+Barnesville+GA+30204",
  timezone: "America/New_York",
  hours: "Open 9:00 AM – 6:00 PM",
  hoursNote:
    "May close at 5:30 PM if no late appointments are scheduled. Walk-ins welcome, first come, first served. Closed only on major national holidays such as Thanksgiving and Christmas.",
  priceNote:
    "Online prices are general estimates only and subject to change — final price may be lower or higher depending on nail, hair, and skin condition during an in-person consultation with our esthetician.",
  rimanStore: "https://riman.com/myspa/en-us/skincare",
} as const;

export const CATEGORIES: Category[] = [
  {
    id: "nails",
    title: "Nails",
    shortLabel: "Nails",
    summary: "Manicures, pedicures, enhancements, and nail care",
    groups: [
      {
        id: "manicures",
        title: "Manicures",
        items: [
          { id: "manicures-regular", name: "Regular Manicure", price: "$30" },
          {
            id: "manicures-signature",
            name: "Signature Manicure",
            detail: "Hot towel, paraffin",
            price: "$35",
          },
          {
            id: "manicures-phoenix",
            name: "Phoenix Manicure",
            detail: "Sugar scrub, clay masque, paraffin",
            price: "$45",
          },
        ],
      },
      {
        id: "pedicures",
        title: "Pedicures",
        items: [
          { id: "pedicures-basic", name: "Basic Pedicure", price: "$45" },
          { id: "pedicures-deluxe", name: "Deluxe Pedicure", price: "$50" },
          {
            id: "pedicures-ultimate",
            name: "Ultimate Pedicure",
            detail: "Citrus, paraffin",
            price: "$60",
          },
          { id: "pedicures-collagen", name: "Collagen Treatment", price: "$70" },
          { id: "pedicures-volcano", name: "Volcano Pedicure", price: "$80" },
          { id: "pedicures-phoenix-jelly", name: "Phoenix Jelly Pedicure", price: "$95" },
          { id: "pedicures-gel-addon", name: "Add gel polish to any pedicure", price: "$10" },
        ],
      },
      {
        id: "enhancements",
        title: "Nail Enhancements",
        items: [
          { id: "enhancements-acrylic-full", name: "Acrylic Full Set", price: "$45 & up" },
          { id: "enhancements-acrylic-fill", name: "Acrylic Fill-In", price: "$35 & up" },
          {
            id: "enhancements-acrylic-gel-full",
            name: "Acrylic Full Set with Gel",
            price: "$55 & up",
          },
          {
            id: "enhancements-acrylic-gel-fill",
            name: "Acrylic Fill-In with Gel",
            price: "$45 & up",
          },
          { id: "enhancements-gelx-full", name: "Gel-X Full Set", price: "$65" },
          { id: "enhancements-gelx-fill", name: "Gel-X Fill-In", price: "$55" },
          { id: "enhancements-builder-fill", name: "Builder Gel Fill-In", price: "$55" },
          { id: "enhancements-powder-full", name: "Color Powder Full Set", price: "$60" },
          { id: "enhancements-powder-fill", name: "Color Powder Fill-In", price: "$50 & up" },
          { id: "enhancements-gel-color", name: "Gel Color Manicure", price: "$40 & up" },
          { id: "enhancements-pink-white-full", name: "Pink & White Full Set", price: "$65" },
          { id: "enhancements-pink-white-fill", name: "Pink & White Fill-In", price: "$50 & up" },
          { id: "enhancements-ombre", name: "Full Set Ombre", price: "$65 & up" },
          {
            id: "enhancements-sns",
            name: "SNS / Dipping Powder",
            detail: "With tips, $55 & up",
            price: "$50 & up",
          },
          { id: "enhancements-french", name: "French Tip", price: "$55 & up" },
          { id: "enhancements-gel-change", name: "Gel Polish Change", price: "$27 & up" },
        ],
      },
      {
        id: "nail-care",
        title: "Nail Care",
        items: [
          { id: "nail-care-shape", name: "Nail Shape", price: "$7 & up" },
          { id: "nail-care-repair", name: "Nail Repair / Removal", price: "$10 & up" },
          { id: "nail-care-design", name: "Nail Design", price: "$5 & up" },
          { id: "nail-care-paraffin", name: "Paraffin, French, or Cat Eye", price: "$10 each" },
          { id: "nail-care-polish-hands", name: "Polish Change, Hands", price: "$16" },
          { id: "nail-care-polish-feet", name: "Polish Change, Feet", price: "$20" },
        ],
      },
    ],
  },
  {
    id: "skincare",
    title: "Skincare",
    shortLabel: "Skincare",
    summary: "Signature facials, advanced facials, and M6 skin analysis",
    highlight: {
      eyebrow: "Consultation",
      title: "M6 Skin Analysis",
      body: "Start with a skin check on our innovation technologies machine. Your esthetician reviews the analysis with you, then recommends the facial or product path that fits your skin that day.",
      actionLabel: "Add M6 Skin Analysis consultation",
      serviceId: "skincare-m6-analysis",
    },
    groups: [
      {
        id: "m6-analysis",
        title: "M6 Skin Analysis",
        blurb:
          "A consultation with our skin check analysis machine. Add it to your request and we will confirm timing with you.",
        items: [
          {
            id: "skincare-m6-analysis",
            name: "M6 Skin Analysis consultation",
            detail: "Skin check analysis with our innovation technologies machine",
            price: "Consultation",
          },
        ],
      },
      {
        id: "signature-facials",
        title: "Signature Facials",
        depositNote:
          "No deposit is required for services $100 and under. A $10 Zelle deposit is required only for services over $100.",
        items: [
          {
            id: "signature-derma-express",
            name: "Derma Plane Express",
            detail: "30 min",
            price: "$65",
          },
          {
            id: "signature-glow",
            name: "Signature Glow",
            detail: "60 min",
            price: "$90",
          },
          {
            id: "signature-calm",
            name: "Calm & Restore",
            detail: "Sensitive skin, 60 min",
            price: "$110",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "signature-blemish",
            name: "Blemish Control",
            detail: "60 min",
            price: "$130",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "signature-age-rewind",
            name: "Age Rewind & Renew",
            detail: "60 min",
            price: "$135",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "signature-derma-deluxe",
            name: "Derma Plane Deluxe",
            detail: "60 min",
            price: "$145",
            deposit: "$10 Zelle deposit",
          },
        ],
      },
      {
        id: "advanced-facials",
        title: "Advanced Facials",
        depositNote:
          "A $10 Zelle deposit is required for these services over $100. These visits need more preparation and a reserved block.",
        items: [
          {
            id: "advanced-hydra-fusion",
            name: "Hydra Fusion",
            detail: "60 min",
            price: "$160",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "advanced-oxygen",
            name: "Oxygen Facial",
            detail: "60 min",
            price: "$175",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "advanced-hydra-luxe",
            name: "Hydra Fusion Luxe",
            detail: "90 min",
            price: "$225",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "advanced-collagen",
            name: "Collagen Boost Therapy",
            detail: "60 min",
            price: "$250",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "advanced-salmon",
            name: "Salmon DNA Therapy",
            detail: "75 min",
            price: "$400",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "advanced-plasma",
            name: "Youth Plasma Therapy",
            detail: "60 min",
            price: "$500",
            deposit: "$10 Zelle deposit",
          },
        ],
      },
    ],
  },
  {
    id: "laser",
    title: "Painless LPI Laser Hair Reduction",
    shortLabel: "Laser",
    summary: "Safe, comfortable LPI laser hair reduction. Book a free consultation.",
    groups: [
      {
        id: "laser-services",
        title: "Painless LPI Laser Hair Reduction",
        blurb:
          "Painless LPI laser hair reduction reduces unwanted hair growth with safe, comfortable LPI technology and long-lasting results. Packages of 6 sessions offer big savings. Several sessions are needed, depending on hormones and hair growth cycles. Book a free consultation. A $10 Zelle deposit is required only when the laser service is over $100.",
        items: [
          {
            id: "laser-consult",
            name: "Free consultation for all new clients",
            price: "Free",
          },
          {
            id: "laser-lip-chin",
            name: "Upper Lip / Chin",
            detail: "Package of 6: $300",
            price: "$60",
          },
          {
            id: "laser-underarms",
            name: "Underarms",
            detail: "Package of 6: $450",
            price: "$90",
          },
          {
            id: "laser-bikini",
            name: "Bikini Line",
            detail: "Package of 6: $600",
            price: "$120",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "laser-half-arms",
            name: "Half Arms",
            detail: "Package of 6: $750",
            price: "$150",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "laser-full-arms",
            name: "Full Arms",
            detail: "Package of 6: $1,200",
            price: "$250",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "laser-half-legs",
            name: "Half Legs",
            detail: "Package of 6: $1,000",
            price: "$200",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "laser-full-legs",
            name: "Full Legs",
            detail: "Package of 6: $1,800",
            price: "$350",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "laser-back-chest",
            name: "Back / Chest",
            detail: "Package of 6: $2,000",
            price: "$400",
            deposit: "$10 Zelle deposit",
          },
          {
            id: "laser-full-body",
            name: "Full Body",
            detail: "Package of 6: $5,500",
            price: "$1,200",
            deposit: "$10 Zelle deposit",
          },
        ],
      },
    ],
  },
  {
    id: "lashes",
    title: "Lashes",
    shortLabel: "Lashes",
    summary: "Strip, individual, classic, volume, and mega volume",
    groups: [
      {
        id: "lash-services",
        title: "Lashes",
        items: [
          { id: "lashes-strip", name: "Strip Eyelash", price: "$20" },
          { id: "lashes-individual", name: "Individual Lashes", price: "$50 & up" },
          { id: "lashes-classic", name: "Classic Extensions", price: "$110 & up", deposit: "$10 Zelle deposit" },
          { id: "lashes-volume", name: "Volume Lashes", price: "$130 & up", deposit: "$10 Zelle deposit" },
          { id: "lashes-mega", name: "Mega Volume Lashes", price: "$160 & up", deposit: "$10 Zelle deposit" },
        ],
      },
    ],
  },
  {
    id: "eyebrows",
    title: "Eyebrows",
    shortLabel: "Brows",
    summary: "Waxing, tinting, and permanent makeup",
    groups: [
      {
        id: "brow-services",
        title: "Eyebrows",
        items: [
          { id: "brows-wax", name: "Eyebrow Waxing", price: "$15" },
          { id: "brows-tint", name: "Eyebrow Tinting", price: "$25 & up" },
          {
            id: "brows-permanent",
            name: "Eyebrow Permanent Makeup",
            detail:
              "Microblading, or combination hairstrokes with shading. Includes mapping and repositioning the arches to fit your face. The first session is meant to last, so a return touch-up is not expected. Only if the brows change later: $120 & up at 4–6 weeks, or $150 after one year, depending on condition.",
            price: "$450–$800",
            deposit: "$10 Zelle deposit",
          },
        ],
      },
    ],
  },
  {
    id: "waxing",
    title: "Waxing",
    shortLabel: "Waxing",
    summary: "Lip, chin, underarm, legs, arms, bikini, and Brazilian",
    groups: [
      {
        id: "waxing-services",
        title: "Waxing",
        items: [
          { id: "waxing-lip", name: "Lip", price: "$10" },
          { id: "waxing-chin", name: "Chin", price: "$20 & up" },
          { id: "waxing-underarm", name: "Underarm", price: "$30 & up" },
          { id: "waxing-half-legs", name: "Half Legs", price: "$45" },
          { id: "waxing-whole-legs", name: "Whole Legs", price: "$65 & up" },
          { id: "waxing-full-arm", name: "Full Arm", price: "$40 & up" },
          { id: "waxing-bikini", name: "Bikini", price: "$40 & up" },
          { id: "waxing-brazilian", name: "Brazilian", price: "$65 & up" },
        ],
      },
    ],
  },
  {
    id: "kids",
    title: "Kids Menu",
    shortLabel: "Kids",
    summary: "Gentle manicures, pedicures, and polish changes",
    groups: [
      {
        id: "kids-services",
        title: "Kids Menu",
        items: [
          { id: "kids-polish-hands", name: "Polish Change, Hands", price: "$12" },
          { id: "kids-polish-feet", name: "Polish Change, Feet", price: "$18" },
          { id: "kids-manicure", name: "Manicure", price: "$15" },
          { id: "kids-gel-manicure", name: "Gel Manicure", price: "$25" },
          { id: "kids-pedicure", name: "Pedicure", price: "$25" },
          { id: "kids-gel-pedicure", name: "Gel Pedicure", price: "$35" },
        ],
      },
    ],
  },
];

export const PRODUCTS_CATEGORY = {
  id: "products",
  title: "Products",
  shortLabel: "Products",
  summary: "Authorized RIMAN skincare, with room to add more later",
} as const;

export const PRODUCTS: Product[] = [
  {
    id: "two-phase-oil-mist",
    name: "Two Phase Oil Mist",
    detail:
      "Provides a protective layer of moisture, balances skin lipids, absorbs quickly, and helps improve skin radiance.",
    href: SALON.rimanStore,
    featured: true,
  },
];

export const LASER_HAIR_NOTICE =
  "Laser hair reduction gradually reduces unwanted hair growth. It usually takes multiple sessions, depending on how much hair you have, how thick it is, your hormones, and your hair growth cycles. Results vary from person to person, and no treatment outcome is guaranteed 100%. One visit does not remove hair instantly or permanently.";

export const BOOKING_CONSENT_TEXT =
  "I accept CT Nails & Spa's Terms & Conditions and consent that individual results vary, no service or treatment outcome is guaranteed 100%, and laser hair reduction requires multiple sessions depending on hair amount, hormones, and individual growth cycles.";

export const BOOKING_DEPOSIT_SHORT =
  "No deposit is required for nail services or services $100 and under. A $10 Zelle deposit is required only for high-priced services over $100.";

export const BOOKING_DEPOSIT_INSTRUCTIONS =
  "No deposit is required for nail services or services $100 and under. For a high-priced service over $100, send a $10 deposit by Zelle to tonyspa5050@gmail.com or https://www.myspa.care/pay and put your name and appointment date in the memo. The $10 deposit is taken off the bill on the day of service.";

export const POLICY_POINTS = [
  "This request does not charge your card. No deposit is required for nail services or services $100 and under.",
  "A $10 Zelle deposit is required only for high-priced services over $100. Send it to tonyspa5050@gmail.com or https://www.myspa.care/pay and put your name and appointment date in the memo. The $10 deposit is taken off the bill on the day of service.",
  "Nail services, and any other service priced $100 or under, do not need a deposit for now.",
  "A deposit stands for the time we hold and may lose if we cannot refill it. It is not a punishment, and we do not add a fee on top.",
  "Cancel or move your visit at least 24 hours ahead: we refund the deposit, or move it to a new time if you prefer.",
  "Cancel with less than 24 hours, or miss the visit: we may keep the deposit, and only up to the value of the time we held and could not rebook. If no deposit was paid, we do not create a new charge.",
  "If we cancel your visit, we refund any deposit in full.",
  "Online prices are general estimates only and subject to change. The final price may be lower or higher depending on nail, hair, and skin condition during an in-person consultation with our esthetician.",
] as const;

export function allServices(): ServiceItem[] {
  return CATEGORIES.flatMap((category) => category.groups.flatMap((group) => group.items));
}

export function findService(id: string): ServiceItem | undefined {
  return allServices().find((item) => item.id === id);
}

export function categoryById(id: string): Category | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

/** One duration per bookable service, in minutes. */
export const SERVICE_DURATION_MINUTES: Record<string, number> = {
  "manicures-regular": 30,
  "manicures-signature": 45,
  "manicures-phoenix": 45,
  "pedicures-basic": 30,
  "pedicures-deluxe": 45,
  "pedicures-ultimate": 45,
  "pedicures-collagen": 45,
  "pedicures-volcano": 45,
  "pedicures-phoenix-jelly": 60,
  "pedicures-gel-addon": 15,
  "enhancements-acrylic-full": 60,
  "enhancements-acrylic-fill": 60,
  "enhancements-acrylic-gel-full": 60,
  "enhancements-acrylic-gel-fill": 60,
  "enhancements-gelx-full": 60,
  "enhancements-gelx-fill": 60,
  "enhancements-builder-fill": 60,
  "enhancements-powder-full": 60,
  "enhancements-powder-fill": 60,
  "enhancements-gel-color": 45,
  "enhancements-pink-white-full": 60,
  "enhancements-pink-white-fill": 60,
  "enhancements-ombre": 60,
  "enhancements-sns": 60,
  "enhancements-french": 30,
  "enhancements-gel-change": 30,
  "nail-care-shape": 15,
  "nail-care-repair": 30,
  "nail-care-design": 30,
  "nail-care-paraffin": 15,
  "nail-care-polish-hands": 15,
  "nail-care-polish-feet": 15,
  "skincare-m6-analysis": 55,
  "signature-derma-express": 30,
  "signature-glow": 60,
  "signature-calm": 60,
  "signature-blemish": 60,
  "signature-age-rewind": 60,
  "signature-derma-deluxe": 60,
  "advanced-hydra-fusion": 60,
  "advanced-oxygen": 60,
  "advanced-hydra-luxe": 90,
  "advanced-collagen": 60,
  "advanced-salmon": 75,
  "advanced-plasma": 60,
  "laser-consult": 30,
  "laser-lip-chin": 15,
  "laser-underarms": 15,
  "laser-bikini": 20,
  "laser-half-arms": 20,
  "laser-full-arms": 30,
  "laser-half-legs": 30,
  "laser-full-legs": 45,
  "laser-back-chest": 30,
  "laser-full-body": 90,
  "lashes-strip": 30,
  "lashes-individual": 60,
  "lashes-classic": 90,
  "lashes-volume": 120,
  "lashes-mega": 150,
  "brows-wax": 15,
  "brows-tint": 30,
  "brows-permanent": 120,
  "waxing-lip": 15,
  "waxing-chin": 15,
  "waxing-underarm": 20,
  "waxing-half-legs": 30,
  "waxing-whole-legs": 45,
  "waxing-full-arm": 30,
  "waxing-bikini": 30,
  "waxing-brazilian": 30,
  "kids-polish-hands": 15,
  "kids-polish-feet": 15,
  "kids-manicure": 30,
  "kids-gel-manicure": 45,
  "kids-pedicure": 30,
  "kids-gel-pedicure": 45,
};

export const DEFAULT_BOOKING_MINUTES = 30;

export function durationForService(id: string) {
  return SERVICE_DURATION_MINUTES[id] ?? DEFAULT_BOOKING_MINUTES;
}

export function bookingDurationMinutes(selected: { id: string }[]) {
  if (!selected.length) return DEFAULT_BOOKING_MINUTES;
  return selected.reduce((total, item) => total + durationForService(item.id), 0);
}
