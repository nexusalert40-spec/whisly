import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, CircleHelp, Lock, Mail, MailCheck, User } from "lucide-react";
import { toast } from "sonner";
import { Logo, WaveFooter } from "@/components/whisly/Logo";
import { Field, GradientButton } from "@/components/whisly/fields";
import { CountrySelect } from "@/components/whisly/CountrySelect";
import { signupSchema } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { GoogleButton } from "@/components/whisly/GoogleButton";
import { useRedirectIfSignedIn } from "@/hooks/use-redirect-if-signed-in";
import { useI18n } from "@/lib/i18n";
import { INDEX_PUBLIC } from "@/lib/seo";
import { Checkbox } from "@/components/ui/checkbox";
import { LEGAL_UPDATED, requireLegalAcceptance } from "@/lib/legal";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Join Whisly — Share Your Voice & Audio Stories" },
      { name: "description", content: "Create a free Whisly account to record real-life voice notes, share audio stories, and join a global social audio community." },
      { name: "keywords", content: "join Whisly, record voice stories, share audio stories, voice sharing community, real-life voice notes" },
      { property: "og:title", content: "Join Whisly — Share Your Voice & Audio Stories" },
      { property: "og:description", content: "Create a free Whisly account to record real-life voice notes, share audio stories, and join a global social audio community." },
      { name: "robots", content: INDEX_PUBLIC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "https://whisly.online/signup" },
    ],
    links: [{ rel: "canonical", href: "https://whisly.online/signup" }],
  }),
  component: Signup,
});

function Signup() {
  const { t, applyCountry } = useI18n();
  useRedirectIfSignedIn();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", country: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try { requireLegalAcceptance(accepted); } catch { toast.error(t("legalRequired")); return; }
    const parsed = signupSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: { full_name: parsed.data.name, country: parsed.data.country, legal_version: LEGAL_UPDATED, legal_accepted_at: new Date().toISOString() },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(
        /pwned|leaked|weak/i.test(error.message)
          ? "This password is too common. Choose another one."
          : /registered|exists/i.test(error.message)
            ? "This email already has an account. Log in instead."
            : /rate|many/i.test(error.message)
              ? "Too many attempts. Wait a minute and try again."
              : error.message,
      );
      return;
    }
    // Existing email: the backend hides it by returning a user with no identities.
    if (data.user && data.user.identities?.length === 0) {
      toast.error("This email already has an account. Log in or use Continue with Google.");
      return;
    }
    window.__lovableEvents?.track?.("project.signup_completed", { method: "email" });
    if (data.session) return; // signed in immediately; redirect hook forwards to the feed
    setSent(true);
  }

  return (
    <main className="relative mx-auto min-h-screen max-w-md overflow-hidden px-5 pb-36 pt-6">
      <div className="flex items-center justify-between text-foreground">
        <Link to="/auth" aria-label="Back">
          <ChevronLeft className="size-7" />
        </Link>
        <CircleHelp className="size-7" />
      </div>
      <div className="mt-4 flex flex-col items-center">
        <Logo />
        <p className="ml-16 text-sm text-foreground/80">Your voice. Your story.</p>
      </div>

      {sent ? (
        <div className="relative z-10 mt-8 rounded-4xl bg-card px-6 py-10 text-center shadow-soft">
          <MailCheck className="mx-auto size-14 text-primary" />
          <h1 className="mt-4 text-2xl font-bold">Check your email</h1>
          <p className="mt-2 text-muted-foreground">
            We sent a confirmation link to <b>{form.email}</b>. Tap it to activate your account.
          </p>
          <Link to="/login" className="mt-6 inline-block font-semibold text-primary">
            Back to log in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="relative z-10 mt-6 rounded-4xl bg-card px-5 py-7 shadow-soft">
          <h1 className="text-center text-2xl font-bold">Sign up for Whisly</h1>
          <p className="mt-1 text-center text-foreground/80">Join the Whisly community</p>
          <div className="mt-5 space-y-3">
            <Field label="Full name" icon={<User />} placeholder="eg. John Doe" autoComplete="name" value={form.name} onChange={set("name")} error={errors["name"]} />
            <Field label="Email" icon={<Mail />} type="email" placeholder="example@mail.com" autoComplete="email" value={form.email} onChange={set("email")} error={errors["email"]} />
            <CountrySelect value={form.country} onChange={(country) => { setForm({ ...form, country }); applyCountry(country, true); }} error={errors["country"]} />
            <Field label="Password" icon={<Lock />} password placeholder="Enter your password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors["password"]} />
            <Field label="Confirm password" icon={<Lock />} password placeholder="Confirm your password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors["confirm"]} />
          </div>
          <div className="mt-5 flex items-start gap-3">
            <Checkbox id="signup-agreement" checked={accepted} onCheckedChange={(checked) => setAccepted(checked === true)} />
            <label htmlFor="signup-agreement" className="text-sm leading-5">{t("legalConsent")} <Link to="/legal" className="text-primary underline">{t("legalTitle")}</Link></label>
          </div>
          <GradientButton type="submit" loading={loading} disabled={!accepted} className="mt-6">
            Register
          </GradientButton>
          <div className="mt-5 flex items-center gap-4 px-6 text-sm font-semibold text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
          </div>
          <div className="mt-4"><GoogleButton label="Sign up with Google" /></div>
          <p className="mt-4 text-center">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary">
              Sign in
            </Link>
          </p>
        </form>
      )}
      <p className="relative z-10 mt-6 text-center text-sm text-foreground/80">
        {t("legalFooterPrefix")}{" "}
        <Link to="/legal" className="font-semibold text-primary underline-offset-4 hover:underline">{t("legalTitle")}</Link>
        {" · "}
        <Link to="/stories" className="font-semibold text-primary underline-offset-4 hover:underline">{t("psTitle")}</Link>
      </p>
      <WaveFooter />
    </main>
  );
}
