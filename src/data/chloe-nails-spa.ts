export type ChloeService = {
  id: string;
  name: string;
  price: string;
};

export type ChloeMenuCategory = {
  id: string;
  title: string;
  note?: string;
  items: ChloeService[];
};

export const CHLOE_SALON = {
  name: "Chloe Nails & Spa",
  shortName: "Chloe Nails",
  locationLabel: "Location 1 — Dartmouth, MA",
  address: "25 Faunce Corner Rd North, Dartmouth, MA 02747",
  phoneDisplay: "774-325-8692",
  phoneTel: "+17743258692",
  maps: "https://maps.google.com/?q=25+Faunce+Corner+Rd+North+Dartmouth+MA+02747",
  timezone: "America/New_York",
  hiring: "Now Hiring: Nail Tech & Esthetician",
  priceNote: "Prices are subject to change without prior notice.",
  slug: "chloe-nails-spa",
  menuPath: "/preview/chloe-nails-spa",
  bookPath: "/preview/chloe-nails-spa/book",
} as const;

export const CHLOE_MENU: ChloeMenuCategory[] = [
  {
    id: "manicure",
    title: "Manicure",
    items: [
      { id: "basic-manicure", name: "Basic Manicure", price: "$25+" },
      { id: "spa-manicure", name: "Spa Manicure", price: "$40+" },
      { id: "shellac-gel-manicure", name: "Shellac / Gel Manicure", price: "$40+" },
    ],
  },
  {
    id: "nail-enhancement",
    title: "Nail Enhancement",
    note: "Dipping Ombre / French — Additional $15",
    items: [
      { id: "acrylic-full-set", name: "Acrylic Full Set", price: "$45+" },
      { id: "acrylic-refill", name: "Acrylic Refill", price: "$35+" },
      { id: "gel-powder-full-set", name: "Gel Powder Full Set", price: "$48+" },
      { id: "gel-powder-refill", name: "Gel Powder Refill", price: "$38+" },
      { id: "uv-gel-full-set", name: "UV Gel Full Set", price: "$65+" },
      { id: "uv-gel-refill", name: "UV Gel Refill", price: "$55+" },
      { id: "pink-white-full-set", name: "Pink & White Full Set", price: "$73+" },
      { id: "pink-white-refill", name: "Pink & White Refill", price: "$63+" },
      { id: "pink-refill", name: "Pink Refill", price: "$40+" },
      { id: "soft-gel-x-full-set", name: "Soft Gel-X Full Set", price: "$76+" },
      { id: "dipping-natural-nails", name: "Dipping Natural Nails", price: "$50+" },
      { id: "dipping-full-set", name: "Dipping Full Set", price: "Ask salon" },
      { id: "builder-gel", name: "Builder Gel", price: "$55+" },
    ],
  },
  {
    id: "kids",
    title: "Kids' Services (Ages 10 and Under)",
    note: "Gel Polish on Kids will reflect that of an adult",
    items: [
      { id: "kids-manicure", name: "Kids Manicure", price: "$17+" },
      { id: "kids-pedicure", name: "Kids Pedicure", price: "$27+" },
    ],
  },
  {
    id: "pedicures",
    title: "Pedicures",
    items: [
      { id: "basic-pedicure", name: "Basic Pedicure", price: "$40+" },
      { id: "herbal-organic-spa-pedicure", name: "Herbal Organic Spa Pedicure", price: "Ask salon" },
      { id: "organic-pearl-spa-pedicure", name: "Organic Pearl Spa Pedicure", price: "$60+" },
      { id: "jelly-deluxe-spa-pedicure", name: "Jelly Deluxe Spa Pedicure", price: "$70+" },
    ],
  },
  {
    id: "color-changes",
    title: "Color Changes",
    items: [
      { id: "finger-nail-polish", name: "Finger Nail Polish", price: "$13+" },
      { id: "toenails-polish", name: "Toenails Polish", price: "$18+" },
      { id: "toenails-gel-polish-change", name: "Toenails Gel Polish Change", price: "$35+" },
      { id: "finger-gel-polish", name: "Finger Gel Polish", price: "$26+" },
      { id: "acrylic-nail-gel-polish-change", name: "Acrylic Nail Gel Polish Change", price: "$35+" },
    ],
  },
  {
    id: "additional-services",
    title: "Additional Services",
    note: "Additional Massage (Hands or Feet) $2 / min",
    items: [
      {
        id: "shaping-additional",
        name: "Shaping - Additional (Almond, Ballerina, Coffin, Stiletto)",
        price: "$5+",
      },
      { id: "hand-paraffin", name: "Hand Paraffin Treatment", price: "$15+" },
      { id: "feet-paraffin", name: "Feet Paraffin Treatment", price: "$18+" },
      { id: "french-design-additional", name: "French Design Additional", price: "$5+" },
      { id: "nail-art", name: "Nail Art", price: "$5+" },
      { id: "repair", name: "Repair", price: "$5+" },
      { id: "artificial-nail-removal", name: "Artificial Nail Removal", price: "$17" },
      { id: "gel-polish-removal", name: "Gel Polish Removal", price: "$12+" },
    ],
  },
  {
    id: "waxing",
    title: "Waxing",
    items: [
      { id: "wax-eyebrows", name: "Eyebrows", price: "$15" },
      { id: "wax-lip", name: "Lip", price: "$10" },
      { id: "wax-chin", name: "Chin", price: "$15" },
      { id: "wax-face", name: "Face", price: "$35" },
      { id: "wax-under-arm", name: "Under Arm", price: "Ask salon" },
      { id: "wax-full-legs", name: "Full Legs", price: "$70" },
      { id: "wax-half-legs", name: "Half Legs", price: "$40" },
      { id: "wax-full-arm", name: "Full Arm", price: "Ask salon" },
      { id: "wax-half-arm", name: "Half Arm", price: "$35" },
      { id: "wax-back", name: "Back Wax", price: "$60" },
      { id: "wax-bikini", name: "Bikini Wax", price: "$40" },
      { id: "wax-brazilian", name: "Brazilian Wax", price: "$65" },
    ],
  },
  {
    id: "facials",
    title: "Facials",
    items: [
      { id: "express-facial", name: "Express Facial", price: "$43+" },
      { id: "european-facial", name: "European Facial", price: "$73+" },
      { id: "back-facial", name: "Back Facial", price: "$70+" },
    ],
  },
];

export function allChloeServices(): ChloeService[] {
  return CHLOE_MENU.flatMap((category) => category.items);
}

export function findChloeService(id: string): ChloeService | undefined {
  return allChloeServices().find((item) => item.id === id);
}

export function chloeServiceLabel(service: ChloeService) {
  return `${service.name} · ${service.price}`;
}
