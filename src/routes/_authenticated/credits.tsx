import { createFileRoute, Link } from "@tanstack/react-router";
import { HelpButton } from "@/components/whisly/HelpButton";
import { useState } from "react";
import { ArrowLeft, Coins } from "lucide-react";
import { Logo } from "@/components/whisly/Logo";
import { PaymentMarksRow } from "@/components/whisly/PaymentMarks";
import { CryptoPaymentForm } from "@/components/whisly/CryptoPaymentForm";
import { useProfile } from "@/hooks/use-profile";
import { useAppControls } from "@/hooks/use-app-controls";
import { useI18n } from "@/lib/i18n";
import { CREDIT_PACKS, type PackId } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/credits")({
  head: () => ({
    meta: [
      { title: "Buy credits — Whisly" },
      { name: "description", content: "Buy Whisly credits with a manually verified Binance or Trust Wallet crypto transfer." },
      { property: "og:title", content: "Buy credits — Whisly" },
      { property: "og:description", content: "Buy Whisly credits with a manually verified Binance or Trust Wallet crypto transfer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Credits,
});

function Credits() {
  const { t } = useI18n();
  const { data: profile } = useProfile();
  const [pack, setPack] = useState<PackId>("pack_550");
  const { data: controls } = useAppControls();
  const creditsEnabled = controls?.credits_enabled ?? true;

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-12 pt-5">
      <header className="flex items-center gap-4">
        <Link to="/profile" aria-label={t("back")} className="text-primary"><ArrowLeft className="size-7" /></Link>
        <Logo />
        <HelpButton topic="Pay" className="ms-auto" />
      </header>
      <h1 className="mt-6 text-3xl font-bold">{t("buyCreditsTitle")}</h1>
      <p className="mt-1 flex items-center gap-2 text-muted-foreground">
        <Coins className="size-4 text-primary" /> {t("credits")}: <b className="text-foreground">{profile?.credits ?? 0}</b>
      </p>

      {!creditsEnabled && <p role="status" className="mt-5 rounded-3xl bg-card p-5 text-center text-sm font-medium shadow-soft">{t("creditsDisabled")}</p>}
      {creditsEnabled && <>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {(Object.keys(CREDIT_PACKS) as PackId[]).map((id) => (
            <button key={id} onClick={() => setPack(id)} className={cn("rounded-3xl border-2 bg-card p-3 text-center shadow-soft", pack === id ? "border-primary" : "border-transparent")}>
              <p className="text-xl font-bold">{CREDIT_PACKS[id].credits}</p>
              <p className="text-sm text-muted-foreground">${CREDIT_PACKS[id].price}</p>
            </button>
          ))}
        </div>
        <section className="mt-5 rounded-3xl border border-border bg-background p-4 shadow-soft" aria-label={t("payMethods")}>
          <CryptoPaymentForm key={pack} kind="credits" packId={pack} />
        </section>
      </>}
      <PaymentMarksRow className="mt-8" label={t("payMethods")} />
    </main>
  );
}
