/* Payment-provider brand colors are intrinsic to the marks, not app theme tokens. */
export function StripeMark({ className = "h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 26" className={className} role="img" aria-label="Stripe">
      <text x="1" y="21" fill="#635BFF" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="24">stripe</text>
    </svg>
  );
}

export function BinanceMark({ className = "h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 116 26" style={{ direction: "ltr", unicodeBidi: "isolate" }} className={className} role="img" aria-label="Binance">
      <g fill="#F0B90B" transform="translate(1 1)">
        <path d="m12 0 4 4-4 4-4-4 4-4Zm0 16 4 4-4 4-4-4 4-4ZM4 8l4 4-4 4-4-4 4-4Zm16 0 4 4-4 4-4-4 4-4Z" />
        <path d="m12 8 4 4-4 4-4-4 4-4Z" />
      </g>
      <text x="31" y="20" fill="currentColor" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="18">Binance</text>
    </svg>
  );
}

export function PayoneerMark({ className = "h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 104 26" className={className} role="img" aria-label="Payoneer">
      <path d="M2 19C8 4 20 2 29 8" fill="none" stroke="#FF4800" strokeWidth="4" strokeLinecap="round" />
      <text x="27" y="20" fill="#26212B" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="18">payoneer</text>
    </svg>
  );
}
