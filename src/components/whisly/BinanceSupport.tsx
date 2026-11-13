import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BinanceMark } from "@/components/whisly/PaymentMarks";
import { useI18n } from "@/lib/i18n";
import { CRYPTO_WALLETS } from "@/lib/plans";

export function BinanceSupport() {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const address = CRYPTO_WALLETS.eth_arbitrum.address;

  const copyAddress = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(address);
      } else {
        const field = document.createElement("textarea");
        field.value = address;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const success = document.execCommand("copy");
        field.remove();
        if (!success) throw new Error("Copy failed");
      }
      setCopied(true);
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  return (
    <section id="binance-support" aria-labelledby="binance-support-title" className="scroll-mt-20 border-b border-border bg-card">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 md:grid-cols-2">
        <div>
          <BinanceMark className="h-7 w-auto" />
          <h2 id="binance-support-title" className="mt-4 text-3xl font-light sm:text-4xl">{t("binanceSupportTitle")}</h2>
          <p className="mt-4 max-w-lg leading-relaxed text-muted-foreground">{t("binanceSupportBody")}</p>
        </div>
        <div className="rounded-3xl border border-border bg-background p-5 shadow-soft sm:p-6">
          <p className="text-sm font-medium text-primary">ETH · Arbitrum One</p>
          <code dir="ltr" className="mt-3 block break-all rounded-2xl bg-secondary p-4 text-start font-mono text-xs leading-6 text-foreground sm:text-sm">{address}</code>
          <Button type="button" variant="outline" onClick={copyAddress} className="mt-4 h-11 w-full rounded-full sm:w-auto">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            <span>{copied ? t("copied") : t("crCopy")}</span>
          </Button>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">{t("binanceSupportNote")}</p>
        </div>
      </div>
    </section>
  );
}
