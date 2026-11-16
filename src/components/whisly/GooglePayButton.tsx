/// <reference types="googlepay" />
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createGooglePayRequest, GOOGLE_PAY_ENVIRONMENT, loadGooglePayScript } from "@/lib/google-pay";
import { PLANS, type PlanId } from "@/lib/plans";
import { useI18n } from "@/lib/i18n";
import { GooglePayMark } from "@/components/whisly/PaymentMarks";
import { cn } from "@/lib/utils";

export type GooglePayReceipt = {
  reference: string;
  planId: PlanId;
  planLabel: string;
  price: string;
  paymentMethod: string;
  completedAt: string;
};

export function GooglePayButton({ planId, disabled, onSuccess }: { planId: PlanId; disabled?: boolean; onSuccess: (receipt: GooglePayReceipt) => void }) {
  const { t } = useI18n();
  const container = useRef<HTMLDivElement>(null);
  const client = useRef<google.payments.api.PaymentsClient | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [busy, setBusy] = useState(false);
  const latest = useRef({ planId, disabled, onSuccess });
  latest.current = { planId, disabled, onSuccess };

  useEffect(() => {
    let active = true;
    void loadGooglePayScript().then(async () => {
      const paymentsClient = new google.payments.api.PaymentsClient({ environment: GOOGLE_PAY_ENVIRONMENT });
      const request = createGooglePayRequest(latest.current.planId);
      const response = await paymentsClient.isReadyToPay({
        apiVersion: request.apiVersion,
        apiVersionMinor: request.apiVersionMinor,
        allowedPaymentMethods: request.allowedPaymentMethods,
      });
      if (!active) return;
      client.current = paymentsClient;
      setStatus(response.result ? "ready" : "unavailable");
      if (!response.result) return;
      const element = paymentsClient.createButton({
        buttonColor: "black",
        buttonType: "pay",
        buttonSizeMode: "fill",
        buttonLocale: document.documentElement.lang.slice(0, 2) || "en",
        onClick: () => void pay(),
      });
      container.current?.replaceChildren(element);
    }).catch((error: unknown) => {
      if (!active) return;
      setStatus("unavailable");
      toast.error(error instanceof Error ? error.message : t("gpayUnavailable"));
    });
    return () => { active = false; };
  }, [t]);

  async function pay() {
    const current = latest.current;
    if (!client.current || current.disabled || busy) return;
    setBusy(true);
    try {
      const paymentData = await client.current.loadPaymentData(createGooglePayRequest(current.planId));
      const plan = PLANS[current.planId];
      current.onSuccess({
        reference: `GP-TEST-${crypto.randomUUID()}`,
        planId: current.planId,
        planLabel: plan.label,
        price: plan.price,
        paymentMethod: paymentData.paymentMethodData.description || "Google Pay TEST",
        completedAt: new Date().toISOString(),
      });
    } catch (error) {
      const status = error && typeof error === "object" && "statusCode" in error ? String(error.statusCode) : "";
      if (status !== "CANCELED") toast.error(t("gpayFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative min-h-12 w-full" aria-busy={busy}>
      {!ready && <div className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground text-background"><Loader2 className="size-4 animate-spin" /><span className="text-sm">Google Pay TEST</span></div>}
      <div ref={container} className="min-h-12 w-full overflow-hidden rounded-full [&>div]:min-h-12" data-testid="google-pay-button" />
      {busy && <div className="absolute inset-0 flex items-center justify-center rounded-full bg-foreground/80 text-background"><Loader2 className="size-5 animate-spin" /></div>}
    </div>
  );
}
