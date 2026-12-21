import { Stack } from "expo-router";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { ago, Empty, ListSkeleton, LoadFailed, SectionTitle } from "@/components/whisly/parts";
import { getWallet } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { hairline, space, useThemeColors } from "@/lib/theme";

export default function WalletScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { ready } = useMember();
  const wallet = useLoad(getWallet, ready);
  const w = wallet.data;
  const history = w?.history ?? [];

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: "Balance" }} />
      <FlatList
        className="flex-1 bg-background"
        data={history}
        keyExtractor={(h) => h.id}
        ListHeaderComponent={
          w ? (
            <View>
              <View className="mx-margin mt-inset gap-stack rounded-card p-inset" style={{ backgroundColor: colors.stage }}>
                <Text className="text-[15px]" style={{ color: colors.stageMuted }}>
                  Whisly credits
                </Text>
                <Text className="font-outfit-light text-[56px]" style={{ color: colors.stageForeground, lineHeight: 66, fontVariant: ["tabular-nums"] }}>
                  {w.credits.toLocaleString()}
                </Text>
                <Text className="text-[15px]" style={{ color: colors.stageMuted, lineHeight: 21 }}>
                  {w.giftCredits.toLocaleString()} received as gifts · 1 credit = US$1
                </Text>
              </View>
              <Text className="px-margin pt-inset text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
                {w.memberUntil && new Date(w.memberUntil).getTime() > Date.now()
                  ? `Membership: ${w.accountLevel}, until ${new Date(w.memberUntil).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}. `
                  : ""}
                Buying credits, memberships and sending gifts are coming soon. Your balance and history are kept and are the same as on whisly.online.
              </Text>
              <SectionTitle>History</SectionTitle>
            </View>
          ) : undefined
        }
        ListEmptyComponent={wallet.failed ? <LoadFailed what="Your balance" onRetry={() => void wallet.reload()} /> : w ? <Empty line="No credits sent or received yet." /> : <ListSkeleton />}
        renderItem={({ item, index }) => (
          <View
            className="min-h-[60px] flex-row items-center gap-item bg-card px-margin"
            style={index === history.length - 1 ? undefined : { borderBottomWidth: hairline, borderBottomColor: colors.border }}
          >
            <View className="flex-1">
              <Text className="text-[17px]" numberOfLines={1}>
                {item.received ? `From ${item.otherName}` : `To ${item.otherName}`}
              </Text>
              <Text className="text-[13px] text-muted-foreground">{ago(item.createdAt)}</Text>
            </View>
            <Text className={item.received ? "font-outfit-medium text-[17px] text-primary" : "font-outfit-medium text-[17px]"} style={{ fontVariant: ["tabular-nums"] }}>
              {item.received ? "+" : "−"}
              {item.amount}
            </Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}
      />
    </>
  );
}
