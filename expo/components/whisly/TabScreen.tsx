import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Text } from "@/components/ui/Text";
import { space } from "@/lib/theme";

/** The title line at the top of a tab, with room for one or two actions at its end. */
export function TabTitle({ title, brand, children }: { title: string; brand?: boolean; children?: ReactNode }) {
  return (
    <View className="min-h-[52px] flex-row items-center justify-between px-margin">
      <Text accessibilityRole="header" className={brand ? "font-outfit-light text-[28px]" : "font-outfit-semibold text-[28px]"} style={{ lineHeight: 36, letterSpacing: brand ? 0.5 : -0.3 }}>
        {title}
      </Text>
      <View className="flex-row items-center gap-stack">{children}</View>
    </View>
  );
}

/** Padding for the scroll content of a tab: clear of the status bar above and the tab bar below. */
export function useTabPadding() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return { paddingTop: insets.top + space.stack, paddingBottom: clearance + space.group };
}
