import { createFileRoute } from "@tanstack/react-router";
import { SALON } from "@/data/salon";

export const Route = createFileRoute("/pay-print")({
  component: PayPrintPage,
  head: () => ({
    meta: [{ title: `Print Zelle QR · ${SALON.name}` }],
  }),
});

function PayPrintPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center bg-white px-6 py-10 text-center text-ink">
      <img
        src="/zelle-pay-qr.png"
        alt="Printable QR code. Scan to pay with Zelle - CT Nails & Spa"
        width={720}
        height={840}
        className="h-auto w-full max-w-[720px]"
      />
      <p className="mt-6 text-lg">Scan to pay with Zelle - CT Nails & Spa</p>
      <button
        type="button"
        onClick={() => window.print()}
        className="mt-6 inline-flex min-h-12 items-center rounded-full bg-wine px-5 font-medium text-on-wine print:hidden"
      >
        Print
      </button>
    </main>
  );
}
