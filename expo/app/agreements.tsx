import { router } from "expo-router";
import * as Linking from "expo-linking";
import { SymbolView } from "expo-symbols";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { useState } from "react";
import { BackHandler, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { saveAgreement } from "@/lib/agreement";
import { getLinks } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

const points: { icon: SFSymbol; android: AndroidSymbol; title: string; body: string }[] = [
  {
    icon: "doc.text",
    android: "description",
    title: "Terms and privacy",
    body: "Whisly's Terms of Service and Privacy Policy say how your account, your recordings and your data are handled. They are the same ones as on whisly.online.",
  },
  {
    icon: "flag",
    android: "flag",
    title: "Reporting",
    body: "You can report a member or a problem at any time from the menu, or from a conversation. Every report goes to Whisly's owner for review.",
  },
  {
    icon: "hand.raised",
    android: "block",
    title: "Blocking",
    body: "You can block a member from a conversation. Once blocked, you and that member can no longer message each other.",
  },
];

export default function AgreementsScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const readTerms = async () => {
    try {
      const { legal } = await getLinks();
      await Linking.openURL(legal);
    } catch {
      toast.show({ message: "The terms couldn't be opened. Try again." });
    }
  };

  const agree = async () => {
    setBusy(true);
    try {
      await saveAgreement();
      router.replace("/sign-in");
    } catch {
      setBusy(false);
      toast.show({ message: "Your choice couldn't be saved. Try again." });
    }
  };

  const decline = () => {
    if (Platform.OS === "android") BackHandler.exitApp();
    else toast.show({ message: "Whisly needs your agreement to continue." });
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ ...readable, paddingTop: insets.top + space.group, paddingHorizontal: space.margin, paddingBottom: space.group }}
      >
        <Text accessibilityRole="header" className="font-outfit-medium text-[34px]" style={{ lineHeight: 41, letterSpacing: -0.4 }}>
          Before you start
        </Text>
        <Text className="mt-stack text-[17px] text-muted-foreground" style={{ lineHeight: 24 }}>
          Whisly is a place for real voices. Here is what you agree to, and how to speak up when something is wrong.
        </Text>

        {points.map((point) => (
          <View key={point.title} className="mt-group flex-row gap-item">
            <SymbolView {...symbolProps(point.icon, { android: point.android })} size={26} tintColor={colors.primary} />
            <View className="flex-1">
              <Text className="font-outfit-medium text-[17px]">{point.title}</Text>
              <Text className="mt-inline text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
                {point.body}
              </Text>
            </View>
          </View>
        ))}

        <Button variant="ghost" className="mt-group self-start px-0" onPress={() => void readTerms()}>
          Read the full terms and privacy policy
        </Button>
      </ScrollView>

      <View style={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: insets.bottom + space.inset }} className="gap-stack">
        <Button disabled={busy} onPress={() => void agree()}>
          Agree and continue
        </Button>
        <Button variant="ghost" onPress={decline}>
          Decline
        </Button>
      </View>
    </View>
  );
}
