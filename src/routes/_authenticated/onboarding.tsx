import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { User } from "lucide-react";
import { toast } from "sonner";
import { Logo, WaveFooter } from "@/components/whisly/Logo";
import { Field, GradientButton } from "@/components/whisly/fields";
import { CountrySelect } from "@/components/whisly/CountrySelect";
import { isCountryCode } from "@/lib/countries";
import { detectCountry } from "@/lib/geo.functions";
import { useProfile } from "@/hooks/use-profile";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { Checkbox } from "@/components/ui/checkbox";
import { LEGAL_UPDATED, requireLegalAcceptance } from "@/lib/legal";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Complete your profile — Whisly" },
      { name: "description", content: "Tell us where you're from to see stories near you." },
      { property: "og:title", content: "Complete your profile — Whisly" },
      { property: "og:description", content: "Tell us where you're from to see stories near you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

function Onboarding() {
  const { data: profile } = useProfile();
  const { applyCountry, t } = useI18n();
  const [accepted, setAccepted] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      if (profile.country) setCountry(profile.country);
    }
  }, [profile]);

  // Pre-select the country from the visitor's IP; the user can still change it.
  useEffect(() => {
    if (!profile || profile.country) return;
    let alive = true;
    detectCountry().then(({ country: c }) => {
      if (!alive || !c || !isCountryCode(c)) return;
      setCountry((cur) => {
        if (cur) return cur;
        applyCountry(c, true);
        return c;
      });
    }).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    try { requireLegalAcceptance(accepted); } catch { toast.error(t("legalRequired")); return; }
    if (!isCountryCode(country)) { setError("Choose your country"); return; }
    if (!profile) return;
    setLoading(true);
    const consent = await supabase.auth.updateUser({ data: { legal_version: LEGAL_UPDATED, legal_accepted_at: new Date().toISOString() } });
    if (consent.error) { setLoading(false); toast.error(consent.error.message); return; }
    const { error } = await supabase
      .from("profiles")
      .update({ country, name: name.trim().slice(0, 100) })
      .eq("id", profile.id);
    setLoading(false);
    if (error) { toast.error("Couldn't save. Please try again."); return; }
    await qc.invalidateQueries({ queryKey: ["profile"] });
    navigate({ to: "/feed", replace: true });
  }

  return (
    <main className="relative mx-auto min-h-screen max-w-md overflow-hidden px-6 pb-40 pt-8">
      <Logo />
      <form onSubmit={save} className="relative z-10 mt-10 space-y-4 rounded-4xl bg-card px-6 py-8 shadow-soft">
        <h1 className="text-2xl font-bold">One last step</h1>
        <p className="text-muted-foreground">Your feed shows stories from your country.</p>
        <Field label="Full name" icon={<User />} value={name} onChange={(e) => setName(e.target.value)} />
        <CountrySelect value={country} onChange={(c) => { setCountry(c); applyCountry(c, true); }} error={error} />
        <div className="flex items-start gap-3">
          <Checkbox id="onboarding-agreement" checked={accepted} onCheckedChange={(checked) => setAccepted(checked === true)} />
          <label htmlFor="onboarding-agreement" className="text-sm leading-5">{t("legalConsent")} <Link to="/legal" className="text-primary underline">{t("legalTitle")}</Link></label>
        </div>
        <GradientButton type="submit" loading={loading} disabled={!accepted}>Continue</GradientButton>
      </form>
      <WaveFooter />
    </main>
  );
}
