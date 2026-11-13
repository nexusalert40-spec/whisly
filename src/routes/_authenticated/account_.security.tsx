import { useEffect, useState } from "react";
import { HelpButton } from "@/components/whisly/HelpButton";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Logo } from "@/components/whisly/Logo";
import { useProfile } from "@/hooks/use-profile";
import { useI18n } from "@/lib/i18n";
import { passwordSchema } from "@/lib/auth";
import { deleteMyAccount } from "@/lib/account.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/account_/security")({
  head: () => ({
    meta: [
      { title: "Privacy & security — Whisly" },
      { name: "description", content: "Change your password or email, sign out everywhere, export your data or delete your Whisly account." },
      { property: "og:title", content: "Privacy & security — Whisly" },
      { property: "og:description", content: "Change your password or email, sign out everywhere, export your data or delete your Whisly account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Security,
});

const input = "w-full rounded-2xl border border-border bg-background px-4 py-3 text-base outline-none transition focus:border-primary";
const btn = "flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition disabled:opacity-60";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4 rounded-3xl bg-card p-4 shadow-soft sm:p-5">
      <h2 className="font-bold">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function Security() {
  const { t } = useI18n();
  const { data: p } = useProfile();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const del = useServerFn(deleteMyAccount);
  const [verified, setVerified] = useState<boolean | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [pw, setPw] = useState({ a: "", b: "" });
  const [email, setEmail] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setVerified(!!data.user?.email_confirmed_at);
      setAuthEmail(data.user?.email ?? "");
    });
  }, []);

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key);
    try { await fn(); } catch (e) { toast.error((e as Error).message); } finally { setBusy(null); }
  }

  const changePassword = () => run("pw", async () => {
    const r = passwordSchema.safeParse(pw.a);
    if (!r.success) throw new Error(r.error.issues[0]?.message ?? "Invalid");
    if (pw.a !== pw.b) throw new Error("Passwords don't match");
    const { error } = await supabase.auth.updateUser({ password: pw.a });
    if (error) throw error;
    setPw({ a: "", b: "" });
    toast.success(t("acPasswordChanged"));
  });

  const changeEmail = () => run("email", async () => {
    const r = z.string().trim().email(t("errEmail")).safeParse(email);
    if (!r.success) throw new Error(r.error.issues[0]?.message ?? "Invalid");
    const { error } = await supabase.auth.updateUser({ email: r.data }, { emailRedirectTo: `${window.location.origin}/auth` });
    if (error) throw error;
    setEmail("");
    toast.success(t("acEmailSent"));
  });

  const resend = () => run("verify", async () => {
    const { error } = await supabase.auth.resend({ type: "signup", email: authEmail, options: { emailRedirectTo: `${window.location.origin}/auth` } });
    if (error) throw error;
    toast.success(t("acEmailSent"));
  });

  const exportData = () => run("export", async () => {
    const uid = p!.id;
    const [stories, messages, notifications, payments, crypto, stripe, payoneer, likes, saves] = await Promise.all([
      supabase.from("stories").select("*").eq("user_id", uid),
      supabase.from("messages").select("*").or(`sender_id.eq.${uid},recipient_id.eq.${uid}`),
      supabase.from("notifications").select("*").eq("user_id", uid),
      supabase.from("payments").select("*").eq("user_id", uid),
      supabase.from("crypto_payments").select("*").eq("user_id", uid),
      supabase.from("stripe_payments").select("*").eq("user_id", uid),
      supabase.from("payoneer_payments").select("*").eq("user_id", uid),
      supabase.from("likes").select("*").eq("user_id", uid),
      supabase.from("saves").select("*").eq("user_id", uid),
    ]);
    const blob = new Blob([JSON.stringify({
      exported_at: new Date().toISOString(), profile: p, stories: stories.data, messages: messages.data,
      notifications: notifications.data, payments: payments.data, crypto_payments: crypto.data,
      stripe_payments: stripe.data, payoneer_payments: payoneer.data, likes: likes.data, saves: saves.data,
    }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "whisly-my-data.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  async function leave(scope: "global" | "local") {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut({ scope });
    navigate({ to: "/auth", replace: true });
  }

  const deleteAccount = () => run("delete", async () => {
    if (confirm !== "DELETE") throw new Error(t("acTypeDelete"));
    await del({ data: { confirm: "DELETE" } });
    toast.success(t("acDeleted"));
    await leave("local");
  });

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 pb-16 pt-5 sm:px-6">
      <header className="flex items-center gap-2">
        <Link to="/account" aria-label={t("back")} className="rounded-full p-2 transition hover:bg-secondary"><ArrowLeft className="size-5 rtl:rotate-180" /></Link>
        <Logo />
        <HelpButton topic="Security" className="ms-auto" />
      </header>
      <h1 className="mt-6 text-2xl font-bold">{t("acPrivacy")}</h1>

      <Card title={t("acEmailVerification")}>
        <p className="break-all text-sm">{authEmail}</p>
        {verified === null ? null : verified ? (
          <p className="text-sm font-medium text-primary">{t("acVerified")}</p>
        ) : (
          <button onClick={resend} disabled={busy === "verify"} className={`${btn} bg-secondary text-primary`}>
            {busy === "verify" && <Loader2 className="size-4 animate-spin" />} {t("acResendVerify")}
          </button>
        )}
      </Card>

      <Card title={t("acChangeEmail")}>
        <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="new@email.com" autoComplete="email" />
        <p className="text-xs text-muted-foreground">{t("acChangeEmailNote")}</p>
        <button onClick={changeEmail} disabled={busy === "email"} className={`${btn} bg-secondary text-primary`}>
          {busy === "email" && <Loader2 className="size-4 animate-spin" />} {t("acChangeEmail")}
        </button>
      </Card>

      <Card title={t("acChangePassword")}>
        <input className={input} type="password" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} placeholder={t("acNewPassword")} autoComplete="new-password" />
        <input className={input} type="password" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} placeholder={t("acConfirmPassword")} autoComplete="new-password" />
        <button onClick={changePassword} disabled={busy === "pw"} className={`${btn} bg-secondary text-primary`}>
          {busy === "pw" && <Loader2 className="size-4 animate-spin" />} {t("acChangePassword")}
        </button>
      </Card>

      <Card title={t("acSessions")}>
        <p className="text-sm text-muted-foreground">{t("acSessionsNote")}</p>
        <button onClick={() => leave("global")} className={`${btn} bg-secondary text-primary`}>{t("acLogoutAll")}</button>
      </Card>

      <Card title={t("acVisibility")}>
        <p className="text-sm text-muted-foreground">{t("acVisibilityNote")}</p>
        <Link to="/account/personal" className={`${btn} w-fit bg-secondary text-primary`}>{t("acPersonal")}</Link>
      </Card>

      <Card title={t("acExport")}>
        <p className="text-sm text-muted-foreground">{t("acExportNote")}</p>
        <button onClick={exportData} disabled={!p || busy === "export"} className={`${btn} bg-secondary text-primary`}>
          {busy === "export" && <Loader2 className="size-4 animate-spin" />} {t("acExport")}
        </button>
      </Card>

      <section className="mt-4 rounded-3xl border border-destructive/30 bg-card p-4 shadow-soft sm:p-5">
        <h2 className="font-bold text-destructive">{t("acDelete")}</h2>
        <ul className="mt-3 list-disc space-y-1 ps-5 text-sm text-muted-foreground">
          <li>{t("acDel1")}</li>
          <li>{t("acDel2")}</li>
          <li>{t("acDel3")}</li>
          <li>{t("acDel4")}</li>
          <li>{t("acDel5")}</li>
        </ul>
        <p className="mt-3 text-sm font-medium">{t("acTypeDelete")}</p>
        <input className={`${input} mt-2`} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="DELETE" autoCapitalize="characters" />
        <button onClick={deleteAccount} disabled={confirm !== "DELETE" || busy === "delete"} className={`${btn} mt-3 w-full bg-destructive text-destructive-foreground`}>
          {busy === "delete" && <Loader2 className="size-4 animate-spin" />} {t("acDeleteForever")}
        </button>
      </section>
    </main>
  );
}
