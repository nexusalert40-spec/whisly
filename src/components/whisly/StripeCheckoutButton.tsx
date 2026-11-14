import { useState } from "react";
import { toast } from "sonner";
import { GradientButton } from "./fields";
import { StripeMark } from "./PaymentMarks";
import { useI18n } from "@/lib/i18n";

export function StripeCheckoutButton({ checkout }: { checkout: () => Promise<{ url: string }> }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function start() {
    if (busy) return;
    setBusy(true);
    setErrorMessage("");
    try {
      const { url } = await checkout();
      if (!url) throw new Error("Missing checkout URL");
      window.location.assign(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("stripeCheckoutFailed"));
      setBusy(false);
    }
  }

  return (
    <GradientButton onClick={start} loading={busy} className="gap-3">
      <StripeMark className="h-5" />
      <span>{t("payWithStripe")}</span>
    </GradientButton>
  );
}
