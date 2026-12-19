import { SymbolView } from "expo-symbols";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { hairline, space, useThemeColors } from "@/lib/theme";

export type MenuScreen = "/messages" | "/notifications" | "/account" | "/wallet" | "/language" | "/settings" | "/about" | "/report";

const items: { screen: MenuScreen; label: string; icon: SFSymbol; android: AndroidSymbol }[] = [
  { screen: "/messages", label: "Messages", icon: "bubble.left", android: "chat_bubble" },
  { screen: "/notifications", label: "Notifications", icon: "bell", android: "notifications" },
  { screen: "/account", label: "Account", icon: "person.circle", android: "account_circle" },
  { screen: "/wallet", label: "Balance", icon: "creditcard", android: "credit_card" },
  { screen: "/language", label: "Language", icon: "globe", android: "language" },
  { screen: "/settings", label: "Settings", icon: "gearshape", android: "settings" },
  { screen: "/about", label: "About Whisly", icon: "info.circle", android: "info" },
  { screen: "/report", label: "Report a problem", icon: "flag", android: "flag" },
];

/** The menu button on the home screen and the list it drops down: everything that isn't listening. */
export function HomeMenu({ messages, alerts, onOpen }: { messages: number; alerts: number; onOpen: (screen: MenuScreen) => void }) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const waiting = messages + alerts;
  const count = (screen: MenuScreen) => (screen === "/messages" ? messages : screen === "/notifications" ? alerts : 0);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={waiting > 0 ? `Menu, ${waiting} unread` : "Menu"}
        onPress={() => {
          tick();
          setOpen(true);
        }}
        className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps("line.3.horizontal", { android: "menu" })} size={28} tintColor={colors.stageForeground} />
        {waiting > 0 ? (
          <View
            pointerEvents="none"
            style={{ position: "absolute", top: 8, right: 6, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.spotlight }}
          />
        ) : null}
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel="Close menu" onPress={() => setOpen(false)} style={{ flex: 1 }}>
          <View
            accessibilityViewIsModal
            className="overflow-hidden rounded-card bg-card"
            style={{
              position: "absolute",
              top: insets.top + space.inset + 44,
              right: space.margin,
              width: 260,
              maxHeight: "80%",
              borderWidth: hairline,
              borderColor: colors.border,
              shadowColor: colors.foreground,
              shadowOpacity: 0.18,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 10 },
              elevation: 12,
            }}
          >
            <ScrollView>
              {items.map((item, i) => {
                const unread = count(item.screen);
                return (
                  <Pressable
                    key={item.screen}
                    accessibilityRole="menuitem"
                    accessibilityLabel={unread > 0 ? `${item.label}, ${unread} unread` : item.label}
                    onPress={() => {
                      setOpen(false);
                      onOpen(item.screen);
                    }}
                    className="min-h-[52px] flex-row items-center gap-item px-inset active:bg-secondary"
                    style={i === items.length - 1 ? undefined : { borderBottomWidth: hairline, borderBottomColor: colors.border }}
                  >
                    <SymbolView {...symbolProps(item.icon, { android: item.android })} size={22} tintColor={colors.foreground} />
                    <Text className="flex-1 text-[17px]">{item.label}</Text>
                    {unread > 0 ? (
                      <View className="min-w-[24px] items-center rounded-full bg-primary px-stack py-[2px]">
                        <Text className="font-outfit-medium text-[13px] text-primary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                          {unread > 99 ? "99+" : String(unread)}
                        </Text>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
