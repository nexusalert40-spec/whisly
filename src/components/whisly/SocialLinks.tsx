export const OFFICIAL_SOCIAL_LINKS = [
  { name: "X", href: "https://x.com/SeyyidAhme41489", path: "M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.3l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" },
  { name: "Facebook", href: "https://www.facebook.com/share/1CP9vw9zDj/", path: "M14 8V6c0-.9.6-1 1-1h3V1h-4c-3.3 0-4 2.5-4 4v3H7v4h3v11h4V12h3.5l.5-4h-4Z" },
  { name: "TikTok", href: "https://www.tiktok.com/@whisly11", path: "M16.6 1h-3.7v14.6a3.1 3.1 0 1 1-2.2-3V8.8a6.9 6.9 0 1 0 5.9 6.8V8.2a8.9 8.9 0 0 0 5 1.6V6.1a5.1 5.1 0 0 1-5-5.1Z" },
  { name: "YouTube", href: "https://youtube.com/@whisly.online", path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/whisly-platform-ab340544b", path: "M20.4 20.4h-3.6v-5.6c0-1.3 0-3.1-1.9-3.1s-2.2 1.5-2.2 3v5.7H9.1V9h3.5v1.6h.1c.5-.9 1.7-1.9 3.4-1.9 3.7 0 4.4 2.4 4.4 5.6v6.1ZM5.4 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2ZM7.2 20.4H3.6V9h3.6v11.4Z" },
] as const;

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {OFFICIAL_SOCIAL_LINKS.map((link) => (
        <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Whisly on ${link.name}`}
          className="grid size-11 place-items-center rounded-full border border-border bg-card text-foreground transition hover:bg-gradient-brand hover:text-primary-foreground">
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><path d={link.path} /></svg>
        </a>
      ))}
    </div>
  );
}
