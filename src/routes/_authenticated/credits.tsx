import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/whisly/Logo";
import { ComingSoon } from "@/components/whisly/ComingSoon";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/credits")({
  head: () => ({
    meta: [
      { title: "Buy credits — Whisly" },
      { name: "description", content: "Whisly credit purchases are coming soon." },
      { property: "og:title", content: "Buy credits — Whisly" },
      { property: "og:description", content: "Whisly credit purchases are coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Credits,
});

function Credits() {
  const { t } = useI18n();
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-12 pt-5">
      <header className="flex items-center gap-4">
        <Link to="/profile" aria-label={t("back")} className="text-primary"><ArrowLeft className="size-7" /></Link>
        <Logo />
      </header>
      <h1 className="mb-6 mt-8 text-3xl font-bold">{t("buyCreditsTitle")}</h1>
      <ComingSoon />
    </main>
  );
}
