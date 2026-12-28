import type { ReactNode } from "react";
import { presetAvatarUrl } from "@/lib/avatar";
import { useI18n } from "@/lib/i18n";
import { FeaturedStoryActions } from "@/components/whisly/FeaturedStoryActions";
import featuredAudio from "@/assets/the-lie-i-still-carry.mp3.asset.json";
import betrayalAudio from "@/assets/betrayal.mp3.asset.json";
import joelAvatar from "@/assets/avatars/joel-humbersson.webp.asset.json";
import greedAudio from "@/assets/greed-leads-to-fraud-in-my-wallet.mp3.asset.json";
import armyAudio from "@/assets/a-tragedy-in-the-army.mp3.asset.json";
import uberAudio from "@/assets/the-uber-driver-and-greed.mp3.asset.json";
import sandyAudio from "@/assets/sandy-and-the-inheritance-injustice.mp3.asset.json";
import nightAudio from "@/assets/the-night-i-slept-home-alone.mp3.asset.json";
import brianAudio from "@/assets/brian-miller.mp3.asset.json";
import onodaAudio from "@/assets/hiroo-onoda.mp3.asset.json";
import loveAudio from "@/assets/eighty-years-of-love.mp3.asset.json";

const FEATURED_STORIES = [
  { id: "the-lie-i-still-carry", name: "Meli bsafon", avatar: "preset:a3", title: "The Lie I Still Carry", src: featuredAudio.url },
  { id: "betrayal", name: "Joel Humbersson", avatar: joelAvatar.url, title: "Betrayal", src: betrayalAudio.url },
  { id: "greed", name: "Gabriel Lanchos", avatar: "preset:a4", title: "Greed Leads to Fraud in My Wallet", src: greedAudio.url },
  { id: "army", name: "Peter Hampffman", avatar: "preset:a6", title: "A Tragedy in the Army", src: armyAudio.url },
  { id: "uber-driver", name: "Anonymous", avatar: "preset:a1", title: "The Uber Driver and Greed", src: uberAudio.url },
  { id: "sandy-inheritance", name: "Anonymous", avatar: "preset:a3", title: "Sandy and the Inheritance Injustice", src: sandyAudio.url },
  { id: "night-alone", name: "Anonymous", avatar: "preset:a5", title: "The Night I Slept Home Alone", src: nightAudio.url },
  { id: "brian-miller", name: "Anonymous", avatar: "preset:a2", title: "😂 Brian Miller: The Tenant Who Sold the Neighbors a $2 Million Dream!", src: brianAudio.url },
  { id: "hiroo-onoda", name: "Anonymous", avatar: "preset:a7", title: "😱 HIROO ONODA: THE SOLDIER WHO FOUGHT A WAR FOR 29 YEARS AFTER IT ENDED!", src: onodaAudio.url },
  { id: "eighty-years-love", name: "Anonymous", avatar: "preset:a8", title: "❤️ 80 YEARS OF LOVE: THE COUPLE WHO PROVED THAT TRUE LOVE CAN LAST A LIFETIME!", src: loveAudio.url },
] as const;

/** Owner-supplied sample stories, shown to every visitor and every signed-in member regardless of country. */
export function FeaturedStories({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <section aria-labelledby="featured-audio-title" className="mb-10">
      <h2 id="featured-audio-title" className="mb-4 flex items-center gap-2 text-sm font-medium text-primary animate-signal">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary shadow-glow" />
        {t("featuredAudioHeading")}
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {FEATURED_STORIES.map((story) => (
          <li key={story.id} className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7">
            <div className="flex items-center gap-3">
              <img src={story.avatar.startsWith("preset:") ? (presetAvatarUrl(story.avatar) ?? undefined) : story.avatar} alt="" loading="lazy" width={96} height={96} className="size-12 shrink-0 rounded-full object-cover" />
              <p className="min-w-0 flex-1 truncate font-medium">{story.name} <span aria-hidden="true">🌍</span></p>
              <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">{t("discoverSample")}</span>
            </div>
            <h3 className="mt-5 text-2xl font-medium">{story.title}</h3>
            <audio aria-label={story.title} controls preload="none" className="mt-5 w-full" src={story.src} />
            <FeaturedStoryActions storyKey={story.id} title={story.title} />
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
