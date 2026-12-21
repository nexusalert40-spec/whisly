import * as Linking from "expo-linking";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Row, SectionTitle } from "@/components/whisly/parts";
import { Sheet } from "@/components/whisly/Sheet";
import { deleteMyAccount, getLinks, getMyProfile, listBlockedUsers, unblockUser } from "@/lib/api.gen";
import { languageLabel } from "@/lib/catalog";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { usePlayerControls } from "@/lib/player";
import { signOut } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const player = usePlayerControls();
  const { ready, session } = useMember();
  const profile = useLoad(getMyProfile, ready);
  const blocked = useLoad(listBlockedUsers, ready);
  const [confirm, setConfirm] = useState(false);

  const leave = async () => {
    player.stop();
    await signOut().catch(() => {});
    router.replace("/sign-in");
  };

  const erase = async () => {
    try {
      await deleteMyAccount({ confirm: "DELETE" });
      await leave();
    } catch {
      toast.show({ message: "Your account couldn't be deleted. Try again." });
    }
  };

  const openLegal = async () => {
    try {
      const links = await getLinks();
      await Linking.openURL(links.legal);
    } catch {
      toast.show({ message: "The page couldn't be opened. Check your connection." });
    }
  };

  const unblock = async (userId: string) => {
    try {
      await unblockUser({ userId });
      blocked.setData((d) => ({ blocked: d.blocked.filter((b) => b.userId !== userId) }));
    } catch {
      toast.show({ message: "Couldn't unblock. Try again." });
    }
  };

  const people = blocked.data?.blocked ?? [];
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: "Menu and settings" }} />
      <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}>
        <SectionTitle>Account</SectionTitle>
        <Row label="Signed in as" value={session?.user.email ?? ""} icon="person.circle" android="account_circle" />
        <Row label="Edit profile" icon="pencil" android="edit" onPress={() => router.push("/edit-profile")} />
        <Row label="Balance" icon="creditcard" android="credit_card" onPress={() => router.push("/wallet")} last />

        <SectionTitle>Preferences</SectionTitle>
        <Row label="Language" value={languageLabel(profile.data?.preferredLanguage ?? null) ?? "English"} icon="globe" android="language" onPress={() => router.push("/language")} />
        <Row label="Country" value={profile.data?.countryName ?? ""} icon="mappin.and.ellipse" android="location_on" onPress={() => router.push("/country")} last />

        <SectionTitle>Safety</SectionTitle>
        <Row label="Report a problem" icon="flag" android="flag" onPress={() => router.push("/report")} last={!people.length} />
        {people.map((b, i) => (
          <Row key={b.userId} label={b.name} value="Blocked" last={i === people.length - 1} trailing={<Text className="text-[17px] text-primary">Unblock</Text>} onPress={() => void unblock(b.userId)} />
        ))}

        <SectionTitle>Whisly</SectionTitle>
        <Row label="About Whisly" icon="info.circle" android="info" onPress={() => router.push("/about")} />
        <Row label="Terms and privacy" icon="doc.text" android="description" onPress={() => void openLegal()} last />

        <View style={{ height: space.group }} />
        <Row label="Sign out" icon="rectangle.portrait.and.arrow.right" android="logout" onPress={() => void leave()} />
        <Row label="Delete account" destructive icon="trash" android="delete" onPress={() => setConfirm(true)} last />
      </ScrollView>
      <Sheet
        title="Delete your account, stories and messages for good? This can't be undone."
        open={confirm}
        onClose={() => setConfirm(false)}
        actions={[
          { label: "Delete my account", destructive: true, onPress: () => void erase() },
          { label: "Keep my account", onPress: () => {} },
        ]}
      />
    </>
  );
}
