import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Empty, Initials, ListSkeleton, LoadFailed } from "@/components/whisly/parts";
import { FollowButton } from "@/components/whisly/people";
import { Sheet } from "@/components/whisly/Sheet";
import { StoryCard } from "@/components/whisly/StoryCard";
import { blockUser, getMember, unblockUser } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { useStoryList } from "@/lib/story-list";
import { space, useThemeColors } from "@/lib/theme";

export default function MemberScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ready } = useMember();
  const member = useLoad(() => getMember({ id }), ready && !!id);
  const stories = useStoryList({ authorId: id, limit: 20 }, ready && !!id);
  const [menu, setMenu] = useState(false);
  const m = member.data;

  const setBlocked = async (blocked: boolean) => {
    try {
      await (blocked ? blockUser({ userId: id }) : unblockUser({ userId: id }));
      member.setData((d) => ({ ...d, blocked, following: blocked ? false : d.following }));
      toast.show({ message: blocked ? "Member blocked" : "Member unblocked" });
      if (blocked) void stories.reload();
    } catch {
      toast.show({ message: "That didn't go through. Try again." });
    }
  };

  const header = m ? (
    <View className="items-center gap-item px-margin pb-group">
      <Initials name={m.name} size={88} />
      <Text accessibilityRole="header" className="text-center font-outfit-semibold text-[22px]" style={{ lineHeight: 28 }}>
        {m.name}
      </Text>
      {m.isMe ? (
        <Button variant="tinted" onPress={() => router.navigate("/profile")}>
          Open my profile
        </Button>
      ) : m.blocked ? (
        <Button variant="tinted" onPress={() => void setBlocked(false)}>
          Unblock
        </Button>
      ) : (
        <View className="flex-row items-center gap-stack">
          {m.following || m.canFollow ? <FollowButton memberId={m.id} following={m.following} onChange={(following) => member.setData((d) => ({ ...d, following }))} /> : null}
          <Button variant="tinted" onPress={() => router.push({ pathname: "/thread", params: { peer: m.id, name: m.name } })}>
            Message
          </Button>
          <Button variant="ghost" accessibilityLabel="More options" onPress={() => setMenu(true)}>
            More
          </Button>
        </View>
      )}
      {!m.isMe && !m.blocked && !m.following && !m.canFollow ? (
        <Text className="text-center text-[13px] text-muted-foreground">This member isn't open to new followers from your country.</Text>
      ) : null}
    </View>
  ) : member.failed ? (
    <LoadFailed what="This profile" onRetry={() => void member.reload()} />
  ) : (
    <ListSkeleton rows={2} />
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: m?.name ?? "Profile" }} />
      <FlatList
        className="flex-1 bg-background"
        data={m && !m.blocked ? (stories.stories ?? []) : []}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => <StoryCard story={item} onChange={stories.change} onRemove={stories.remove} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          !m ? undefined : m.blocked ? (
            <Empty line="You blocked this member, so their stories and messages are hidden." />
          ) : stories.failed ? (
            <LoadFailed what="Stories" onRetry={() => void stories.reload()} />
          ) : stories.stories ? (
            <Empty line="No stories you can hear from this member yet." />
          ) : (
            <ListSkeleton rows={3} />
          )
        }
        ListFooterComponent={stories.loadingMore ? <ActivityIndicator color={colors.mutedForeground} /> : undefined}
        onEndReached={() => void stories.loadMore()}
        onEndReachedThreshold={0.4}
        ItemSeparatorComponent={() => <View style={{ height: space.item }} />}
        contentContainerStyle={{ paddingTop: space.group, paddingBottom: insets.bottom + space.group }}
      />
      <Sheet
        title={m?.name}
        open={menu}
        onClose={() => setMenu(false)}
        actions={[
          { label: "Report member", destructive: true, onPress: () => router.push({ pathname: "/report", params: { user: id, title: m?.name ?? "" } }) },
          { label: "Block member", destructive: true, onPress: () => void setBlocked(true) },
        ]}
      />
    </>
  );
}
