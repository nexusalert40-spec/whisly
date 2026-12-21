import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { FlatList, type FlatList as FlatListType, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { ago, Empty, ListSkeleton, LoadFailed } from "@/components/whisly/parts";
import { listMessages, markConversationRead, sendMessage, type ListMessagesOutput } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { space } from "@/lib/theme";

type Message = ListMessagesOutput["messages"][number];

export default function ThreadScreen() {
  const insets = useSafeAreaInsets();
  const { peer, name } = useLocalSearchParams<{ peer: string; name?: string }>();
  const { ready } = useMember();
  const thread = useLoad(() => listMessages({ peerId: peer }), ready && !!peer);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const list = useRef<FlatListType<Message>>(null);
  const messages = thread.data?.messages ?? [];
  const count = messages.length;
  const { reload } = thread;

  useEffect(() => {
    // New messages arrive while the conversation is open.
    if (!ready || !peer) return;
    const timer = setInterval(() => void reload(), 8000);
    return () => clearInterval(timer);
  }, [ready, peer, reload]);

  useEffect(() => {
    if (!count || !peer) return;
    void markConversationRead({ peerId: peer }).catch(() => {});
    list.current?.scrollToEnd({ animated: false });
  }, [count, peer]);

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setProblem("");
    try {
      const sent = await sendMessage({ peerId: peer, body });
      setDraft("");
      thread.setData((d) => ({ ...d, messages: [...d.messages, sent] }));
    } catch {
      setProblem("Your message wasn't sent. Try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}>
      <Stack.Screen options={{ headerShown: true, title: thread.data?.peerName ?? name ?? "Conversation" }} />
      <FlatList
        ref={list}
        className="flex-1 bg-background"
        data={messages}
        keyExtractor={(m) => m.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={thread.failed ? <LoadFailed what="This conversation" onRetry={() => void reload()} /> : thread.data ? <Empty line="Say hello — your messages stay between the two of you." /> : <ListSkeleton />}
        renderItem={({ item }) => (
          <View className={item.fromMe ? "items-end px-margin" : "items-start px-margin"}>
            <View className={item.fromMe ? "max-w-[82%] rounded-card bg-primary px-inset py-stack" : "max-w-[82%] rounded-card bg-card px-inset py-stack"}>
              <Text className={item.fromMe ? "text-[17px] text-primary-foreground" : "text-[17px]"} style={{ lineHeight: 22 }}>
                {item.body}
              </Text>
            </View>
            <Text className="mt-inline text-[13px] text-muted-foreground">{ago(item.createdAt)}</Text>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: space.item }} />}
        contentContainerStyle={{ paddingVertical: space.inset }}
      />
      <View className="gap-stack bg-background px-margin pt-stack" style={{ paddingBottom: insets.bottom + space.stack }}>
        {problem ? <Text className="text-[13px] text-destructive">{problem}</Text> : null}
        {thread.data?.blocked ? (
          <Text className="py-item text-center text-[15px] text-muted-foreground">You blocked this member. Unblock them in Settings to write again.</Text>
        ) : (
          <View className="flex-row items-end gap-stack">
            <Input value={draft} onChangeText={setDraft} placeholder="Message" accessibilityLabel="Message" multiline maxLength={2000} className="max-h-[120px] flex-1" />
            <Button onPress={() => void send()} disabled={sending || !draft.trim()} style={{ opacity: sending || !draft.trim() ? 0.5 : 1 }}>
              Send
            </Button>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
