import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ListSkeleton, LoadFailed } from "@/components/whisly/parts";
import { getMyProfile, updateMyProfile } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { space } from "@/lib/theme";

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { ready } = useMember();
  const profile = useLoad(getMyProfile, ready);
  const [name, setName] = useState<string | null>(null);
  const [bio, setBio] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const loaded = profile.data;

  useEffect(() => {
    // Fill the fields once; later reloads don't overwrite what is being typed.
    if (!loaded) return;
    setName((n) => n ?? loaded.name);
    setBio((b) => b ?? loaded.bio);
  }, [loaded]);

  const save = async () => {
    const next = (name ?? "").trim();
    if (!next) {
      setProblem("Your name can't be empty.");
      return;
    }
    setSaving(true);
    setProblem("");
    try {
      await updateMyProfile({ name: next, bio: (bio ?? "").trim() });
      toast.show({ message: "Profile saved" });
      router.back();
    } catch {
      setProblem("Your profile couldn't be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ headerShown: true, title: "Edit profile" }} />
      <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.inset }}>
        {!loaded ? (
          profile.failed ? (
            <LoadFailed what="Your profile" onRetry={() => void profile.reload()} />
          ) : (
            <ListSkeleton rows={3} />
          )
        ) : (
          <>
            <View className="gap-stack">
              <Text className="font-outfit-medium text-[15px]">Name</Text>
              <Input value={name ?? ""} onChangeText={setName} maxLength={100} accessibilityLabel="Name" autoComplete="name" />
            </View>
            <View className="gap-stack">
              <Text className="font-outfit-medium text-[15px]">About you</Text>
              <Input value={bio ?? ""} onChangeText={setBio} maxLength={300} multiline accessibilityLabel="About you" placeholder="A few words listeners will see" className="min-h-[110px]" style={{ textAlignVertical: "top" }} />
              <Text className="text-[13px] text-muted-foreground">{(bio ?? "").length}/300</Text>
            </View>
            {loaded.username ? <Text className="text-[13px] text-muted-foreground">Your username @{loaded.username}, photo and privacy choices are managed on whisly.online and apply here too.</Text> : null}
            {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
            <Button onPress={() => void save()} disabled={saving} style={{ opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
