/* Crypto-wallet brand marks. Brand colours belong to the logos, not the Whisly theme. */
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";
import type { CryptoNetwork } from "@/lib/plans";

const LTR = { direction: "ltr", unicodeBidi: "isolate" } as const;
const WORD = "Arial, Helvetica, sans-serif";

export function BinanceMark({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 104 26" className={cn("h-5 w-auto", className)} role="img" aria-label="Binance" style={LTR}>
      <g fill="#F0B90B" transform="translate(0 1)">
        <path d="M12 1.6 15.2 4.8 12 8 8.8 4.8Z" />
        <path d="M12 16 15.2 19.2 12 22.4 8.8 19.2Z" />
        <path d="M4.8 8.8 8 12 4.8 15.2 1.6 12Z" />
        <path d="M19.2 8.8 22.4 12 19.2 15.2 16 12Z" />
        <path d="M12 9.6 14.4 12 12 14.4 9.6 12Z" />
      </g>
      <text x="30" y="19.5" fill="currentColor" fontFamily={WORD} fontWeight="700" fontSize="18">Binance</text>
    </svg>
  );
}

export function TrustWalletMark({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 131 26" className={cn("h-5 w-auto", className)} role="img" aria-label="Trust Wallet" style={LTR}>
      <defs>
        <linearGradient id="whisly-trustwallet-shield" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0500FF" />
          <stop offset="1" stopColor="#777CFF" />
        </linearGradient>
      </defs>
      <path fill="url(#whisly-trustwallet-shield)" d="M5.2 2.4h13.6a1.6 1.6 0 0 1 1.6 1.6v8.2c0 5-3.6 9-8.4 12.3-4.8-3.3-8.4-7.3-8.4-12.3V4a1.6 1.6 0 0 1 1.6-1.6Z" />
      <path fill="#fff" d="M7.7 7.6h8.6a1.3 1.3 0 0 1 0 2.6H7.7a1.3 1.3 0 0 1 0-2.6Z" />
      <path fill="#fff" d="M10.7 9.5h2.6a1.3 1.3 0 0 1 1.3 1.3v6.4a1.3 1.3 0 0 1-2.6 0v-6.4h-1.3Z" />
      <text x="30" y="19.5" fill="currentColor" fontFamily={WORD} fontWeight="700" fontSize="17">Trust Wallet</text>
    </svg>
  );
}

export function CryptoWalletMark({ network, className }: { network: CryptoNetwork; className?: string | undefined }) {
  return network === "btc" ? <TrustWalletMark className={className} /> : <BinanceMark className={className} />;
}

export const PAYMENT_PARTNERS = ["binance", "trustwallet"] as const;
export type PaymentPartner = (typeof PAYMENT_PARTNERS)[number];

const PARTNER_MARKS: Record<PaymentPartner, (p: { className?: string | undefined }) => ReactElement> = {
  binance: BinanceMark,
  trustwallet: TrustWalletMark,
};

export function PaymentMarksRow({ className, label }: { className?: string | undefined; label?: string | undefined }) {
  return (
    <div dir="ltr" aria-label={label} className={cn("mx-auto grid w-full max-w-md grid-cols-2 gap-3", className)}>
      {PAYMENT_PARTNERS.map((id) => {
        const Mark = PARTNER_MARKS[id];
        return (
          <span key={id} className="flex h-18 items-center justify-center rounded-2xl border border-border bg-card px-4 text-foreground shadow-soft">
            <Mark className="h-8" />
          </span>
        );
      })}
    </div>
  );
}
