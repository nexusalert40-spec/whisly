/* Official brand wordmarks; brand colors are part of the logos, not app theme. */
export function PayPalMark({ className = "h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 101 26" className={className} role="img" aria-label="PayPal">
      <text x="0" y="20" fontFamily="Verdana, Arial, sans-serif" fontWeight="700" fontStyle="italic" fontSize="21">
        <tspan fill="#003087">Pay</tspan>
        <tspan fill="#009CDE">Pal</tspan>
      </text>
    </svg>
  );
}

export function GooglePayMark({ className = "h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 26" className={className} role="img" aria-label="Google Pay">
      <text x="0" y="20" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="21">
        <tspan fill="#4285F4">G</tspan>
        <tspan fill="#5F6368" fontWeight="500"> Pay</tspan>
      </text>
    </svg>
  );
}
