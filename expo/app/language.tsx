import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Row } from "@/components/whisly/parts";
import { getMe, updateMyLanguage } from "@/lib/api.gen";
import { LANGUAGES } from "@/lib/catalog";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function LanguageScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { ready } = useMember();
  const me = useLoad(getMe, ready);
  const current = me.data?.preferredLanguage ?? "en";

  const choose = async (id: string) => {
    if (id === current) return;
    me.setData((d) => ({ ...d, preferredLanguage: id }));
    try {
      await updateMyLanguage({ preferredLanguage: id });
    } catch {
      me.setData((d) => ({ ...d, preferredLanguage: current }));
      toast.show({ message: "Your language couldn't be saved. Try again." });
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: "Language" }} />
      <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingTop: space.inset, paddingBottom: insets.bottom + space.group }}>
        {LANGUAGES.map((l, i) => (
          <Row
            key={l.id}
            label={l.label}
            last={i === LANGUAGES.length - 1}
            trailing={l.id === current ? <SymbolView {...symbolProps("checkmark")} size={20} tintColor={colors.primary} /> : undefined}
            onPress={() => void choose(l.id)}
          />
        ))}
        <Text className="px-margin pt-inset text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
          This is saved to your account, so whisly.online opens in it too. The app's own screens are in English for now.
        </Text>
      </ScrollView>
    </>
  );
}
