import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { readAgreement, recordAgreement } from "@/lib/agreement";
import { firstScreen } from "@/lib/launch";
import { useSession } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";

// Long enough to recognise Whisly, short enough not to feel like a wait.
const HOLD = 1400;

/** What opens with the app: Whisly's icon while it reads what this phone already knows. */
export default function OpeningScreen() {
  const colors = useThemeColors();
  const { session, loading } = useSession();
  const signedIn = Boolean(session);

  useEffect(() => {
    if (loading) return;
    let live = true;
    const held = new Promise((resolve) => setTimeout(() => resolve(null), HOLD));
    void Promise.all([readAgreement(), held]).then(([agreement]) => {
      if (!live) return;
      const next = firstScreen(agreement, signedIn);
      if (next === "/home" && signedIn) void recordAgreement().catch(() => {});
      router.replace(next);
    });
    return () => {
      live = false;
    };
  }, [loading, signedIn]);

  return (
    <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.stage }}>
      <StatusBar style="light" />
      <Image
        source={require("../assets/icon.png")}
        accessibilityLabel="Whisly"
        contentFit="cover"
        style={{ width: 112, height: 112, borderRadius: 26 }}
      />
      <Text className="mt-inset font-outfit-light text-[34px]" style={{ color: colors.stageForeground, letterSpacing: 0.5, lineHeight: 42 }}>
        whisly
      </Text>
      <View className="mt-group flex-row items-center gap-stack">
        <ActivityIndicator color={colors.stageMuted} />
        <Text className="text-[15px]" style={{ color: colors.stageMuted }}>
          Getting things ready…
        </Text>
      </View>
    </View>
  );
}
