import { useId } from "react";
import { cn } from "@/lib/utils";

/** Fluid Whisly mark: two soft, overlapping sound ribbons inside a rounded tile. */
export function LogoMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 48 48" className={cn("h-10 w-auto", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7653C8" />
          <stop offset="0.5" stopColor="#E84B83" />
          <stop offset="1" stopColor="#F47B45" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill={`url(#g${id})`} />
      <path
        d="M9 25c3.5 0 3.5-9 7-9s3.5 16 7 16 3.5-16 7-16 3.5 9 7 9h2"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <animate attributeName="stroke-dasharray" values="0 80;80 0;80 0" dur="2.4s" repeatCount="1" fill="freeze" />
      </path>
      <path
        d="M9 25c3.5 0 3.5-5 7-5s3.5 8 7 8 3.5-8 7-8 3.5 5 7 5h2"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeOpacity="0.45"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ className, size = "md" }: { className?: string; size?: "sm" | "md" }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={size === "sm" ? "h-8" : "h-9"} />
      <span
        className={cn(
          "font-light tracking-[0.02em] text-foreground",
          size === "sm" ? "text-[1.6rem]" : "text-[1.85rem]",
        )}
      >
        whisly
      </span>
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
