import { useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { z } from "zod";
import { verifyStripePayment } from "@/lib/stripe.functions";

export const Route = createFileRoute("/_authenticated/payment-return")({
  validateSearch: z.object({ session_id: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Payment — Whisly" },
      { name: "description", content: "Confirming your Stripe payment." },
      { property: "og:title", content: "Payment — Whisly" },
      { property: "og:description", content: "Confirming your Stripe payment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PaymentReturn,
});

function PaymentReturn() {
  const { t } = useI18n();
  const { session_id: sessionId } = Route.useSearch();
  const verify = useServerFn(verifyStripePayment);
  const qc = useQueryClient();
  const [state, setState] = useState<"working" | "done" | "error">("working");
  const [kind, setKind] = useState<string>();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!sessionId) {
      setState("error");
      return;
    }
    verify({ data: { sessionId } })
      .then((result) => {
        setKind(result.kind);
        setState("done");
        void qc.invalidateQueries();
      })
      .catch(() => setState("error"));
  }, [sessionId, verify, qc]);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      {state === "working" && <><Loader2 className="size-12 animate-spin text-primary" /><p className="mt-4 text-lg">{t("prConfirming")}</p></>}
      {state === "done" && (
        <>
          <CheckCircle2 className="size-16 text-primary" />
          <h1 className="mt-4 text-2xl font-bold">{t("prThanks")}</h1>
          <p className="mt-1 text-muted-foreground">{kind === "upgrade" ? t("prMember") : t("prCredits")}</p>
          <Link to={kind === "upgrade" ? "/profile" : "/credits"} className="mt-6 rounded-full bg-gradient-cta px-8 py-3 font-semibold text-primary-foreground">{t("continue")}</Link>
        </>
      )}
      {state === "error" && (
        <>
          <XCircle className="size-16 text-destructive" />
          <h1 className="mt-4 text-2xl font-bold">{t("prNotDone")}</h1>
          <p className="mt-1 text-muted-foreground">{t("prNotConfirmed")}</p>
          <Link to="/credits" className="mt-6 rounded-full bg-secondary px-8 py-3 font-semibold text-secondary-foreground">{t("back")}</Link>
        </>
      )}
    </main>
  );
}
