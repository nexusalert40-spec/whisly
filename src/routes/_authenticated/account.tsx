import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity, ArrowLeft, Bell, Bookmark, ChevronRight, CreditCard, HandCoins, IdCard, LogOut, MessageCircle,
  Mic, Settings, ShieldCheck, ShieldHalf, Trash2, UserRound, Users, Wallet, Banknote,
} from "lucide-react";
import { Logo } from "@/components/whisly/Logo";
import { BottomNav } from "@/components/whisly/BottomNav";
import { AvatarImage, EditProfile } from "@/components/whisly/EditProfile";
import { HelpButton } from "@/components/whisly/HelpButton";
import { ProfileCompletion } from "@/components/whisly/ProfileCompletion";
import { AccountStats } from "@/components/whisly/AccountStats";
import { useEmailVerified, useProfile } from "@/hooks/use-profile";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My account — Whisly" },
      { name: "description", content: "Manage your Whisly profile, privacy, messages and account." },
      { property: "og:title", content: "My account — Whisly" },
      { property: "og:description", content: "Manage your Whisly profile, privacy, messages and account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountMenu,
});

type Item = { icon: typeof Bell; key: Parameters<ReturnType<typeof useI18n>["t"]>[0]; to?: string; danger?: boolean };

function AccountMenu() {
  const { t } = useI18n();
  const { data: profile, isError, refetch } = useProfile();
  const emailVerified = useEmailVerified();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: isAdmin } = useQuery({
    queryKey: ["is-admin", profile?.id],
    enabled: !!profile,
    queryFn: async () => (await supabase.rpc("has_role", { _user_id: profile!.id, _role: "admin" })).data ?? false,
  });

  const groups: Item[][] = [
    [
      { icon: UserRound, key: "acMyProfile", to: "/profile" },
      { icon: IdCard, key: "acPersonal", to: "/account/personal" },
      { icon: Mic, key: "acRecordings", to: "/profile" },
      { icon: MessageCircle, key: "acMessages", to: "/messages" },
      { icon: Bell, key: "acNotifications", to: "/notifications" },
    ],
    [
      { icon: Activity, key: "acActivity" },
      { icon: Wallet, key: "acWallet", to: "/wallet" },
      { icon: CreditCard, key: "acPaymentMethods", to: "/credits" },
      { icon: Banknote, key: "acWithdrawals", to: "/wallet" },
      { icon: Bookmark, key: "acSaved" },
      { icon: HandCoins, key: "acSupport" },
      { icon: Users, key: "acFollowers" },
    ],
    [
      { icon: ShieldCheck, key: "acPrivacy", to: "/account/security" },
      { icon: Settings, key: "acSettings", to: "/account/personal" },
      { icon: Trash2, key: "acDelete", to: "/account/security", danger: true },
    ],
  ];

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 pb-28 pt-5 sm:px-6 lg:pb-10">
      <header className="flex items-center gap-2">
        <Link to="/profile" aria-label={t("back")} className="rounded-full p-2 transition hover:bg-secondary">
          <ArrowLeft className="size-5 rtl:rotate-180" />
        </Link>
        <Logo />
        <HelpButton topic="Account" className="ms-auto" />
      </header>

      {isError && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-card p-4 text-sm shadow-soft">
          <span>{t("acLoadError")}</span>
          <button onClick={() => void refetch()} className="rounded-full bg-secondary px-3 py-1.5 font-semibold">{t("retry")}</button>
        </div>
      )}

      <section className="mt-6 flex min-w-0 items-center gap-4 rounded-2xl bg-card p-4 shadow-soft">
        {profile ? <EditProfile profile={profile} size="size-14" showButton={false} /> : <AvatarImage path={null} className="size-14 shrink-0" />}
        <Link to="/account/personal" className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold">{profile?.name || "Whisly user"}</p>
          <p className="truncate text-sm text-muted-foreground">
            {profile?.username ? `@${profile.username}` : profile?.email}
          </p>
        </Link>
        <Link to="/account/personal" aria-label={t("acPersonal")} className="shrink-0 rounded-full p-2 text-muted-foreground transition hover:bg-secondary">
          <ChevronRight className="size-5 rtl:rotate-180" />
        </Link>
      </section>

      {profile && <ProfileCompletion profile={profile} emailVerified={emailVerified} />}

      {profile && <AccountStats userId={profile.id} credits={profile.credits ?? 0} />}

      {groups.map((g, i) => (
        <ul key={i} className="mt-4 divide-y divide-border overflow-hidden rounded-2xl bg-card shadow-soft">
          {g.map((it) => {
            const inner = (
              <>
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${it.danger ? "bg-destructive/10 text-destructive" : "bg-soft text-primary"}`}>
                  <it.icon className="size-[18px]" />
                </span>
                <span className={`min-w-0 flex-1 truncate font-medium ${it.danger ? "text-destructive" : ""}`}>{t(it.key)}</span>
                {it.to ? (
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
                ) : (
                  <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">{t("acNext")}</span>
                )}
              </>
            );
            return (
              <li key={it.key}>
                {it.to ? (
                  <Link to={it.to} className="flex min-h-14 items-center gap-3 px-4 py-2 transition hover:bg-soft">{inner}</Link>
                ) : (
                  <div aria-disabled className="flex min-h-14 items-center gap-3 px-4 py-2 opacity-60">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      ))}

      <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl bg-card shadow-soft">
        {isAdmin && (
          <li>
            <Link to="/admin" className="flex min-h-14 items-center gap-3 px-4 py-2 transition hover:bg-soft">
              <span className="flex size-9 items-center justify-center rounded-full bg-soft text-primary"><ShieldHalf className="size-[18px]" /></span>
              <span className="flex-1 font-medium">{t("acAdmin")}</span>
              <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" />
            </Link>
          </li>
        )}
        <li>
          <button onClick={signOut} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-start transition hover:bg-soft">
            <span className="flex size-9 items-center justify-center rounded-full bg-soft text-primary"><LogOut className="size-[18px] rtl:rotate-180" /></span>
            <span className="flex-1 font-medium">{t("signOut")}</span>
          </button>
        </li>
      </ul>
      <BottomNav active="profile" />
    </main>
  );
}
