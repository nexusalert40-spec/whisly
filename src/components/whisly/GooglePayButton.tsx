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
  const busyRef = useRef(false);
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
    if (!client.current || current.disabled || busyRef.current) return;
    busyRef.current = true;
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
      const detail = error && typeof error === "object" && "statusMessage" in error ? String(error.statusMessage) : "";
      if (status !== "CANCELED") {
        console.error("Google Pay error", error);
        toast.error(window.self !== window.top ? `${t("gpayFailed")} — open the site in its own tab.` : detail ? `${t("gpayFailed")} (${detail})` : t("gpayFailed"));
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="relative min-h-14 w-full" aria-busy={busy} aria-disabled={disabled || status !== "ready"}>
      {status === "loading" && <div role="status" className="flex h-14 items-center justify-center gap-2 rounded-lg bg-foreground text-background"><Loader2 className="size-4 animate-spin" /><span className="text-sm">Google Pay TEST</span></div>}
      {status === "unavailable" && (
        <div role="status" className="flex min-h-14 flex-col items-center justify-center gap-2 rounded-lg border border-border bg-secondary p-3 text-center">
          <GooglePayMark className="h-10" />
          <span className="text-xs text-muted-foreground">{t("gpayUnavailable")}</span>
        </div>
      )}
      <div ref={container} className={cn("h-14 min-h-14 w-full [&>*]:h-14 [&>*]:min-h-14", status !== "ready" && "hidden", (disabled || busy) && "pointer-events-none opacity-60")} data-testid="google-pay-button" />
      {busy && <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-foreground/80 text-background"><Loader2 className="size-5 animate-spin" /></div>}
    </div>
  );
}
