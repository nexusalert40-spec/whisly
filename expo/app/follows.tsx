import { Stack, useLocalSearchParams } from "expo-router";
import { FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty, ListSkeleton, LoadFailed } from "@/components/whisly/parts";
import { MemberRow } from "@/components/whisly/people";
import { listFollows } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { space } from "@/lib/theme";

export default function FollowsScreen() {
  const insets = useSafeAreaInsets();
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const which = kind === "following" ? "following" : "followers";
  const { ready } = useMember();
  const list = useLoad(() => listFollows({ kind: which }), ready);
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: which === "following" ? "Following" : "Followers" }} />
      <FlatList
        className="flex-1 bg-background"
        data={list.data?.members ?? []}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <MemberRow id={item.id} name={item.name} />}
        ListEmptyComponent={
          list.failed ? (
            <LoadFailed what="This list" onRetry={() => void list.reload()} />
          ) : list.data ? (
            <Empty line={which === "following" ? "You aren't following anyone yet." : "No followers yet. Publishing a story is the best way to be found."} />
          ) : (
            <ListSkeleton />
          )
        }
        contentContainerStyle={{ paddingTop: space.stack, paddingBottom: insets.bottom + space.group }}
      />
    </>
  );
}
