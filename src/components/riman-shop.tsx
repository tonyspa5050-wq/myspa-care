import type { ReactNode } from "react";
import { SALON } from "@/data/salon";

export const RIMAN_SHOP_LINE = "Shop the Korean skincare we use at CT Nails & Spa.";

export function RimanLink({
  children = "RIMAN",
  className = "font-medium text-wine underline-offset-4 hover:underline",
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={SALON.rimanStore}
      target="_blank"
      rel="noopener sponsored"
      className={className}
    >
      {children}
    </a>
  );
}

export function ShopRimanButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={SALON.rimanStore}
      target="_blank"
      rel="noopener sponsored"
      className={`inline-flex min-h-12 items-center justify-center rounded-full bg-wine px-5 text-sm font-medium text-on-wine ${className}`}
    >
      Shop RIMAN
    </a>
  );
}

export function ShopRimanNote({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <ShopRimanButton />
      <p className="mt-2 text-sm leading-relaxed text-muted">{RIMAN_SHOP_LINE}</p>
    </div>
  );
}
