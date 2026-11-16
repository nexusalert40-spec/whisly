import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { Logo, LogoMark, WaveFooter } from "@/components/whisly/Logo";
import { Field, GradientButton } from "@/components/whisly/fields";
import { loginSchema } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { GoogleButton } from "@/components/whisly/GoogleButton";
import { useRedirectIfSignedIn } from "@/hooks/use-redirect-if-signed-in";
import { NOINDEX_FOLLOW } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — Whisly" },
      { name: "description", content: "Log in to your Whisly account." },
      { property: "og:title", content: "Log in — Whisly" },
      { property: "og:description", content: "Log in to your Whisly account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: NOINDEX_FOLLOW },
      { property: "og:url", content: "https://www.whisly.online/login" },
    ],
    links: [{ rel: "canonical", href: "https://www.whisly.online/login" }],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  useRedirectIfSignedIn();
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email.toLowerCase(), password: parsed.data.password });
    setLoading(false);
    if (error) {
      const notConfirmed = /confirm/i.test(error.message);
      setUnconfirmed(notConfirmed);
      toast.error(notConfirmed ? "Please confirm your email first — check your inbox." : /rate|many/i.test(error.message) ? "Too many attempts. Wait a minute and try again." : "Wrong email or password. If you signed up with Google, use Continue with Google.");
      return;
    }
    navigate({ to: "/feed", replace: true });
  }

  async function resend() {
    const { error } = await supabase.auth.resend({ type: "signup", email: form.email.trim().toLowerCase(), options: { emailRedirectTo: `${window.location.origin}/auth` } });
    if (error) toast.error("Couldn't resend the email. Try again in a minute.");
    else toast.success("Confirmation email sent again.");
  }

  async function forgot() {
    const email = form.email.trim();
    if (!loginSchema.shape.email.safeParse(email).success) {
      setErrors({ email: "Enter your email above first" });
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error("Couldn't send the reset email. Try again later.");
    else toast.success("Check your inbox for a reset link.");
  }

  return (
    <main className="relative mx-auto min-h-screen max-w-md overflow-hidden px-6 pb-40 pt-6">
      <div className="flex items-center gap-4">
        <Link to="/auth" aria-label="Back" className="text-primary">
          <ArrowLeft className="size-7" />
        </Link>
        <Logo />
      </div>

      <form onSubmit={submit} className="relative z-10 mt-12 rounded-4xl bg-card px-6 py-8 shadow-soft">
        <div className="flex flex-col items-center text-center">
          <LogoMark className="h-14" />{/* official icon */}
          <h1 className="mt-4 text-3xl font-bold">Welcome back!</h1>
          <p className="mt-1 text-muted-foreground">Log in to your Whisly account</p>
        </div>
        <div className="mt-6 space-y-4">
          <Field
            label="Email"
            icon={<Mail />}
            type="email"
            autoComplete="email"
            placeholder="example@mail.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors["email"]}
          />
          <Field
            label="Password"
            icon={<Lock />}
            password
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors["password"]}
          />
        </div>
        <GradientButton type="submit" loading={loading} className="mt-6">
          Log in
        </GradientButton>
        {unconfirmed && (
          <button type="button" onClick={resend} className="mx-auto mt-3 block text-sm font-semibold text-primary">
            Resend confirmation email
          </button>
        )}
        <div className="my-5 flex items-center gap-4 px-6 text-sm font-semibold text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
        </div>
        <GoogleButton />
        <button type="button" onClick={forgot} className="mx-auto mt-5 block font-semibold text-primary">
          Forgot password?
        </button>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link to="/signup" className="font-semibold text-primary">
            Create account
          </Link>
        </p>
      </form>
      <WaveFooter />
    </main>
  );
}
