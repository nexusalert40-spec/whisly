import { useState } from "react";
import { Check, Copy, Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CryptoWalletMark, PaymentMarksRow } from "@/components/whisly/PaymentMarks";
import { useI18n } from "@/lib/i18n";
import { CRYPTO_WALLETS, normaliseWholeSupportAmount, type CryptoNetwork } from "@/lib/plans";

/** Voluntary project support by direct crypto transfer; no account benefit is implied. */
export function ProjectSupport() {
  const { t } = useI18n();
  const [amount, setAmount] = useState("5");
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

        <div className="mx-auto mt-6 max-w-xl rounded-3xl border border-border bg-background p-5 shadow-soft">
          <p className="text-start text-sm leading-6 text-muted-foreground">{t("supportCryptoNote")}</p>
          {parsed && <p className="mt-4 rounded-2xl bg-secondary px-4 py-3 text-sm font-semibold">{t("supportAmount")}: ${parsed} USD</p>}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(Object.keys(CRYPTO_WALLETS) as CryptoNetwork[]).map((network) => <SupportWallet key={network} network={network} />)}
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">{t("supportNoBenefits")}</p>
        </div>
        <PaymentMarksRow className="mt-9" label={t("paymentPartners")} />
      </div>
    </section>
  );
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
      <CryptoWalletMark network={network} className="h-7" />
      <p className="mt-3 text-sm font-semibold">{wallet.label}</p>
      <code dir="ltr" className="mt-2 block break-all font-mono text-xs leading-5 text-muted-foreground">{wallet.address}</code>
      <Button type="button" variant="outline" onClick={copy} className="mt-3 h-9 rounded-full">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? t("copied") : t("crCopy")}</Button>
    </div>
  );
}
