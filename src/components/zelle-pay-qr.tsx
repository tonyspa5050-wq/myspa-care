export function ZellePayQr({ className = "" }: { className?: string }) {
  return (
    <figure className={`mt-4 ${className}`}>
      <a href="/pay" className="inline-block">
        <img
          src="/zelle-pay-qr.png"
          alt="QR code that opens the Pay with Zelle page"
          width={220}
          height={257}
          className="h-auto w-[220px] rounded-xl bg-paper ring-1 ring-line"
        />
      </a>
      <figcaption className="mt-2 text-sm leading-relaxed text-ink">
        Scan with your phone camera to pay
      </figcaption>
    </figure>
  );
}
