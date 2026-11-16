import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { Logo } from "@/components/whisly/Logo";
import { GoogleButton } from "@/components/whisly/GoogleButton";
import { useRedirectIfSignedIn } from "@/hooks/use-redirect-if-signed-in";
import { useI18n } from "@/lib/i18n";
import { DownloadApp } from "@/components/whisly/DownloadApp";
import { NOINDEX_FOLLOW } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in to Whisly" },
      { name: "description", content: "Sign in or create your Whisly account with Google or email." },
      { property: "og:title", content: "Sign in to Whisly" },
      { property: "og:description", content: "Sign in or create your Whisly account with Google or email." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.whisly.online/auth" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: NOINDEX_FOLLOW },
    ],
    links: [{ rel: "canonical", href: "https://www.whisly.online/auth" }],
  }),
  component: Welcome,
});

function Welcome() {
  const { t } = useI18n();
  useRedirectIfSignedIn();


  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[calc(3rem+env(safe-area-inset-top))]">
      <div className="flex flex-col items-center text-center">
        <h1 aria-label="Whisly"><Logo size="lg" stacked /></h1>
        <p dir="ltr" className="mt-4 text-lg text-muted-foreground">Every Voice Has a Story.</p>
        <p className="mt-4 text-base leading-relaxed text-foreground/80">{t("homeLead")}</p>
      </div>

      <div className="mt-10 space-y-4">
        <GoogleButton />
        <Link
          to="/login"
          className="flex h-15 w-full items-center justify-center gap-4 rounded-full bg-primary text-lg font-medium text-primary-foreground shadow-glow transition active:scale-[0.98]"
        >
          <Mail className="size-6" />
          Continue with email
        </Link>
      </div>

      <div className="mt-8 flex items-center gap-4 px-6 text-sm font-semibold text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
      </div>
      <p className="mt-6 text-center text-foreground/80">
        New to Whisly?{" "}
        <Link to="/signup" className="font-semibold text-primary">
          Create account
        </Link>
      </p>


      <DownloadApp />

      <p className="mt-auto pt-10 text-center text-xs text-muted-foreground">
        {t("legalFooterPrefix")}{" "}
        <Link to="/legal" className="font-semibold text-primary underline-offset-4 hover:underline">{t("legalTitle")}</Link>
      </p>
    </main>
  );
}
