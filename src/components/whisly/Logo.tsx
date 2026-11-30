import { useId } from "react";
import { cn } from "@/lib/utils";

/** Official Whisly icon: flowing white W on a coral → muted pink → purple rounded tile. Mirrors /favicon.svg. */
export function LogoMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 48 48" className={cn("h-10 w-auto", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EE8A6A" />
          <stop offset="0.5" stopColor="#D9668F" />
          <stop offset="1" stopColor="#7A5BB8" />
        </linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="11" fill={`url(#g${id})`} />
      <rect width="48" height="48" rx="11" fill={`url(#h${id})`} />
      <path
        d="M11.5 15.5c1.6 7 3.3 17 6.3 17 2.6 0 3.6-10.5 6.2-10.5s3.6 10.5 6.2 10.5c3 0 4.7-10 6.3-17"
        fill="none"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Icon + lowercase "whisly" wordmark. `stacked` puts the name under the icon (mobile splash/sign-in). */
export function Logo({
  className,
  size = "md",
  stacked = false,
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
  stacked?: boolean;
}) {
  const mark = { sm: "h-8", md: "h-9", lg: "h-20" }[size];
  const text = { sm: "text-[1.6rem]", md: "text-[1.85rem]", lg: "text-5xl" }[size];
  return (
    <div className={cn("flex items-center", stacked ? "flex-col gap-3" : "gap-2.5", className)}>
      <LogoMark className={mark} />
      <span className={cn("font-light leading-none tracking-[0.01em] text-foreground", text)}>whisly</span>
    </div>
  );
}

/** Soft waves at the bottom of auth screens. */
export function WaveFooter() {
  return (
    <svg
      viewBox="0 0 400 120"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full"
      aria-hidden="true"
    >
      <path d="M0 40 C120 20 200 120 400 70 L400 120 L0 120 Z" fill="var(--accent)" />
      <path d="M0 60 C90 50 150 110 190 120 L0 120 Z" fill="var(--wave)" />
      <path d="M200 110 C280 110 330 60 400 40" stroke="var(--wave)" fill="none" strokeWidth="1.5" />
    </svg>
  );
}
