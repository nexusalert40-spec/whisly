import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { useMemo, useState } from "react";
import { ActivityIndicator, type GestureResponderEvent, Pressable, Share, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { deleteStory, likeStory, saveStory, unlikeStory, unsaveStory } from "@/lib/api.gen";
import { categoryLabel, languageLabel } from "@/lib/catalog";
import { tick } from "@/lib/haptics";
import { usePlayerControls, useStoryPlayback } from "@/lib/player";
import type { Story } from "@/lib/story-list";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { clock, stripPosition, voiceStrip } from "@/lib/voice";

import { ago, Initials } from "./parts";
import { Sheet, type SheetAction } from "./Sheet";

const BARS = 36;
const STRIP = 40;

function Action({ icon, android, label, count, active, onPress }: { icon: SFSymbol; android: AndroidSymbol; label: string; count?: number; active?: boolean; onPress: () => void }) {
  const colors = useThemeColors();
  const tint = active ? colors.primary : colors.mutedForeground;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={count === undefined ? label : `${label}, ${count}`}
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      className="min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-inline rounded-full px-stack active:bg-secondary"
    >
      <SymbolView {...symbolProps(icon, { android })} size={22} tintColor={tint} />
      {count !== undefined && count > 0 ? (
        <Text className="text-[15px]" style={{ color: tint, fontVariant: ["tabular-nums"] }}>
          {count}
        </Text>
      ) : null}
    </Pressable>
  );
}

/** One published story: who told it, what it is, its voice strip, and everything a listener can do with it. */
export function StoryCard({ story, onChange, onRemove }: { story: Story; onChange: (story: Story) => void; onRemove: (id: string) => void }) {
  const colors = useThemeColors();
  const toast = useToast();
  const controls = usePlayerControls();
  const now = useStoryPlayback(story.id);
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [width, setWidth] = useState(0);
  const heights = useMemo(() => voiceStrip(story.id, BARS), [story.id]);
  const length = now.length > 0 ? now.length : story.seconds;
  const part = length > 0 ? Math.min(1, now.seconds / length) : 0;
  const told = Math.round(part * BARS);
  const language = languageLabel(story.language);

  const flip = async (field: "liked" | "saved") => {
    const on = !story[field];
    tick();
    const next = field === "liked" ? { ...story, liked: on, likes: Math.max(0, story.likes + (on ? 1 : -1)) } : { ...story, saved: on };
    onChange(next);
    try {
      if (field === "liked") await (on ? likeStory({ id: story.id }) : unlikeStory({ id: story.id }));
      else await (on ? saveStory({ id: story.id }) : unsaveStory({ id: story.id }));
    } catch {
      onChange(story);
      toast.show({ message: "That didn't go through. Try again." });
    }
  };

  const share = async () => {
    try {
      await Share.share({ message: `"${story.title}" by ${story.authorName} on Whisly\n${story.shareUrl}` });
    } catch {
      toast.show({ message: "Sharing isn't available on this device" });
    }
  };

  const remove = async () => {
    try {
      await deleteStory({ id: story.id });
      if (now.id) controls.stop();
      onRemove(story.id);
      toast.show({ message: "Story deleted" });
    } catch {
      toast.show({ message: "Couldn't delete the story. Try again." });
    }
  };

  const actions: SheetAction[] = story.mine
    ? [{ label: "Delete story", destructive: true, onPress: () => setConfirm(true) }]
    : [
        { label: `View ${story.authorName}'s profile`, onPress: () => router.push({ pathname: "/member/[id]", params: { id: story.authorId } }) },
        { label: "Report story", destructive: true, onPress: () => router.push({ pathname: "/report", params: { story: story.id, title: story.title } }) },
      ];

  const seek = (event: GestureResponderEvent) => {
    if (now.id) controls.seek(stripPosition(event.nativeEvent.locationX, width));
    else controls.toggle(story.id);
  };

  return (
    <View className="mx-margin gap-item rounded-card bg-card p-inset">
      <View className="flex-row items-center gap-item">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${story.authorName}, open profile`}
          disabled={story.mine}
          onPress={() => router.push({ pathname: "/member/[id]", params: { id: story.authorId } })}
          className="min-h-[44px] flex-1 flex-row items-center gap-item active:opacity-70"
        >
          <Initials name={story.authorName} />
          <View className="flex-1">
            <Text className="font-outfit-medium text-[15px]" numberOfLines={1}>
              {story.mine ? "You" : story.authorName}
            </Text>
            <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
              {[ago(story.createdAt), categoryLabel(story.category), language].filter(Boolean).join(" · ")}
            </Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="More" onPress={() => setMenu(true)} className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-secondary">
          <SymbolView {...symbolProps("ellipsis", { android: "more_horiz" })} size={22} tintColor={colors.mutedForeground} />
        </Pressable>
      </View>

      <View className="gap-inline">
        <Text accessibilityRole="header" className="font-outfit-medium text-[17px]" style={{ lineHeight: 22 }}>
          {story.title}
        </Text>
        {story.description ? (
          <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }} numberOfLines={2}>
            {story.description}
          </Text>
        ) : null}
      </View>

      <View className="flex-row items-center gap-item">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={now.playing ? `Pause ${story.title}` : `Play ${story.title}`}
          disabled={!controls.available}
          onPress={() => {
            tick();
            controls.toggle(story.id);
          }}
          className="h-[48px] w-[48px] items-center justify-center rounded-full bg-primary active:opacity-80"
          style={{ opacity: controls.available ? 1 : 0.4 }}
        >
          {now.loading ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <SymbolView {...symbolProps(now.playing ? "pause.fill" : "play.fill")} size={24} tintColor={colors.primaryForeground} />
          )}
        </Pressable>
        <Pressable
          accessibilityRole="adjustable"
          accessibilityLabel="Story position"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(part * 100) }}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          onPress={seek}
          className="flex-1 flex-row items-center justify-between"
          style={{ height: STRIP }}
        >
          {heights.map((height, i) => (
            <View
              key={i}
              pointerEvents="none"
              style={{ width: 3, height: Math.max(4, height * STRIP), borderRadius: 1.5, backgroundColor: i < told ? colors.primary : colors.border }}
            />
          ))}
        </Pressable>
        <Text className="min-w-[36px] text-right text-[13px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {clock(now.id ? now.seconds : length)}
        </Text>
      </View>
      {now.failed ? <Text className="text-[13px] text-destructive">This story couldn't be played. Check your connection and try again.</Text> : null}

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-stack">
          <Action icon={story.liked ? "heart.fill" : "heart"} android="favorite" label={story.liked ? "Unlike" : "Like"} count={story.likes} active={story.liked} onPress={() => void flip("liked")} />
          <Action
            icon="bubble.left"
            android="chat_bubble"
            label="Comments"
            count={story.comments}
            onPress={() => router.push({ pathname: "/comments", params: { id: story.id, title: story.title } })}
          />
          <Action icon="square.and.arrow.up" android="share" label="Share" onPress={() => void share()} />
        </View>
        <Action icon={story.saved ? "bookmark.fill" : "bookmark"} android="bookmark" label={story.saved ? "Remove from saved" : "Save"} active={story.saved} onPress={() => void flip("saved")} />
      </View>

      <Sheet title={story.title} actions={actions} open={menu} onClose={() => setMenu(false)} />
      <Sheet
        title="Delete this story for everyone? This can't be undone."
        open={confirm}
        onClose={() => setConfirm(false)}
        actions={[
          { label: "Delete story", destructive: true, onPress: () => void remove() },
          { label: "Keep story", onPress: () => {} },
        ]}
      />
    </View>
  );
}
