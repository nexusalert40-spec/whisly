import { useQuery } from "@tanstack/react-query";
import { Bookmark, CalendarDays, Clock, Coins, Headphones, Heart, Mic, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

const nf = new Intl.NumberFormat();

export function AccountStats({ userId, credits }: { userId: string; credits: number }) {
  const { t } = useI18n();
  const { data } = useQuery({
    queryKey: ["account-stats", userId],
    queryFn: async () => {
      const [stories, saves] = await Promise.all([
        supabase.from("stories").select("id,title,plays_count,likes_count,duration_seconds,created_at").eq("user_id", userId),
        supabase.from("saves").select("story_id", { count: "exact", head: true }).eq("user_id", userId),
      ]);
      const rows = stories.data ?? [];
      const weekAgo = Date.now() - 7 * 864e5;
      const plays = rows.reduce((a, r) => a + r.plays_count, 0);
      return {
        count: rows.length,
        plays,
        likes: rows.reduce((a, r) => a + r.likes_count, 0),
        minutes: Math.round(rows.reduce((a, r) => a + r.duration_seconds, 0) / 60),
        week: rows.filter((r) => new Date(r.created_at).getTime() > weekAgo).length,
        saved: saves.count ?? 0,
        avg: rows.length ? Math.round(plays / rows.length) : 0,
        top: [...rows].sort((a, b) => b.plays_count - a.plays_count)[0],
        maxPlays: Math.max(1, ...rows.map((r) => r.plays_count)),
        recent: [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(-7),
      };
    },
  });

  const tiles = [
    { icon: Headphones, label: t("stTotalPlays"), value: data?.plays },
    { icon: Heart, label: t("stLikes"), value: data?.likes },
    { icon: Mic, label: t("stories"), value: data?.count },
    { icon: Clock, label: t("stMinutes"), value: data?.minutes },
    { icon: TrendingUp, label: t("stAvgPlays"), value: data?.avg },
    { icon: CalendarDays, label: t("stWeek"), value: data?.week },
    { icon: Bookmark, label: t("stSaved"), value: data?.saved },
    { icon: Coins, label: t("stCredits"), value: credits },
  ];

  return (
    <section className="mt-6">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-base font-semibold">{t("stOverview")}</h2>
        <span className="text-xs text-muted-foreground">{t("stSwipe")}</span>
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1">
        {tiles.map((x) => (
          <div key={x.label} className="w-[42%] shrink-0 snap-start rounded-2xl bg-card p-4 shadow-soft sm:w-40">
            <x.icon className="size-5 text-primary" />
            <p className="mt-3 text-2xl font-semibold tabular-nums" translate="no">{x.value === undefined ? "—" : nf.format(x.value)}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{x.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-2xl bg-card p-4 shadow-soft">
        <p className="text-sm font-semibold">{t("stTop")}</p>
        {data?.top ? (
          <>
            <p className="mt-1 truncate text-muted-foreground">{data.top.title}</p>
            <div className="mt-4 flex h-20 items-end gap-2" aria-hidden>
              {data.recent.map((r) => (
                <div key={r.id} className="flex-1 rounded-t-md bg-primary/80" style={{ height: `${Math.max(6, (r.plays_count / data.maxPlays) * 100)}%` }} title={r.title} />
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground" translate="no">{nf.format(data.top.plays_count)} · {t("plays")}</p>
          </>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">{t("stNoTop")}</p>
        )}
      </div>
    </section>
  );
}
