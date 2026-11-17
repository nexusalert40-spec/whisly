import { useI18n } from "@/lib/i18n";
import { HelpButton } from "@/components/whisly/HelpButton";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, Check, CheckCircle2, Crown, FlaskConical } from "lucide-react";
import { GooglePayMark, StripeMark } from "@/components/whisly/PaymentMarks";
import { StripeCheckoutButton } from "@/components/whisly/StripeCheckoutButton";
import { GooglePayButton, type GooglePayReceipt } from "@/components/whisly/GooglePayButton";
import { Logo } from "@/components/whisly/Logo";
import { createUpgradeCheckout } from "@/lib/stripe.functions";
import { PLANS, type PlanId } from "@/lib/plans";
import { useAppControls } from "@/hooks/use-app-controls";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/upgrade")({
  head: () => ({
    meta: [
      { title: "Upgrade — Whisly" },
      { name: "description", content: "Extend your Whisly membership with Stripe or try the official Google Pay TEST sheet." },
      { property: "og:title", content: "Upgrade — Whisly" },
      { property: "og:description", content: "Extend your Whisly membership with Stripe or try the official Google Pay TEST sheet." },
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
  const [receipt, setReceipt] = useState<GooglePayReceipt | null>(null);
  const createCheckout = useServerFn(createUpgradeCheckout);
  const { data: controls } = useAppControls();
  const upgradesEnabled = controls?.upgrades_enabled ?? true;

  if (receipt) return <TestReceipt receipt={receipt} onBack={() => setReceipt(null)} />;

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
          <button key={id} onClick={() => setPlan(id)} className={cn("flex w-full items-center justify-between rounded-3xl border-2 bg-card p-5 text-left shadow-soft", plan === id ? "border-primary" : "border-transparent")}>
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
        <>
          <section aria-label="Google Pay TEST" className="mt-6 rounded-3xl border-2 border-primary/25 bg-card p-5 shadow-soft">
            <div className="flex items-center justify-center"><GooglePayMark className="h-20" /></div>
            <div className="my-4 flex items-center justify-between gap-4 rounded-2xl bg-secondary px-4 py-3 text-start">
              <span className="text-sm text-muted-foreground">{t("selectedPlan")}</span>
              <span className="text-end text-sm font-semibold">{PLANS[plan].label} · ${PLANS[plan].price} USD</span>
            </div>
            <GooglePayButton planId={plan} onSuccess={setReceipt} />
            <p className="mt-4 flex items-start justify-center gap-2 text-center text-xs font-semibold leading-5 text-muted-foreground"><FlaskConical className="mt-0.5 size-4 shrink-0 text-primary" />{t("gpayTestNote")}</p>
          </section>
          <div className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-center" aria-label={t("payMethods")}><StripeMark className="h-9" /></div>
            <StripeCheckoutButton checkout={() => createCheckout({ data: { planId: plan } })} />
          </div>
          <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">{t("oneTimeMembership")}</p>
        </>
      )}
    </main>
  );
}

function TestReceipt({ receipt, onBack }: { receipt: GooglePayReceipt; onBack: () => void }) {
  const { t } = useI18n();
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10 text-center">
      <CheckCircle2 className="mx-auto size-16 text-primary" />
      <div className="mt-5 flex justify-center"><GooglePayMark className="h-20" /></div>
      <h1 className="mt-2 text-3xl font-bold">{t("gpayTestSuccess")}</h1>
      <p className="mt-3 leading-6 text-muted-foreground">{t("gpayNoUpgrade")}</p>
      <dl className="mt-7 space-y-4 rounded-3xl border border-border bg-card p-5 text-start shadow-soft">
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("selectedPlan")}</dt><dd className="text-end font-semibold">{receipt.planLabel}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("planPrice")}</dt><dd className="font-semibold">${receipt.price}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("paymentMethod")}</dt><dd className="text-end font-semibold">{receipt.paymentMethod}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("gpayCurrency")}</dt><dd className="font-semibold">USD</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("gpayEnvironment")}</dt><dd className="font-semibold">TEST</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("gpayStatus")}</dt><dd className="text-end font-semibold">{t("gpayStatusValue")}</dd></div>
        <div><dt className="text-muted-foreground">{t("testReference")}</dt><dd dir="ltr" className="mt-1 break-all font-mono text-xs">{receipt.reference}</dd></div>
        <div><dt className="text-muted-foreground">{t("completedAt")}</dt><dd className="mt-1 text-sm">{new Date(receipt.completedAt).toLocaleString()}</dd></div>
      </dl>
      <button onClick={onBack} className="mt-7 h-12 rounded-full bg-gradient-cta font-semibold text-primary-foreground">{t("backToPlans")}</button>
    </main>
  );
}
