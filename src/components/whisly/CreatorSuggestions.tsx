import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle, Play, UsersRound } from "lucide-react";
import type { CreatorSuggestion, RealCreator } from "@/lib/creator-suggestions";
import { useI18n } from "@/lib/i18n";
import { AvatarImage } from "@/components/whisly/EditProfile";
import { FollowButton } from "@/components/whisly/FollowButton";

export function CreatorSuggestions({ suggestions }: { suggestions: CreatorSuggestion[] }) {
  const { t } = useI18n();
  const hasSamples = suggestions.some((creator) => creator.kind === "sample");

  return (
    <section className="mt-5" aria-labelledby="creator-suggestions-title">
      <div className="flex items-start justify-between gap-3 px-1">
        <div>
          <h2 id="creator-suggestions-title" className="flex items-center gap-2 text-lg font-bold">
            <UsersRound className="size-5 text-primary" aria-hidden="true" />
            {t("discoverTitle")}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{t("discoverSubtitle")}</p>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground" translate="no">10</span>
      </div>

      <div className="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-1 sm:px-1" aria-label={t("discoverTitle")}>
        {suggestions.map((creator) => creator.kind === "real"
          ? <RealCreatorCard key={creator.id} creator={creator} />
          : <SampleCreatorCard key={creator.key} creator={ExtractSample(creator)} />)}
      </div>
      {hasSamples && <p className="mt-1 px-1 text-xs leading-5 text-muted-foreground">{t("discoverSampleNote")}</p>}
    </section>
  );
}

function ExtractSample(creator: Extract<CreatorSuggestion, { kind: "sample" }>) {
  return creator;
}

function SampleCreatorCard({ creator }: { creator: Extract<CreatorSuggestion, { kind: "sample" }> }) {
  const { t } = useI18n();
  return (
    <article className="flex w-[164px] shrink-0 snap-start flex-col rounded-3xl border border-border bg-card p-3 shadow-soft">
      <div className="relative mx-auto">
        <img
          src={creator.image}
          alt={`${t("discoverPortrait")} ${creator.name}`}
          width="144"
          height="144"
          loading="lazy"
          decoding="async"
          className="size-[104px] rounded-full object-cover brightness-105 saturate-110"
        />
        <span className="absolute bottom-1 right-1 size-5 rounded-full border-[3px] border-card bg-online animate-online" aria-hidden="true" />
        <span className="absolute inset-x-2 -bottom-2 rounded-full bg-card/95 px-2 py-0.5 text-center text-[10px] font-bold uppercase tracking-wide text-primary shadow-soft">
          {t("discoverSample")}
        </span>
      </div>
      <h3 className="mt-3 truncate text-sm font-bold" title={creator.name}>{creator.name}</h3>
      <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">{t(creator.titleKey)}</p>
      <span className="mt-2 w-fit rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">{t(creator.category)}</span>
    </article>
  );
}

function RealCreatorCard({ creator }: { creator: RealCreator }) {
  const { t } = useI18n();
  const name = creator.name;
  return (
    <article className="flex w-[164px] shrink-0 snap-start flex-col rounded-3xl border border-primary/20 bg-card p-3 shadow-soft">
      <div className="relative mx-auto">
        <AvatarImage path={creator.avatarUrl} className="size-[104px] rounded-full" />
        <span className="absolute bottom-1 right-1 size-5 rounded-full border-[3px] border-card bg-online animate-online" aria-hidden="true" />
        <span className="absolute inset-x-2 -bottom-2 rounded-full bg-card/95 px-2 py-0.5 text-center text-[10px] font-bold uppercase tracking-wide text-primary shadow-soft">
          {t("discoverTrending")}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-1">
        <h3 className="min-w-0 flex-1 truncate text-sm font-bold" title={name}>{name}</h3>
        <Link to="/messages" search={{ with: creator.id }} aria-label={`${t("messageCreator")} ${name}`} className="rounded-full p-1 text-primary transition hover:bg-secondary">
          <MessageCircle className="size-4" />
        </Link>
      </div>
      <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">{creator.title}</p>
      <div className="mt-2 flex items-center gap-3 text-xs font-medium text-muted-foreground">
        <span className="flex items-center gap-1"><Heart className="size-3.5 text-primary" aria-hidden="true" /> <span translate="no">{creator.likes}</span><span className="sr-only">{t("likesReceived")}</span></span>
        <span className="flex items-center gap-1"><Play className="size-3.5 text-primary" aria-hidden="true" /> <span translate="no">{creator.plays}</span><span className="sr-only">{t("plays")}</span></span>
      </div>
      <FollowButton userId={creator.id} className="mt-3 w-full" />
    </article>
  );
}
