import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Logo } from "@/components/whisly/Logo";
import { EditProfile } from "@/components/whisly/EditProfile";
import { CountrySelect } from "@/components/whisly/CountrySelect";
import { profileQuery, useEmailVerified, useProfile } from "@/hooks/use-profile";
import { HelpButton } from "@/components/whisly/HelpButton";
import { ProfileCompletion } from "@/components/whisly/ProfileCompletion";
import { ageFrom, PHONE_RE, suggestUsernames } from "@/lib/profile-completion";
import { LANGS, useI18n, type Lang } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/account_/personal")({
  head: () => ({
    meta: [
      { title: "Personal information — Whisly" },
      { name: "description", content: "Edit your Whisly profile details and choose what others can see." },
      { property: "og:title", content: "Personal information — Whisly" },
      { property: "og:description", content: "Edit your Whisly profile details and choose what others can see." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Personal,
});

const schema = z.object({
  first_name: z.string().trim().max(50),
  last_name: z.string().trim().max(50),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_.]{3,30}$/, "Username: 3–30 letters, numbers, _ or .").or(z.literal("")),
  city: z.string().trim().max(80),
  birth_date: z.string(),
  gender: z.enum(["", "female", "male", "other", "prefer_not"]),
  bio: z.string().trim().max(300, "Bio: max 300 characters"),
  country: z.string().min(2),
  preferred_language: z.string(),
  phone: z.string().trim().max(20).refine((v) => v === "" || PHONE_RE.test(v), "phone"),
});

type Form = { first_name: string; last_name: string; username: string; city: string; birth_date: string; gender: string; bio: string; country: string; preferred_language: string; phone: string };
const EMPTY: Form = { first_name: "", last_name: "", username: "", city: "", birth_date: "", gender: "", bio: "", country: "", preferred_language: "", phone: "" };

const input = "w-full rounded-2xl border border-border bg-background px-4 py-3 text-base outline-none transition focus:border-primary";

function Personal() {
  const { t, setLang, applyCountry } = useI18n();
  const { data: p, isError, refetch } = useProfile();
  const emailVerified = useEmailVerified();
  const [ideas, setIdeas] = useState<string[]>([]);
  const qc = useQueryClient();
  const [f, setF] = useState<Form>(EMPTY);
  const [vis, setVis] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!p) return;
    setF({
      first_name: p.first_name || p.name.split(" ")[0] || "", last_name: p.last_name || p.name.split(" ").slice(1).join(" "), username: p.username ?? "", city: p.city ?? "",
      birth_date: p.birth_date ?? "", gender: p.gender ?? "", bio: p.bio ?? "", country: p.country ?? "",
      preferred_language: p.preferred_language ?? "", phone: p.phone ?? "",
    });
    setVis({ show_country: p.show_country, show_city: p.show_city, show_bio: p.show_bio, show_birth_date: p.show_birth_date, show_gender: p.show_gender, show_support_activity: p.show_support_activity, web_public: p.web_public, discoverable: p.discoverable });
  }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Offer free usernames built from the names while the field is empty.
  useEffect(() => {
    if (!p || f.username) { setIdeas([]); return; }
    const candidates = suggestUsernames(f.first_name || p.name.split(" ")[0] || "", f.last_name || "", p.id.charCodeAt(0) * 31 + p.id.charCodeAt(1));
    let live = true;
    const timer = setTimeout(async () => {
      const free: string[] = [];
      for (const u of candidates) {
        const { data } = await supabase.rpc("username_available", { _username: u });
        if (data) free.push(u);
      }
      if (live) setIdeas(free.slice(0, 3));
    }, 400);
    return () => { live = false; clearTimeout(timer); };
  }, [p?.id, f.first_name, f.last_name, f.username]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p)
    return isError ? (
      <main className="mx-auto max-w-md px-5 pt-24 text-center">
        <p>{t("acLoadError")}</p>
        <button onClick={() => void refetch()} className="mt-4 rounded-full bg-secondary px-4 py-2 font-semibold">{t("retry")}</button>
      </main>
    ) : <Loader2 className="mx-auto mt-24 size-6 animate-spin text-primary" />;
  const age = ageFrom(f.birth_date);
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF((o) => ({ ...o, [k]: e.target.value }));

  async function save() {
    const r = schema.safeParse(f);
    if (!r.success) {
      const msg = r.error.issues[0]?.message;
      toast.error(msg === "phone" ? t("acPhoneInvalid") : msg ?? t("errForm"));
      return;
    }
    const v = r.data;
    if (vis["web_public"] && !v.username) { toast.error(t("webNote")); return; }
    setBusy(true);
    try {
      if (v.username) {
        const { data: ok } = await supabase.rpc("username_available", { _username: v.username });
        if (!ok) throw new Error(t("acUsernameTaken"));
      }
      const patch = {
        first_name: v.first_name, last_name: v.last_name,
        name: [v.first_name, v.last_name].filter(Boolean).join(" ") || p!.name,
        username: v.username || null, city: v.city || null, birth_date: v.birth_date || null,
        gender: v.gender || null, bio: v.bio, country: v.country,
        preferred_language: v.preferred_language || null, phone: v.phone || null, ...vis,
      };
      const { error } = await supabase.from("profiles").update(patch).eq("id", p!.id);
      if (error) throw new Error(error.code === "23505" ? t("acUsernameTaken") : error.message);
      qc.setQueryData(profileQuery.queryKey, (old: any) => (old ? { ...old, ...patch } : old));
      if (v.preferred_language) setLang(v.preferred_language as Lang);
      else applyCountry(v.country, true);
      toast.success(t("profileSaved"));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const toggles: [string, Parameters<typeof t>[0]][] = [
    ["show_country", "acShowCountry"], ["show_city", "acShowCity"], ["show_bio", "acShowBio"],
    ["show_birth_date", "acShowBirth"], ["show_gender", "acShowGender"], ["show_support_activity", "acShowSupport"], ["discoverable", "discoverOptIn"],
  ];

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 pb-16 pt-5 sm:px-6">
      <header className="flex items-center gap-2">
        <Link to="/account" aria-label={t("back")} className="rounded-full p-2 transition hover:bg-secondary"><ArrowLeft className="size-5 rtl:rotate-180" /></Link>
        <Logo />
        <HelpButton topic="Personal" className="ms-auto" />
      </header>
      <h1 className="mt-6 text-2xl font-bold">{t("acPersonal")}</h1>
      <ProfileCompletion profile={{ ...p, ...f, avatar_url: p.avatar_url }} emailVerified={emailVerified} />

      <section className="mt-4 flex items-center gap-4 rounded-3xl bg-card p-4 shadow-soft">
        <EditProfile profile={p} />
        <div className="min-w-0 text-sm">
          <p className="font-semibold">{t("changePhoto")}</p>
          <p className="text-muted-foreground">{t("acMemberSince")} {new Date(p.created_at).toLocaleDateString()}</p>
        </div>
      </section>

      <section className="mt-4 grid gap-4 rounded-3xl bg-card p-4 shadow-soft sm:grid-cols-2 sm:p-5">
        <Field label={t("firstName")}><input className={input} value={f.first_name ?? ""} onChange={set("first_name")} maxLength={50} /></Field>
        <Field label={t("lastName")}><input className={input} value={f.last_name ?? ""} onChange={set("last_name")} maxLength={50} /></Field>
        <Field label={t("acUsername")}>
          <input className={input} value={f.username ?? ""} onChange={set("username")} maxLength={30} placeholder="your_name" autoCapitalize="none" />
          {ideas.length > 0 && (
            <span className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">{t("acUsernameSuggest")}:</span>
              {ideas.map((u) => (
                <button key={u} type="button" onClick={() => setF((o) => ({ ...o, username: u }))} className="rounded-full bg-soft px-2.5 py-1 font-semibold text-primary" translate="no">@{u}</button>
              ))}
            </span>
          )}
        </Field>
        <Field label={t("acEmail")}>
          <div className="flex items-center gap-2">
            <input className={`${input} text-muted-foreground`} value={p.email ?? ""} readOnly />
            <Link to="/account/security" className="shrink-0 text-sm font-semibold text-primary">{t("acChange")}</Link>
          </div>
        </Field>
        <CountrySelect value={f.country ?? ""} onChange={(v: string) => setF((o) => ({ ...o, country: v }))} />
        <Field label={`${t("acCity")} · ${t("acOptional")}`}><input className={input} value={f.city ?? ""} onChange={set("city")} maxLength={80} /></Field>
        <Field label={`${t("acBirth")} · ${t("acOptional")}`}>
          <input type="date" className={input} value={f.birth_date ?? ""} onChange={set("birth_date")} max={new Date(Date.now() - 13 * 365.25 * 864e5).toISOString().slice(0, 10)} />
          {age !== null && <span className="mt-1 block text-xs text-muted-foreground">{t("acAge").replace("{n}", String(age))}</span>}
        </Field>
        <Field label={`${t("acPhone")} · ${t("acOptional")}`}>
          <input type="tel" inputMode="tel" autoComplete="tel" className={input} value={f.phone ?? ""} onChange={set("phone")} maxLength={20} placeholder="+213 555 12 34 56" dir="ltr" />
          <span className="mt-1 block text-xs text-muted-foreground">{t("acPhoneHint")}</span>
        </Field>
        <Field label={`${t("acGender")} · ${t("acOptional")}`}>
          <select className={input} value={f.gender ?? ""} onChange={set("gender")}>
            <option value="">—</option>
            <option value="female">{t("acFemale")}</option>
            <option value="male">{t("acMale")}</option>
            <option value="other">{t("acOther")}</option>
            <option value="prefer_not">{t("acPreferNot")}</option>
          </select>
        </Field>
        <Field label={t("language")}>
          <select className={input} value={f.preferred_language ?? ""} onChange={set("preferred_language")}>
            <option value="">{t("acAuto")}</option>
            {LANGS.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label={t("acBio")}>
            <textarea className={`${input} min-h-24`} value={f.bio ?? ""} onChange={set("bio")} maxLength={300} />
            <p className="mt-1 text-end text-xs text-muted-foreground">{(f.bio ?? "").length}/300</p>
          </Field>
        </div>
      </section>

      <section className="mt-4 rounded-3xl bg-card p-4 shadow-soft sm:p-5">
        <h2 className="font-bold">{t("acVisibility")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("acVisibilityNote")}</p>
        <ul className="mt-3 divide-y divide-border">
          {toggles.map(([k, label]) => (
            <li key={k} className="flex items-center justify-between gap-3 py-3">
              <span className="text-sm">{t(label)}</span>
              <input type="checkbox" aria-label={t(label)} className="size-5 accent-primary" checked={!!vis[k]} onChange={(e) => setVis((o) => ({ ...o, [k]: e.target.checked }))} />
            </li>
          ))}
        </ul>
        <p className="mt-2 rounded-2xl bg-secondary px-3 py-2 text-xs leading-5 text-muted-foreground">{t("discoverOptInHint")}</p>
        <label className="mt-5 flex items-center justify-between gap-3 text-sm font-semibold">
          {t("webPublish")}
          <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={!!vis["web_public"]} onChange={e=>setVis(old=>({...old,web_public:e.target.checked}))} />
        </label>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("webNote")}</p>
        {p?.web_public && p.username && <Link className="mt-2 block text-primary" to="/members/$handle" params={{handle:p.username}}>@{p.username}</Link>}
      </section>

      <button onClick={save} disabled={busy} className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-cta font-semibold text-primary-foreground shadow-glow transition hover:brightness-110 disabled:opacity-60">
        {busy && <Loader2 className="size-4 animate-spin" />} {t("saveChanges")}
      </button>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
