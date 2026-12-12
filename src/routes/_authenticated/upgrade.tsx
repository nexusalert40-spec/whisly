import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/whisly/Logo";
import { ComingSoon } from "@/components/whisly/ComingSoon";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/upgrade")({
  head: () => ({
    meta: [
      { title: "Upgrade — Whisly" },
      { name: "description", content: "Whisly membership upgrades are coming soon." },
      { property: "og:title", content: "Upgrade — Whisly" },
      { property: "og:description", content: "Whisly membership upgrades are coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Upgrade,
});

function Upgrade() {
  const { t } = useI18n();
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-12 pt-5">
      <header className="flex items-center gap-4">
        <Link to="/profile" aria-label={t("back")} className="text-primary"><ArrowLeft className="size-7" /></Link>
        <Logo />
      </header>
      <h1 className="mb-6 mt-8 text-3xl font-bold">{t("upGo")}</h1>
      <ComingSoon />
    </main>
  );
}
