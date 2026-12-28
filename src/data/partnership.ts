export const PARTNER_BRAND = "mySpa.care";
export const PARTNER_FOOTER_BLURB =
  "Connecting clients, partner salons, spas, med spas, and wellness centers, and licensed beauty professionals.";

export const PARTNER_AUDIENCE = "salons, spas, med spas, and wellness centers";

export const BUSINESS_TYPES = [
  "Nail salon",
  "Beauty/hair salon",
  "Day spa",
  "Med spa / aesthetics",
  "Wellness center (IV infusion, etc.)",
  "Other",
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const PARTNERSHIP_MEDICAL_RESPONSIBILITY =
  "Partners offering medical or injectable services (such as Botox or IV infusion) are solely responsible for holding all required licenses, medical supervision, and compliance with state law, and mySpa.care does not provide or verify medical services.";

export const PARTNER_PAGE_PATH = "/partners";
export const PARTNER_TERMS_PATH = "/partners/terms";
export const PARTNER_API_PATH = "/api/partner";

export const PARTNER_SUCCESS_MESSAGE =
  "Thank you! mySpa.care received your partner application and will contact you soon.";

export const PARTNER_CHECKBOX_INFO =
  "I confirm the information I provided is correct and I am responsible for it.";

export const PARTNER_CHECKBOX_TERMS =
  "I accept the mySpa.care Partnership Terms & Policy, including the Founding Partner fee of $12/month or $120/year PER LOCATION for marketing and networking. Full payment of the chosen plan must be paid in full by Zelle before the partnership is activated. No partial payments.";

export const PARTNER_CHECKBOX_WORKMANSHIP =
  "I understand mySpa.care does not guarantee my workmanship. My business is fully responsible for the quality of our work, our services, and our professional conduct with every client referred to us.";

export const PARTNER_CHECKBOX_NO_GUARANTEE =
  "I understand mySpa.care gives my business access to its network and will do its best to promote my business, but does not guarantee any number of clients or bookings. Results depend on my own service, sanitation, atmosphere, customer service, and communication.";

export const PARTNERSHIP_NO_GUARANTEE_TITLE = "Network Access & No Guarantee of Clients";

export const PARTNERSHIP_NO_GUARANTEE_FULL =
  "By joining, your business is given access to use the mySpa.care network. mySpa.care acts as a liaison to support and grow our partnership. We will do our best to promote your business name locally, in your city, and across your state. However, mySpa.care does not guarantee any number of clients, bookings, or income, and does not guarantee that clients will be sent to you every day. Results depend on your own performance at your location. Clients may choose not to return to a business for reasons such as poor sanitation, failure to sterilize tools, an unclean or unpleasant atmosphere or environment, poor quality of work, poor customer service, or poor communication. These are the partner's responsibility and are not the fault of mySpa.care.";

export const PARTNERSHIP_NO_GUARANTEE_SUMMARY =
  "mySpa.care gives your business access to its network and will do its best to promote your business locally. mySpa.care does not guarantee any number of clients, bookings, or income. Results depend on your own service, sanitation, atmosphere, customer service, and communication.";

export const PARTNERSHIP_TOOLS_SENTENCE =
  "mySpa.care also provides convenient tools, such as online booking, reservations, and calendar scheduling, to help partners communicate with their clients.";

export const PARTNER_BENEFITS = [
  "Access to the mySpa.care network and promotion of your business name locally, in your city, and across your state.",
  "Easy online booking and reservations for your clients.",
  "A calendar to keep your appointments organized.",
  "Smooth, clear communication with your clients about their bookings.",
  "Connection to licensed beauty professionals when you need to hire.",
] as const;

export const HIRE_INTENTS = ["yes", "no", "maybe"] as const;
export type HireIntent = (typeof HIRE_INTENTS)[number];

export const HIRE_ROLES = [
  { id: "nail-tech", label: "Nail tech" },
  { id: "esthetician", label: "Esthetician" },
  { id: "general-helper", label: "General helper" },
  { id: "other", label: "Other" },
] as const;

export type HireRoleId = (typeof HIRE_ROLES)[number]["id"];

export const PARTNERSHIP_FEE_LABEL =
  "Founding Partner rate: $12/month per location, or $120/year per location (two months free).";

export const PARTNERSHIP_FEE_NOTE =
  "Each salon location is billed separately. Example: 3 locations = $36/month or $360/year.";

export const PARTNERSHIP_FEE_PER_LOCATION =
  "The fee applies to each business location. Owners with more than one location pay the Founding Partner rate for each location.";

export const PARTNERSHIP_NO_CHARGE =
  "Signing up on this form does not charge a card.";

export const PARTNERSHIP_ZELLE_PAYMENT =
  "Full payment of the chosen plan ($12/month per location for the month, or $120/year per location for the year) must be paid in full by Zelle to tonyspa5050@gmail.com, with the business name in the memo, before the partnership is activated. No partial payments.";

export const PARTNERSHIP_FOUNDING_RATE_LOCK =
  "Founding Partners keep this rate as long as their membership stays active, even if prices go up later for new partners.";

export const PARTNERSHIP_TERMS_POINTS = [
  "mySpa.care runs a partner program for salons, spas, med spas, and wellness centers. Partners may receive local client referrals, marketing and networking support, and later help hiring licensed beauty and wellness professionals.",
  PARTNERSHIP_MEDICAL_RESPONSIBILITY,
  PARTNERSHIP_FEE_LABEL,
  PARTNERSHIP_FEE_PER_LOCATION,
  PARTNERSHIP_FOUNDING_RATE_LOCK,
  PARTNERSHIP_NO_CHARGE,
  PARTNERSHIP_ZELLE_PAYMENT,
  "You are responsible for the information you submit. Please make sure your business name, owner name, contact details, and other answers are correct.",
  "mySpa.care does not guarantee a partner's workmanship. Each partner business must warrant the quality of its own work and its work ethics.",
  "Your business is fully responsible for the quality of your work, your services, and your professional conduct with every client referred to you.",
  "mySpa.care may decline or end a partnership if the information provided is incomplete or inaccurate, or if the partnership is not a good fit.",
  "mySpa.care will contact you using the phone number or email you provide. This form does not create a client booking and does not take a card payment.",
] as const;
