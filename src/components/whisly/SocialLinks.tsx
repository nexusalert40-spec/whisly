const LINKS = [
  { name: "X", href: "https://x.com/SeyyidAhme41489", path: "M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.3l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" },
  { name: "Facebook", href: "https://www.facebook.com/share/1CP9vw9zDj/", path: "M14 8V6c0-.9.6-1 1-1h3V1h-4c-3.3 0-4 2.5-4 4v3H7v4h3v11h4V12h3.5l.5-4h-4Z" },
  { name: "TikTok", href: "https://www.tiktok.com/@whisly11", path: "M16.6 1h-3.7v14.6a3.1 3.1 0 1 1-2.2-3V8.8a6.9 6.9 0 1 0 5.9 6.8V8.2a8.9 8.9 0 0 0 5 1.6V6.1a5.1 5.1 0 0 1-5-5.1Z" },
];

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex gap-3 ${className}`}>
      {LINKS.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`Whisly on ${l.name}`}
          className="grid size-11 place-items-center rounded-full border border-border bg-card text-foreground transition hover:bg-gradient-brand hover:text-primary-foreground">
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d={l.path} /></svg>
        </a>
      ))}
    </div>
  );
}
