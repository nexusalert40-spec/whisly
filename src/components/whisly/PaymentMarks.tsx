/* Payment-provider brand marks, drawn as inline SVG so they render at any size
   without shipping image files. Brand colours here belong to the logos
   themselves, not to the Whisly theme. */
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";
import type { CryptoNetwork } from "@/lib/plans";
import googlePayMark from "@/assets/google-pay-mark-official.svg";

const LTR = { direction: "ltr", unicodeBidi: "isolate" } as const;
const WORD = "Arial, Helvetica, sans-serif";

export function StripeMark({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 80 26" className={cn("h-5 w-auto", className)} role="img" aria-label="Stripe" style={LTR}>
      <path
        fill="#635BFF"
        transform="translate(-1.5 0.5)"
        d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.835.683-1.305 1.8-1.305 2.288 0 4.576.864 6.488 2.063l.806-5.656C18.053.958 15.488 0 11.972 0 9.044 0 6.912.908 5.51 2.403 4.07 3.898 3.39 5.94 3.39 8.449c0 3.962 1.884 6.09 5.655 7.438 2.828 1.007 3.793 1.713 3.793 2.802 0 .907-.772 1.424-2.13 1.424-1.744 0-4.414-.771-6.818-2.332l-.806 5.655C5.44 24.157 8.429 25 11.525 25c3.029 0 5.123-.908 6.564-2.403 1.424-1.495 2.102-3.536 2.102-6.067 0-3.962-1.92-6.09-5.655-7.438"
      />
      <text x="23" y="20" fill="#635BFF" fontFamily={WORD} fontWeight="700" fontSize="20">
        stripe
      </text>
    </svg>
  );
}

export function PayoneerMark({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 116 26" className={cn("h-5 w-auto", className)} role="img" aria-label="Payoneer" style={LTR}>
      <path d="M2.6 20C7.6 6 19 2 28 7.4" fill="none" stroke="#FF4800" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M9.4 22.4c3-8.4 9.8-12.6 17.6-12" fill="none" stroke="#FF4800" strokeOpacity="0.45" strokeWidth="2.6" strokeLinecap="round" />
      <text x="32" y="19.5" fill="currentColor" fontFamily={WORD} fontWeight="700" fontSize="18">
        payoneer
      </text>
    </svg>
  );
}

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
      <text x="30" y="19.5" fill="currentColor" fontFamily={WORD} fontWeight="700" fontSize="18">
        Binance
      </text>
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
      <path
        fill="url(#whisly-trustwallet-shield)"
        d="M5.2 2.4h13.6a1.6 1.6 0 0 1 1.6 1.6v8.2c0 5-3.6 9-8.4 12.3-4.8-3.3-8.4-7.3-8.4-12.3V4a1.6 1.6 0 0 1 1.6-1.6Z"
      />
      <path fill="#fff" d="M7.7 7.6h8.6a1.3 1.3 0 0 1 0 2.6H7.7a1.3 1.3 0 0 1 0-2.6Z" />
      <path fill="#fff" d="M10.7 9.5h2.6a1.3 1.3 0 0 1 1.3 1.3v6.4a1.3 1.3 0 0 1-2.6 0v-6.4h-1.3Z" />
      <text x="30" y="19.5" fill="currentColor" fontFamily={WORD} fontWeight="700" fontSize="17">
        Trust Wallet
      </text>
    </svg>
  );
}

/** The mark that matches a crypto wallet row (Binance for ETH, Trust Wallet for BTC). */
export function CryptoWalletMark({ network, className }: { network: CryptoNetwork; className?: string | undefined }) {
  return network === "btc" ? <TrustWalletMark className={className} /> : <BinanceMark className={className} />;
}

export function GooglePayMark({ className }: { className?: string | undefined }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2" role="img" aria-label="Google Pay TEST" style={LTR}>
      <img src={googlePayMark} alt="" className={cn("h-10 w-auto shrink-0", className)} />
      <span aria-hidden="true" className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold tracking-wide text-foreground">TEST</span>
    </span>
  );
}

/** Payment providers Whisly shows, with Google Pay explicitly marked TEST. */
export const PAYMENT_PARTNERS = ["stripe", "googlepay", "payoneer", "binance", "trustwallet"] as const;
export type PaymentPartner = (typeof PAYMENT_PARTNERS)[number];

const PARTNER_MARKS: Record<PaymentPartner, (p: { className?: string | undefined }) => ReactElement> = {
  stripe: StripeMark,
  googlepay: GooglePayMark,
  payoneer: PayoneerMark,
  binance: BinanceMark,
  trustwallet: TrustWalletMark,
};

/** Supported payment marks shown together; Google Pay is always labelled TEST. */
export function PaymentMarksRow({ className, label }: { className?: string | undefined; label?: string | undefined }) {
  return (
    <div dir="ltr" aria-label={label} className={cn("grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-3 mx-auto", className)}>
      {PAYMENT_PARTNERS.map((id) => {
        const Mark = PARTNER_MARKS[id];
        return (
          <span key={id} className="flex h-16 items-center justify-center rounded-2xl border border-border bg-card px-4 text-foreground shadow-soft transition-transform hover:-translate-y-0.5">
            <Mark className={id === "googlepay" ? "h-14" : "h-8"} />
          </span>
        );
      })}
    </div>
  );
}
