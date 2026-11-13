/* Payment-provider brand colors are intrinsic to the marks, not app theme tokens. */
export function StripeMark({ className = "h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 26" className={className} role="img" aria-label="Stripe">
      <text x="1" y="21" fill="#635BFF" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="24">stripe</text>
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
