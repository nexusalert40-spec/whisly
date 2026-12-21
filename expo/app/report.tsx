import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { reportStory, submitReport } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { space } from "@/lib/theme";

export default function ReportScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  useMember();
  const { story, user, title } = useLocalSearchParams<{ story?: string; user?: string; title?: string }>();
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const about = story ? `the story "${title ?? ""}"` : user ? (title || "this member") : null;

  const send = async () => {
    const text = details.trim();
    if (!text) {
      setProblem("Say what happened so it can be reviewed.");
      return;
    }
    setSending(true);
    setProblem("");
    try {
      if (story) await reportStory({ id: story, reason: text.slice(0, 500) });
      else if (user) await submitReport({ kind: "user", targetUserId: user, details: text });
      else await submitReport({ kind: "problem", details: text });
      toast.show({ message: "Report sent. Thank you." });
      router.back();
    } catch {
      setProblem("Your report wasn't sent. Check your connection and try again.");
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ headerShown: true, title: about ? "Report" : "Report a problem" }} />
      <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.inset }}>
        <Text className="text-[17px]" style={{ lineHeight: 24 }}>
          {about ? `You're reporting ${about}. ` : ""}
          Every report goes to Whisly's owner for review. The person you report isn't told who sent it.
        </Text>
        <Input
          value={details}
          onChangeText={setDetails}
          placeholder={about ? "What is wrong with it?" : "What went wrong?"}
          accessibilityLabel="Details"
          multiline
          maxLength={story ? 500 : 1000}
          className="min-h-[140px]"
          style={{ textAlignVertical: "top" }}
        />
        {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
        <Button onPress={() => void send()} disabled={sending} style={{ opacity: sending ? 0.6 : 1 }}>
          {sending ? "Sending…" : "Send report"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
