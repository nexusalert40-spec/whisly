import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from "react-native";

import { ListSkeleton, LoadFailed, Empty, SectionTitle } from "@/components/whisly/parts";
import { CreatorCard } from "@/components/whisly/people";
import { StoryCard } from "@/components/whisly/StoryCard";
import { TabTitle, useTabPadding } from "@/components/whisly/TabScreen";
import { Text } from "@/components/ui/Text";
import { discoverMembers, getMyProfile } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { tick } from "@/lib/haptics";
import { useLoad } from "@/lib/load";
import { usePlayerControls, useStoryPlayback } from "@/lib/player";
import { type Story, useStoryList } from "@/lib/story-list";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { useUnread } from "@/lib/unread";
import { clock } from "@/lib/voice";

/** A trending story, small enough to sit several in a row: tap to hear it. */
function TrendingCard({ story }: { story: Story }) {
  const colors = useThemeColors();
  const controls = usePlayerControls();
  const now = useStoryPlayback(story.id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${now.playing ? "Pause" : "Play"} ${story.title}, by ${story.authorName}`}
      disabled={!controls.available}
      onPress={() => {
        tick();
        controls.toggle(story.id);
      }}
      className="w-[220px] gap-item rounded-card p-inset active:opacity-80"
      style={{ backgroundColor: colors.stage }}
    >
      <Text className="font-outfit-medium text-[17px]" style={{ color: colors.stageForeground, lineHeight: 22, minHeight: 44 }} numberOfLines={2}>
        {story.title}
      </Text>
      <View className="flex-row items-center gap-stack">
        <View className="h-[36px] w-[36px] items-center justify-center rounded-full" style={{ backgroundColor: colors.spotlight }}>
          {now.loading ? <ActivityIndicator color={colors.stage} /> : <SymbolView {...symbolProps(now.playing ? "pause.fill" : "play.fill")} size={18} tintColor={colors.stage} />}
        </View>
        <View className="flex-1">
          <Text className="text-[13px]" style={{ color: colors.stageMuted }} numberOfLines={1}>
            {story.authorName}
          </Text>
          <Text className="text-[13px]" style={{ color: colors.stageMuted, fontVariant: ["tabular-nums"] }}>
            {clock(now.id ? now.seconds : story.seconds)} · {story.likes} {story.likes === 1 ? "like" : "likes"}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useThemeColors();
  const padding = useTabPadding();
  const { ready } = useMember();
  const feed = useStoryList({ limit: 20 }, ready);
  const trending = useStoryList({ sort: "trending", limit: 6 }, ready);
  const creators = useLoad(() => discoverMembers(), ready);
  const unread = useUnread();
  const profile = useLoad(getMyProfile, ready);
  const needsCountry = profile.data ? !profile.data.country : false;
  useEffect(() => {
    // The feed is filed by country, so a new account chooses one before anything else.
    if (needsCountry) router.push("/country");
  }, [needsCountry]);

  const header = (
    <View>
      <TabTitle title="whisly" brand>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={unread > 0 ? `Messages and alerts, ${unread} unread` : "Messages and alerts"}
          onPress={() => router.navigate("/activity")}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-secondary"
        >
          <SymbolView {...symbolProps("bubble.left", { android: "chat_bubble" })} size={24} tintColor={colors.foreground} />
          {unread > 0 ? <View pointerEvents="none" className="bg-primary" style={{ position: "absolute", top: 8, right: 8, width: 10, height: 10, borderRadius: 5 }} /> : null}
        </Pressable>
      </TabTitle>

      {trending.stories?.length ? (
        <View>
          <SectionTitle>Trending</SectionTitle>
          <FlatList
            horizontal
            data={trending.stories}
            keyExtractor={(s) => s.id}
            renderItem={({ item }) => <TrendingCard story={item} />}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.item }}
          />
        </View>
      ) : null}

      {creators.data?.members.length ? (
        <View>
          <SectionTitle>Recommended creators</SectionTitle>
          <FlatList
            horizontal
            data={creators.data.members}
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => (
              <CreatorCard
                member={item}
                onChange={(following) => creators.setData((d) => ({ members: d.members.map((m) => (m.id === item.id ? { ...m, following } : m)) }))}
              />
            )}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.item }}
          />
        </View>
      ) : null}

      <SectionTitle>New voices</SectionTitle>
    </View>
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={feed.stories ?? []}
      keyExtractor={(s) => s.id}
      renderItem={({ item }) => <StoryCard story={item} onChange={feed.change} onRemove={feed.remove} />}
      ListHeaderComponent={header}
      ListEmptyComponent={
        feed.failed ? (
          <LoadFailed what="Stories" onRetry={() => void feed.reload()} />
        ) : feed.stories ? (
          <Empty line="No stories from your country yet. Yours can be the first voice people hear." action={{ label: "Record a story", onPress: () => router.navigate("/create") }} />
        ) : (
          <ListSkeleton />
        )
      }
      ListFooterComponent={feed.loadingMore ? <ActivityIndicator color={colors.mutedForeground} /> : undefined}
      onEndReached={() => void feed.loadMore()}
      onEndReachedThreshold={0.4}
      refreshControl={<RefreshControl refreshing={false} onRefresh={() => void Promise.all([feed.reload(), trending.reload(), creators.reload()])} tintColor={colors.primary} />}
      ItemSeparatorComponent={() => <View style={{ height: space.item }} />}
      contentContainerStyle={padding}
    />
  );
}
