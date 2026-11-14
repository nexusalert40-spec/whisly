import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, ExternalLink, Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StripeCheckoutButton } from "@/components/whisly/StripeCheckoutButton";
import { BinanceMark, CryptoWalletMark, GooglePayMark, PaymentMarksRow, PayoneerMark } from "@/components/whisly/PaymentMarks";
import { useI18n } from "@/lib/i18n";
import { CRYPTO_WALLETS, PAYONEER_URL, normaliseWholeSupportAmount, type CryptoNetwork } from "@/lib/plans";
import { createSupportCheckout } from "@/lib/stripe.functions";
import { cn } from "@/lib/utils";

type Method = "stripe" | "payoneer" | "crypto";

/** Voluntary site support with an open whole-dollar amount and truthful provider limits. */
export function ProjectSupport() {
  const { t } = useI18n();
  const [amount, setAmount] = useState("5");
  const [method, setMethod] = useState<Method>("stripe");
  const createCheckout = useServerFn(createSupportCheckout);
  const parsed = normaliseWholeSupportAmount(Number(amount));

  return (
    <section id="support" aria-labelledby="support-title" className="scroll-mt-20 border-b border-border bg-card">
      <div className="mx-auto max-w-4xl px-5 py-16 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-soft text-primary"><Heart className="size-5" /></span>
        <h2 id="support-title" className="mt-4 text-3xl font-light sm:text-4xl">{t("projectSupportTitle")}</h2>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-muted-foreground">{t("projectSupportBody")}</p>
        <label htmlFor="support-amount" className="mx-auto mt-7 block max-w-xs text-start text-sm font-semibold">{t("supportAmount")}</label>
        <div className="mx-auto mt-2 flex h-14 max-w-xs items-center rounded-full border border-border bg-background px-5 focus-within:border-primary">
          <span className="text-xl font-semibold text-muted-foreground">$</span>
          <input id="support-amount" type="number" min="1" max="100" step="1" inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} className="min-w-0 flex-1 bg-transparent px-3 text-center text-xl font-semibold outline-none" />
          <span className="text-sm text-muted-foreground">USD</span>
        </div>
        {!parsed && <p role="alert" className="mt-2 text-sm text-destructive">{t("supportAmountInvalid")}</p>}

        <div className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-1 rounded-3xl bg-secondary p-1.5" aria-label={t("payMethods")}>
          <MethodButton active={method === "stripe"} onClick={() => setMethod("stripe")} label="Stripe"><span className="font-bold text-[#635BFF]">stripe</span></MethodButton>
          <MethodButton active={method === "payoneer"} onClick={() => setMethod("payoneer")} label="Payoneer"><PayoneerMark className="h-5" /></MethodButton>
          <MethodButton active={method === "crypto"} onClick={() => setMethod("crypto")} label="Binance"><BinanceMark className="h-5" /></MethodButton>
        </div>

        <div className="mx-auto mt-5 max-w-xl rounded-3xl border border-border bg-background p-5 shadow-soft">
          {method === "stripe" && (
            <>
              <p className="mb-4 text-sm text-muted-foreground">{parsed ? t("supportStripeNote").replace("{amount}", String(parsed)) : t("supportAmountInvalid")}</p>
              {parsed ? <StripeCheckoutButton checkout={() => createCheckout({ data: { amount: parsed } })} /> : <Button disabled className="h-13 w-full rounded-full">{t("payWithStripe")}</Button>}
            </>
          )}
          {method === "payoneer" && (
            <>
              <PayoneerMark className="mx-auto h-7" />
              <p className="mt-4 text-sm leading-6 text-muted-foreground">{t("supportPayoneerNote").replace("{amount}", parsed ? String(parsed) : "—")}</p>
              <a href={PAYONEER_URL} target="_blank" rel="noreferrer" className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-secondary font-semibold text-primary">{t("openPayoneer")}<ExternalLink className="size-4" /></a>
            </>
          )}
          {method === "crypto" && (
            <div className="space-y-3">
              <p className="text-start text-sm leading-6 text-muted-foreground">{t("supportCryptoNote")}</p>
              {(Object.keys(CRYPTO_WALLETS) as CryptoNetwork[]).map((network) => <SupportWallet key={network} network={network} />)}
            </div>
          )}
          <p className="mt-4 text-xs leading-5 text-muted-foreground">{t("supportNoBenefits")}</p>
        </div>

        <div className="mx-auto mt-6 max-w-xl rounded-3xl border border-dashed border-border p-4">
          <p className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground"><GooglePayMark className="h-5" />{t("gpayHomeTestNote")}</p>
          <Link to="/upgrade" className="mt-3 inline-flex h-10 items-center rounded-full bg-foreground px-5 text-sm font-semibold text-background">{t("openUpgradeTest")}</Link>
        </div>
        <PaymentMarksRow className="mt-9" label={t("paymentPartners")} />
      </div>
    </section>
  );
}

function MethodButton({ active, onClick, label, children }: { active: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return <button type="button" aria-label={label} aria-pressed={active} onClick={onClick} className={cn("flex h-11 items-center justify-center rounded-2xl px-2", active ? "bg-card text-foreground shadow-soft" : "text-muted-foreground")}>{children}</button>;
}

function SupportWallet({ network }: { network: CryptoNetwork }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const wallet = CRYPTO_WALLETS[network];
  async function copy() {
    try {
      await navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { toast.error(t("copyFailed")); }
  }
  return (
    <div className="rounded-2xl border border-border bg-card p-4 text-start">
      <CryptoWalletMark network={network} className="h-5" />
      <p className="mt-2 text-sm font-semibold">{wallet.label}</p>
      <code dir="ltr" className="mt-2 block break-all font-mono text-xs leading-5 text-muted-foreground">{wallet.address}</code>
      <Button type="button" variant="outline" onClick={copy} className="mt-3 h-9 rounded-full">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? t("copied") : t("crCopy")}</Button>
    </div>
  );
}
