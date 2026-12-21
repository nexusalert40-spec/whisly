import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { useEffect, useState } from "react";
import { FlatList, Pressable, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { ago, Empty, Initials, ListSkeleton, LoadFailed } from "@/components/whisly/parts";
import { TabTitle, useTabPadding } from "@/components/whisly/TabScreen";
import { listConversations, listNotifications, markNotificationsRead, type ListConversationsOutput, type ListNotificationsOutput } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

type Alert = ListNotificationsOutput["notifications"][number];
type Conversation = ListConversationsOutput["conversations"][number];
type View_ = "alerts" | "messages";

const kinds: Record<string, { icon: SFSymbol; android: AndroidSymbol; text: (a: Alert) => string }> = {
  like: { icon: "heart.fill", android: "favorite", text: () => "liked your story" },
  comment: { icon: "bubble.left", android: "chat_bubble", text: () => "commented on your story" },
  follow: { icon: "person.badge.plus", android: "person_add", text: () => "started following you" },
  gift: { icon: "gift", android: "redeem", text: (a) => (a.amount ? `sent you ${a.amount} credits` : "sent you a gift") },
  message: { icon: "paperplane", android: "send", text: () => "sent you a message" },
};
const other = { icon: "bell" as SFSymbol, android: "notifications" as AndroidSymbol, text: () => "has news for you" };

export default function ActivityScreen() {
  const colors = useThemeColors();
  const padding = useTabPadding();
  const { ready } = useMember();
  const [view, setView] = useState<View_>("alerts");
  const alerts = useLoad(listNotifications, ready);
  const chats = useLoad(listConversations, ready);

  // Alerts count as read once they have been on screen.
  const unreadIds = view === "alerts" ? (alerts.data?.notifications.filter((n) => !n.read).map((n) => n.id) ?? []) : [];
  const unreadKey = unreadIds.join(",");
  useEffect(() => {
    if (!unreadKey) return;
    const timer = setTimeout(() => void markNotificationsRead({ ids: unreadKey.split(",").slice(0, 100) }).catch(() => {}), 1200);
    return () => clearTimeout(timer);
  }, [unreadKey]);

  const waiting = chats.data?.conversations.reduce((n, c) => n + c.unread, 0) ?? 0;
  const header = (
    <View>
      <TabTitle title="Activity" />
      <View className="px-margin pb-item">
        <SegmentedControl<View_>
          options={[
            { label: "Notifications", value: "alerts" },
            { label: waiting > 0 ? `Messages (${waiting})` : "Messages", value: "messages" },
          ]}
          value={view}
          onChange={setView}
        />
      </View>
    </View>
  );
  const line = (last: boolean) => (last ? undefined : { borderBottomWidth: hairline, borderBottomColor: colors.border });

  if (view === "alerts") {
    const rows = alerts.data?.notifications ?? [];
    return (
      <FlatList
        className="flex-1 bg-background"
        data={rows}
        keyExtractor={(n) => n.id}
        ListHeaderComponent={header}
        ListEmptyComponent={
          alerts.failed ? <LoadFailed what="Notifications" onRetry={() => void alerts.reload()} /> : alerts.data ? <Empty line="Likes, comments, new followers and gifts will show up here." /> : <ListSkeleton />
        }
        renderItem={({ item, index }) => {
          const kind = kinds[item.kind] ?? other;
          const who = item.actorName ?? "Someone";
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${who} ${kind.text(item)}, ${ago(item.createdAt)}${item.read ? "" : ", new"}`}
              disabled={!item.actorId}
              onPress={() => {
                if (!item.actorId) return;
                if (item.kind === "message") router.push({ pathname: "/thread", params: { peer: item.actorId, name: who } });
                else router.push({ pathname: "/member/[id]", params: { id: item.actorId } });
              }}
              className="min-h-[64px] flex-row items-center gap-item pl-margin active:bg-secondary"
            >
              <SymbolView {...symbolProps(kind.icon, { android: kind.android })} size={24} tintColor={item.read ? colors.mutedForeground : colors.primary} />
              <View className="min-h-[64px] flex-1 justify-center py-stack pr-margin" style={line(index === rows.length - 1)}>
                <Text className="text-[17px]" style={{ lineHeight: 22 }}>
                  <Text className="font-outfit-medium text-[17px]">{who}</Text> {kind.text(item)}
                </Text>
                <Text className="text-[13px] text-muted-foreground">{ago(item.createdAt)}</Text>
              </View>
            </Pressable>
          );
        }}
        contentContainerStyle={padding}
      />
    );
  }

  const rows: Conversation[] = chats.data?.conversations ?? [];
  return (
    <FlatList
      className="flex-1 bg-background"
      data={rows}
      keyExtractor={(c) => c.peerId}
      ListHeaderComponent={header}
      ListEmptyComponent={
        chats.failed ? (
          <LoadFailed what="Messages" onRetry={() => void chats.reload()} />
        ) : chats.data ? (
          <Empty line="No conversations yet. Open a member's profile to send the first message." action={{ label: "Find people", onPress: () => router.navigate("/discover") }} />
        ) : (
          <ListSkeleton />
        )
      }
      renderItem={({ item, index }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.name}, ${item.unread > 0 ? `${item.unread} unread, ` : ""}${item.lastBody}`}
          onPress={() => router.push({ pathname: "/thread", params: { peer: item.peerId, name: item.name } })}
          className="min-h-[72px] flex-row items-center gap-item pl-margin active:bg-secondary"
        >
          <Initials name={item.name} size={44} />
          <View className="min-h-[72px] flex-1 flex-row items-center gap-item pr-margin" style={line(index === rows.length - 1)}>
            <View className="flex-1">
              <Text className="font-outfit-medium text-[17px]" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className={item.unread > 0 ? "text-[15px] text-foreground" : "text-[15px] text-muted-foreground"} numberOfLines={1}>
                {item.lastFromMe ? "You: " : ""}
                {item.lastBody}
              </Text>
            </View>
            <View className="items-end gap-inline">
              <Text className="text-[13px] text-muted-foreground">{ago(item.lastAt)}</Text>
              {item.unread > 0 ? (
                <View className="min-w-[22px] items-center rounded-full bg-primary px-stack">
                  <Text className="font-outfit-medium text-[13px] text-primary-foreground">{item.unread > 99 ? "99+" : String(item.unread)}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </Pressable>
      )}
      contentContainerStyle={padding}
    />
  );
}
