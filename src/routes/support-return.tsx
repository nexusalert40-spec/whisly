import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { z } from "zod";
import { verifySupportPayment } from "@/lib/stripe.functions";
import { useI18n } from "@/lib/i18n";
import { NOINDEX_FOLLOW } from "@/lib/seo";

export const Route = createFileRoute("/support-return")({
  validateSearch: z.object({ session_id: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Project support — Whisly" },
      { name: "description", content: "Confirm your voluntary Whisly project-support payment." },
      { property: "og:title", content: "Project support — Whisly" },
      { property: "og:description", content: "Confirm your voluntary Whisly project-support payment." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.whisly.online/support-return" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: NOINDEX_FOLLOW },
    ],
    links: [{ rel: "canonical", href: "https://www.whisly.online/support-return" }],
  }),
  component: SupportReturn,
});

function SupportReturn() {
  const { t } = useI18n();
  const { session_id: sessionId } = Route.useSearch();
  const verify = useServerFn(verifySupportPayment);
  const [state, setState] = useState<"working" | "done" | "error">("working");
  const [amount, setAmount] = useState(0);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!sessionId) { setState("error"); return; }
    verify({ data: { sessionId } })
      .then((result) => { setAmount(result.amount); setState("done"); })
      .catch(() => setState("error"));
  }, [sessionId, verify]);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      {state === "working" && <><Loader2 className="size-12 animate-spin text-primary" /><h1 className="mt-4 text-xl">{t("prConfirming")}</h1></>}
      {state === "done" && <>
        <CheckCircle2 className="size-16 text-primary" />
        <h1 className="mt-4 text-3xl font-bold">{t("supportThankYou")}</h1>
        <p className="mt-2 text-lg font-semibold">${amount.toFixed(2)} USD</p>
        <p className="mt-3 leading-6 text-muted-foreground">{t("supportReceiptNote")}</p>
        <Link to="/" hash="support" className="mt-7 rounded-full bg-gradient-cta px-8 py-3 font-semibold text-primary-foreground">{t("backToWhisly")}</Link>
      </>}
      {state === "error" && <>
        <XCircle className="size-16 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold">{t("prNotDone")}</h1>
        <p className="mt-2 leading-6 text-muted-foreground">{t("prNotConfirmed")}</p>
        <Link to="/" hash="support" className="mt-7 rounded-full bg-secondary px-8 py-3 font-semibold">{t("backToWhisly")}</Link>
      </>}
    </main>
  );
}
