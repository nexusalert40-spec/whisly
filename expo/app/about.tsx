import * as Linking from "expo-linking";
import { Stack } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Row } from "@/components/whisly/parts";
import { getLinks } from "@/lib/api.gen";
import { space } from "@/lib/theme";

const CONTACT = "nexusalert40@gmail.com";

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const open = async (pick: "site" | "legal") => {
    try {
      const links = await getLinks();
      await Linking.openURL(links[pick]);
    } catch {
      toast.show({ message: "The page couldn't be opened. Check your connection." });
    }
  };
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: "About Whisly" }} />
      <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}>
        <View className="gap-item px-margin py-group">
          <Text className="font-outfit-light text-[34px]" style={{ lineHeight: 42, letterSpacing: 0.5 }}>
            whisly
          </Text>
          <Text className="font-outfit-medium text-[22px]" style={{ lineHeight: 28 }}>
            Every Voice Has a Story.
          </Text>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 24 }}>
            Whisly is a place to tell a true story in your own voice, in up to three minutes, and to hear real stories from people in your country. Listen. Share. Connect.
          </Text>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 24 }}>
            Whisly was founded by Bensaha S. A. (BSA), its sole owner. Your account, stories and messages here are the same as on whisly.online.
          </Text>
        </View>
        <Row label="Visit whisly.online" icon="globe" android="language" onPress={() => void open("site")} />
        <Row label="Terms and privacy" icon="doc.text" android="description" onPress={() => void open("legal")} />
        <Row label="Contact" value={CONTACT} icon="envelope" android="mail" onPress={() => void Linking.openURL(`mailto:${CONTACT}`).catch(() => toast.show({ message: `Write to ${CONTACT}` }))} last />
      </ScrollView>
    </>
  );
}
