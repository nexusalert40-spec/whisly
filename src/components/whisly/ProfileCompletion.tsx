import { Link } from "@tanstack/react-router";
import { BadgeCheck, ChevronRight, MailWarning } from "lucide-react";
import { profileCompletion, type CompletionProfile } from "@/lib/profile-completion";
import { useI18n } from "@/lib/i18n";

/** Progress ring + checklist of missing profile steps, like Facebook's "complete your profile". */
export function ProfileCompletion({ profile, emailVerified, compact = false }: { profile: CompletionProfile; emailVerified: boolean; compact?: boolean }) {
  const { t } = useI18n();
  const { percent, missing } = profileCompletion(profile, emailVerified);
  const r = 22, c = 2 * Math.PI * r;
  return (
    <section className="mt-4 rounded-2xl bg-card p-4 shadow-soft">
      <div className="flex items-center gap-4">
        <div className="relative size-14 shrink-0" translate="no">
          <svg viewBox="0 0 52 52" className="size-14 -rotate-90">
            <circle cx="26" cy="26" r={r} fill="none" strokeWidth="5" className="stroke-secondary" />
            <circle cx="26" cy="26" r={r} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-primary transition-all duration-700"
              strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums">{percent}%</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold">{percent === 100 ? t("pcDone") : t("pcTitle")}</p>
          <p className="text-sm text-muted-foreground">{percent === 100 ? t("vfComplete") : t("pcHint")}</p>
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
            {emailVerified ? (
              <span className="flex items-center gap-1 rounded-full bg-soft px-2 py-0.5 text-primary"><span aria-hidden><BadgeCheck className="size-3.5" /></span><span>{t("vfEmail")}</span></span>
            ) : (
              <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-muted-foreground"><span aria-hidden><MailWarning className="size-3.5" /></span><span>{t("vfEmailNo")}</span></span>
            )}
            {percent === 100 && (
              <span className="flex items-center gap-1 rounded-full bg-soft px-2 py-0.5 text-primary"><span aria-hidden><BadgeCheck className="size-3.5" /></span><span>{t("vfComplete")}</span></span>
            )}
          </div>
        </div>
      </div>
      {missing.length > 0 && !compact && (
        <ul className="mt-3 flex flex-col gap-1">
          {missing.slice(0, 4).map((s) => (
            <li key={s}>
              <Link to={s === "pcEmail" ? "/account/security" : "/account/personal"} className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm transition hover:bg-soft">
                <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                <span className="flex-1">{t(s)}</span>
                <span className="text-xs font-semibold text-primary">+10%</span>
                <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {missing.length > 0 && compact && (
        <Link to="/account/personal" className="mt-3 flex h-10 items-center justify-center rounded-full bg-gradient-cta text-sm font-semibold text-primary-foreground shadow-glow">
          {t("pcContinue")}
        </Link>
      )}
    </section>
  );
}
