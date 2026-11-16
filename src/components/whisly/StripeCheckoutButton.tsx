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
      const message = error instanceof Error ? error.message : t("stripeCheckoutFailed");
      setErrorMessage(message);
      toast.error(message);
      setBusy(false);
    }
  }

  return (
    <div className="w-full">
      <GradientButton onClick={start} loading={busy} className="gap-3">
        <StripeMark className="h-7" />
        <span>{t("payWithStripe")}</span>
      </GradientButton>
      {errorMessage && <p role="alert" className="mt-3 text-center text-sm font-medium text-destructive">{errorMessage}</p>}
    </div>
  );
}
