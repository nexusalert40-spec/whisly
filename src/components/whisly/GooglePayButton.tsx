/// <reference types="googlepay" />
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createGooglePayRequest, describeGooglePayError, GOOGLE_PAY_ENVIRONMENT, loadGooglePayScript } from "@/lib/google-pay";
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
  const latest = useRef({ planId, disabled, onSuccess, t });
  latest.current = { planId, disabled, onSuccess, t };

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
      // replaceChildren keeps exactly one official button, even after remounts.
      container.current?.replaceChildren(element);
    }).catch((error: unknown) => {
      if (!active) return;
      setStatus("unavailable");
      if (import.meta.env.DEV) console.error("Google Pay setup failed", error);
      toast.error(latest.current.t("gpayLoadFailed"));
    });
    return () => { active = false; container.current?.replaceChildren(); };
    // Set up once: re-running on every render recreated the client mid-tap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pay() {
    const current = latest.current;
    if (!client.current || current.disabled || busyRef.current) return;
    busyRef.current = true;
    // Call loadPaymentData synchronously inside the tap so browsers don't block the sheet.
    const pending = client.current.loadPaymentData(createGooglePayRequest(current.planId));
    setBusy(true);
    try {
      await pending;
      const plan = PLANS[current.planId];
      current.onSuccess({
        reference: `GP-TEST-${crypto.randomUUID()}`,
        planId: current.planId,
        planLabel: plan.label,
        price: plan.price,
        paymentMethod: "Google Pay",
        completedAt: new Date().toISOString(),
      });
    } catch (error) {
      const { kind, detail } = describeGooglePayError(error);
      if (import.meta.env.DEV) console.error("Google Pay error", kind, error);
      const t = latest.current.t;
      if (kind === "canceled") toast(t("gpayCanceled"));
      else if (window.self !== window.top) toast.error(t("gpayFramed"));
      else {
        const key = kind === "popup" ? "gpayPopupBlocked" : kind === "invalid" ? "gpayInvalid" : "gpayFailed";
        toast.error(import.meta.env.DEV ? `${t(key)} (${detail})` : t(key));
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
