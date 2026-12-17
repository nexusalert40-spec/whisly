import { CreditCard, Gift } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function ComingSoon({ kind = "payments" }: { kind?: "payments" | "gifts" | "both" }) {
  const { t } = useI18n();
  const Icon = kind === "gifts" ? Gift : CreditCard;
  return (
    <div role="status" className="rounded-3xl border border-border bg-card px-6 py-8 text-center shadow-soft">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-primary"><Icon className="size-6" /></span>
      <h2 className="mt-4 text-xl font-semibold">{t(kind === "gifts" ? "giftsSoonTitle" : kind === "both" ? "paymentGiftTitle" : "payMethods")}</h2>
      <span className="mt-3 inline-flex rounded-full bg-secondary px-4 py-1.5 text-sm font-semibold text-primary">{t("soon")}</span>
      <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-muted-foreground">{t(kind === "gifts" ? "giftsSoonBody" : kind === "both" ? "paymentGiftBody" : "paymentSoonBody")}</p>
    </div>
  );
}
