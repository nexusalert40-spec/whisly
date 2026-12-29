import { View } from "react-native";

import { useTabPadding } from "@/components/whisly/TabScreen";

export const WEBSITE = "https://www.whisly.online/";

/** Quick view shows the same homepage in a frame; the phones use a native web view. */
export function WebsiteHome() {
  const { paddingTop, paddingBottom } = useTabPadding();
  return (
    <View className="flex-1 bg-background" style={{ paddingTop, paddingBottom }}>
      <iframe src={WEBSITE} title="Whisly" allow="autoplay; fullscreen" style={{ flex: 1, width: "100%", height: "100%", border: 0 }} />
    </View>
  );
}
