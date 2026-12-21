import { Stack, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ago, Empty, Initials, ListSkeleton, LoadFailed } from "@/components/whisly/parts";
import { addStoryComment, deleteStoryComment, listStoryComments } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { space } from "@/lib/theme";

export default function CommentsScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const { ready } = useMember();
  const comments = useLoad(() => listStoryComments({ id }), ready && !!id);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const input = useRef<TextInputInstance>(null);

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const made = await addStoryComment({ id, body });
      setDraft("");
      comments.setData((d) => ({ comments: [...d.comments, made] }));
    } catch {
      toast.show({ message: "Your comment wasn't posted. Try again." });
    } finally {
      setSending(false);
    }
  };

  const remove = async (commentId: string) => {
    try {
      await deleteStoryComment({ id, commentId });
      comments.setData((d) => ({ comments: d.comments.filter((c) => c.id !== commentId) }));
    } catch {
      toast.show({ message: "Couldn't delete the comment. Try again." });
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}>
      <Stack.Screen options={{ headerShown: true, title: "Comments" }} />
      <FlatList
        className="flex-1 bg-background"
        data={comments.data?.comments ?? []}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          title ? (
            <Text className="px-margin pb-inset font-outfit-medium text-[17px]" style={{ lineHeight: 22 }}>
              {title}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          comments.failed ? <LoadFailed what="Comments" onRetry={() => void comments.reload()} /> : comments.data ? <Empty line="No comments yet. Be the first to say what this story meant to you." /> : <ListSkeleton />
        }
        renderItem={({ item }) => (
          <View className="flex-row gap-item px-margin">
            <Initials name={item.authorName} size={36} />
            <View className="flex-1">
              <Text className="text-[13px] text-muted-foreground">
                {item.mine ? "You" : item.authorName} · {ago(item.createdAt)}
              </Text>
              <Text className="text-[17px]" style={{ lineHeight: 22 }}>
                {item.body}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  if (item.mine) void remove(item.id);
                  else {
                    setDraft((d) => (d.startsWith(`@${item.authorName} `) ? d : `@${item.authorName} ${d}`));
                    input.current?.focus();
                  }
                }}
                className="min-h-[44px] justify-center self-start active:opacity-60"
              >
                <Text className={item.mine ? "text-[15px] text-destructive" : "text-[15px] text-primary"}>{item.mine ? "Delete" : "Reply"}</Text>
              </Pressable>
            </View>
          </View>
        )}
        contentContainerStyle={{ paddingVertical: space.inset }}
      />
      <View className="flex-row items-end gap-stack bg-background px-margin pt-stack" style={{ paddingBottom: insets.bottom + space.stack }}>
        <Input ref={input} value={draft} onChangeText={setDraft} placeholder="Add a comment" accessibilityLabel="Add a comment" multiline maxLength={500} className="max-h-[120px] flex-1" />
        <Button onPress={() => void send()} disabled={sending || !draft.trim()} style={{ opacity: sending || !draft.trim() ? 0.5 : 1 }}>
          Post
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
