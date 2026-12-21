import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { Empty, Initials, ListSkeleton, LoadFailed } from "@/components/whisly/parts";
import { StoryCard } from "@/components/whisly/StoryCard";
import { TabTitle, useTabPadding } from "@/components/whisly/TabScreen";
import { getMyProfile } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { useStoryList } from "@/lib/story-list";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

type Shelf = "mine" | "saved";

function Stat({ value, label, onPress }: { value: number; label: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole={onPress ? "button" : "text"} accessibilityLabel={`${value} ${label}`} disabled={!onPress} onPress={onPress} className="min-h-[52px] flex-1 items-center justify-center rounded-control active:bg-secondary">
      <Text className="font-outfit-semibold text-[22px]" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const colors = useThemeColors();
  const padding = useTabPadding();
  const { ready, session } = useMember();
  const me = session?.user.id;
  const [shelf, setShelf] = useState<Shelf>("mine");
  const profile = useLoad(getMyProfile, ready);
  const stories = useStoryList(shelf === "mine" && me ? { authorId: me, limit: 20 } : { saved: true, limit: 30 }, ready);
  const p = profile.data;

  const header = (
    <View>
      <TabTitle title="Profile">
        <Pressable accessibilityRole="button" accessibilityLabel="Menu and settings" onPress={() => router.push("/settings")} className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-secondary">
          <SymbolView {...symbolProps("line.3.horizontal", { android: "menu" })} size={26} tintColor={colors.foreground} />
        </Pressable>
      </TabTitle>
      {p ? (
        <View className="gap-inset px-margin">
          <View className="flex-row items-center gap-inset">
            <Initials name={p.name} size={72} />
            <View className="flex-1">
              <Text className="font-outfit-semibold text-[22px]" style={{ lineHeight: 28 }} numberOfLines={2}>
                {p.name}
              </Text>
              <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
                {[p.username ? `@${p.username}` : null, p.countryName || null].filter(Boolean).join(" · ") || "Whisly member"}
              </Text>
            </View>
          </View>
          {p.bio ? (
            <Text className="text-[15px]" style={{ lineHeight: 21 }}>
              {p.bio}
            </Text>
          ) : null}
          <View className="flex-row rounded-card bg-card p-stack">
            <Stat value={p.stories} label="Stories" />
            <Stat value={p.followers} label="Followers" onPress={() => router.push({ pathname: "/follows", params: { kind: "followers" } })} />
            <Stat value={p.following} label="Following" onPress={() => router.push({ pathname: "/follows", params: { kind: "following" } })} />
          </View>
          <Button variant="tinted" onPress={() => router.push("/edit-profile")}>
            Edit profile
          </Button>
        </View>
      ) : profile.failed ? (
        <LoadFailed what="Your profile" onRetry={() => void profile.reload()} />
      ) : (
        <ListSkeleton rows={2} />
      )}
      <View className="px-margin pb-item pt-group">
        <SegmentedControl<Shelf>
          options={[
            { label: "My stories", value: "mine" },
            { label: "Saved", value: "saved" },
          ]}
          value={shelf}
          onChange={setShelf}
        />
      </View>
    </View>
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={stories.stories ?? []}
      keyExtractor={(s) => s.id}
      renderItem={({ item }) => (
        <StoryCard
          story={item}
          onChange={(next) => (shelf === "saved" && !next.saved ? stories.remove(next.id) : stories.change(next))}
          onRemove={(id) => {
            stories.remove(id);
            void profile.reload();
          }}
        />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={
        stories.failed ? (
          <LoadFailed what="Stories" onRetry={() => void stories.reload()} />
        ) : stories.stories ? (
          shelf === "mine" ? (
            <Empty line="You haven't published a story yet." action={{ label: "Record a story", onPress: () => router.navigate("/create") }} />
          ) : (
            <Empty line="Stories you save appear here." action={{ label: "Browse stories", onPress: () => router.navigate("/discover") }} />
          )
        ) : (
          <ListSkeleton rows={3} />
        )
      }
      ListFooterComponent={stories.loadingMore ? <ActivityIndicator color={colors.mutedForeground} /> : undefined}
      onEndReached={() => void stories.loadMore()}
      onEndReachedThreshold={0.4}
      ItemSeparatorComponent={() => <View style={{ height: space.item }} />}
      contentContainerStyle={padding}
    />
  );
}
