import { useI18n } from "@/lib/i18n";
import { HelpButton } from "@/components/whisly/HelpButton";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, Crown } from "lucide-react";
import { PaymentMarksRow } from "@/components/whisly/PaymentMarks";
import { CryptoPaymentForm } from "@/components/whisly/CryptoPaymentForm";
import { Logo } from "@/components/whisly/Logo";
import { PLANS, type PlanId } from "@/lib/plans";
import { useAppControls } from "@/hooks/use-app-controls";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/upgrade")({
  head: () => ({
    meta: [
      { title: "Upgrade — Whisly" },
      { name: "description", content: "Extend your Whisly membership with a manually verified Binance or Trust Wallet crypto transfer." },
      { property: "og:title", content: "Upgrade — Whisly" },
      { property: "og:description", content: "Extend your Whisly membership with a manually verified Binance or Trust Wallet crypto transfer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Upgrade,
});

function Upgrade() {
  const { t } = useI18n();
  const [plan, setPlan] = useState<PlanId>("month_6");
  const { data: controls } = useAppControls();
  const upgradesEnabled = controls?.upgrades_enabled ?? true;

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-10 pt-5">
      <header className="flex items-center gap-4">
        <Link to="/profile" aria-label={t("back")} className="text-primary"><ArrowLeft className="size-7" /></Link>
        <Logo />
        <HelpButton topic="Pay" className="ms-auto" />
      </header>
      <div className="mt-8 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-gradient-orb text-primary-foreground shadow-glow"><Crown className="size-8" /></span>
        <h1 className="mt-4 text-3xl font-bold">{t("upGo")}</h1>
        <p className="mt-1 text-muted-foreground">{t("upLead")}</p>
      </div>
      <div className="mt-6 space-y-3">
        {(Object.keys(PLANS) as PlanId[]).map((id) => (
          <button key={id} onClick={() => setPlan(id)} className={cn("flex w-full items-center justify-between rounded-3xl border-2 bg-card p-5 text-start shadow-soft", plan === id ? "border-primary" : "border-transparent")}>
            <div>
              <p className="text-lg font-semibold">{PLANS[id].label}</p>
              <p className="text-sm text-muted-foreground">+{PLANS[id].days} {t("days")}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold">${PLANS[id].price}</span>
              <span className={cn("flex size-6 items-center justify-center rounded-full", plan === id ? "bg-primary text-primary-foreground" : "bg-secondary")}>{plan === id && <Check className="size-4" />}</span>
            </div>
          </button>
        ))}
      </div>
      {!upgradesEnabled ? (
        <p role="status" className="mt-6 rounded-3xl bg-card p-5 text-center text-sm font-medium shadow-soft">{t("upgradesDisabled")}</p>
      ) : (
        <section aria-label={t("payMethods")} className="mt-6 rounded-3xl border border-border bg-background p-4 shadow-soft">
          <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl bg-card px-4 py-3 text-start">
            <span className="text-sm text-muted-foreground">{t("selectedPlan")}</span>
            <span className="text-end text-sm font-semibold">{PLANS[plan].label} · ${PLANS[plan].price} USD</span>
          </div>
          <CryptoPaymentForm key={plan} kind="upgrade" planId={plan} />
          <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">{t("oneTimeMembership")}</p>
        </section>
      )}
      <PaymentMarksRow className="mt-8" label={t("payMethods")} />
    </main>
  );
}
