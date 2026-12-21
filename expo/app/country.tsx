import { router, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Empty, ListSkeleton, LoadFailed, Row } from "@/components/whisly/parts";
import { getMyProfile, listCountries, updateMyProfile } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { space } from "@/lib/theme";

export default function CountryScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { ready } = useMember();
  const countries = useLoad(listCountries, ready);
  const profile = useLoad(getMyProfile, ready);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const all = countries.data?.countries;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (all ?? []).filter((c) => !q || c.name.toLowerCase().includes(q));
  }, [all, query]);

  const choose = async (code: string, name: string) => {
    if (saving) return;
    setSaving(true);
    try {
      await updateMyProfile({ country: code });
      toast.show({ message: `Country set to ${name}` });
      router.back();
    } catch {
      toast.show({ message: "Your country couldn't be saved. Try again." });
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ headerShown: true, title: "Country" }} />
      <FlatList
        className="flex-1 bg-background"
        data={shown}
        keyExtractor={(c) => c.code}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View className="gap-stack px-margin pb-item pt-inset">
            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
              Your feed, search and suggestions show people and stories from this country. New stories you publish are filed under it.
            </Text>
            <Input value={query} onChangeText={setQuery} placeholder="Search countries" accessibilityLabel="Search countries" autoCorrect={false} />
          </View>
        }
        renderItem={({ item, index }) => (
          <Row label={item.name} value={profile.data?.country === item.code ? "Current" : ""} last={index === shown.length - 1} onPress={() => void choose(item.code, item.name)} />
        )}
        ListEmptyComponent={countries.failed ? <LoadFailed what="Countries" onRetry={() => void countries.reload()} /> : all ? <Empty line={`No country matches "${query.trim()}".`} /> : <ListSkeleton />}
        contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}
      />
    </KeyboardAvoidingView>
  );
}
