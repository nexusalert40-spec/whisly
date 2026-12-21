import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Chip } from "@/components/whisly/people";
import { TabTitle, useTabPadding } from "@/components/whisly/TabScreen";
import { ApiError, publishStory } from "@/lib/api.gen";
import { audio } from "@/lib/audio";
import { CATEGORIES, type CategoryId, LANGUAGES, type LanguageId } from "@/lib/catalog";
import { useMember } from "@/lib/gate";
import { success, tick } from "@/lib/haptics";
import { usePlayerControls } from "@/lib/player";
import { readRecording } from "@/lib/read-audio";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { clock } from "@/lib/voice";

const MAX_SECONDS = 180;
const BARS = 40;
type Phase = "idle" | "recording" | "paused" | "review";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="gap-stack">
      <Text className="font-outfit-medium text-[15px]">{label}</Text>
      {children}
    </View>
  );
}

function Recorder({ sound }: { sound: NonNullable<typeof audio> }) {
  const colors = useThemeColors();
  const padding = useTabPadding();
  const toast = useToast();
  const player = usePlayerControls();
  // Voice needs one channel and a modest bitrate: three minutes stays near 1.5 MB.
  const recorder = sound.useAudioRecorder({
    ...sound.RecordingPresets.HIGH_QUALITY,
    numberOfChannels: 1,
    bitRate: 64000,
    isMeteringEnabled: true,
    web: { mimeType: "audio/webm", bitsPerSecond: 64000 },
  });
  const state = sound.useAudioRecorderState(recorder, 150);
  const [phase, setPhase] = useState<Phase>("idle");
  const [uri, setUri] = useState<string | null>(null);
  const [length, setLength] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);
  const [problem, setProblem] = useState("");
  const preview = sound.useAudioPlayer(uri ? { uri } : null);
  const previewStatus = sound.useAudioPlayerStatus(preview);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<CategoryId>("life");
  const [language, setLanguage] = useState<LanguageId | null>(null);
  const [stage, setStage] = useState<"" | "Preparing your recording…" | "Uploading…">("");

  const elapsed = phase === "review" ? length : state.durationMillis / 1000;

  useEffect(() => {
    if (phase !== "recording") return;
    // The live strip: how loud the voice is right now, or an even line where the phone doesn't report it.
    const level = state.metering == null ? 0.35 : Math.min(1, Math.max(0.08, (state.metering + 60) / 60));
    setLevels((l) => [...l.slice(-(BARS - 1)), level]);
  }, [state.durationMillis, state.metering, phase]);

  const finish = useCallback(async () => {
    const seconds = Math.min(MAX_SECONDS, state.durationMillis / 1000);
    try {
      await recorder.stop();
      await sound.setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    } catch {
      // The recording is kept if the phone already stopped it.
    }
    if (!recorder.uri || seconds < 1) {
      setPhase("idle");
      setProblem("That was too short to keep. Record at least a second.");
      return;
    }
    setUri(recorder.uri);
    setLength(seconds);
    setPhase("review");
  }, [recorder, sound, state.durationMillis]);

  useEffect(() => {
    if (phase === "recording" && state.durationMillis >= MAX_SECONDS * 1000) void finish();
  }, [phase, state.durationMillis, finish]);

  // Leaving the tab mid-recording pauses the microphone rather than recording unseen.
  const leave = useRef(() => {});
  useEffect(() => {
    leave.current = () => {
      try {
        if (phase === "recording") {
          recorder.pause();
          setPhase("paused");
        }
        if (phase === "review") preview.pause();
      } catch {
        // Nothing was running.
      }
    };
  }, [phase, recorder, preview]);
  useFocusEffect(useCallback(() => () => leave.current(), []));

  const start = async () => {
    setProblem("");
    player.stop();
    try {
      const permission = await sound.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setProblem("Whisly needs the microphone to record. Allow it in your phone's settings, then try again.");
        return;
      }
      await sound.setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setLevels([]);
      setPhase("recording");
    } catch {
      setProblem("The microphone couldn't be started. Close other apps using it and try again.");
    }
  };

  const discard = () => {
    preview.pause();
    setUri(null);
    setLength(0);
    setLevels([]);
    setPhase("idle");
  };

  const publish = async () => {
    if (!uri || stage) return;
    const name = title.trim();
    if (!name) {
      setProblem("Give your story a title so listeners know what it's about.");
      return;
    }
    setProblem("");
    preview.pause();
    try {
      setStage("Preparing your recording…");
      const file = await readRecording(uri);
      setStage("Uploading…");
      await publishStory({
        title: name,
        category,
        seconds: length,
        mime: file.mime,
        audioBase64: file.base64,
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(language ? { language } : {}),
      });
      success();
      toast.show({ message: "Story published" });
      setTitle("");
      setDescription("");
      discard();
      router.navigate("/profile");
    } catch (error) {
      setProblem(
        error instanceof ApiError && (error.status === 400 || error.status === 409)
          ? error.message
          : "Your story couldn't be published. Check your connection and try again — the recording is still here.",
      );
    } finally {
      setStage("");
    }
  };

  const main =
    phase === "idle"
      ? { label: "Start recording", icon: "mic.fill" as const, android: "mic" as const, press: () => void start() }
      : phase === "recording"
        ? { label: "Pause recording", icon: "pause.fill" as const, android: "pause" as const, press: () => (recorder.pause(), setPhase("paused")) }
        : phase === "paused"
          ? { label: "Resume recording", icon: "mic.fill" as const, android: "mic" as const, press: () => (recorder.record(), setPhase("recording")) }
          : {
              label: previewStatus.playing ? "Pause preview" : "Play preview",
              icon: previewStatus.playing ? ("pause.fill" as const) : ("play.fill" as const),
              android: previewStatus.playing ? ("pause" as const) : ("play_arrow" as const),
              press: () => {
                if (previewStatus.playing) preview.pause();
                else {
                  if (previewStatus.duration > 0 && previewStatus.currentTime >= previewStatus.duration - 0.25) void preview.seekTo(0);
                  preview.play();
                }
              },
            };

  const status = phase === "idle" ? "Up to 3 minutes" : phase === "recording" ? "Recording" : phase === "paused" ? "Paused" : "Listen back before you publish";
  const shown = phase === "review" && previewStatus.currentTime > 0 ? previewStatus.currentTime : elapsed;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled" contentContainerStyle={padding}>
        <TabTitle title="Create" />
        <View className="mx-margin items-center gap-inset rounded-card p-inset" style={{ backgroundColor: colors.stage }}>
          <Text className="text-[15px]" style={{ color: colors.stageMuted }}>
            {status}
          </Text>
          <Text className="font-outfit-light text-[56px]" style={{ color: colors.stageForeground, lineHeight: 66, fontVariant: ["tabular-nums"] }}>
            {clock(shown)}
          </Text>
          <View className="h-[48px] flex-row items-center justify-center gap-[3px] self-stretch" accessibilityLabel="Voice level">
            {Array.from({ length: BARS }, (_, i) => {
              const level = levels[levels.length - BARS + i] ?? 0;
              return <View key={i} style={{ width: 3, height: Math.max(4, level * 48), borderRadius: 1.5, backgroundColor: level > 0 ? colors.spotlight : colors.stageTrack }} />;
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={main.label}
            onPress={() => {
              tick();
              main.press();
            }}
            className="h-[76px] w-[76px] items-center justify-center rounded-full active:opacity-80"
            style={{ backgroundColor: colors.spotlight }}
          >
            <SymbolView {...symbolProps(main.icon, { android: main.android })} size={34} tintColor={colors.stage} />
          </Pressable>
          <Text className="text-[13px]" style={{ color: colors.stageMuted }}>
            {main.label}
          </Text>
          {phase === "recording" || phase === "paused" ? (
            <Button variant="tinted" onPress={() => void finish()} className="self-stretch">
              Stop and review
            </Button>
          ) : null}
          {phase === "review" ? (
            <Button variant="ghost" onPress={discard} className="self-stretch">
              Delete and record again
            </Button>
          ) : null}
        </View>

        {problem ? (
          <Text accessibilityRole="alert" className="mx-margin mt-item text-[15px] text-destructive" style={{ lineHeight: 20 }}>
            {problem}
          </Text>
        ) : null}

        {phase === "review" ? (
          <View className="mx-margin mt-group gap-inset">
            <Field label="Title">
              <Input value={title} onChangeText={setTitle} placeholder="What is this story about?" maxLength={120} accessibilityLabel="Title" />
            </Field>
            <Field label="Description (optional)">
              <Input value={description} onChangeText={setDescription} placeholder="A line or two for listeners" maxLength={500} multiline accessibilityLabel="Description" className="min-h-[88px]" style={{ textAlignVertical: "top" }} />
            </Field>
            <Field label="Category">
              <View className="flex-row flex-wrap gap-stack">
                {CATEGORIES.map((c) => (
                  <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} />
                ))}
              </View>
            </Field>
            <Field label="Language spoken">
              <View className="flex-row flex-wrap gap-stack">
                {LANGUAGES.map((l) => (
                  <Chip key={l.id} label={l.label} selected={language === l.id} onPress={() => setLanguage(language === l.id ? null : l.id)} />
                ))}
              </View>
            </Field>
            {stage ? (
              <View className="min-h-[48px] flex-row items-center justify-center gap-stack" accessibilityRole="progressbar" accessibilityLabel={stage}>
                <ActivityIndicator color={colors.primary} />
                <Text className="text-[15px] text-muted-foreground">{stage}</Text>
              </View>
            ) : (
              <Button onPress={() => void publish()}>Publish story</Button>
            )}
          </View>
        ) : (
          <Text className="mx-margin mt-group text-center text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
            Tell one true moment in your own voice. You can pause, listen back and record again before anything is published.
          </Text>
        )}
        <View style={{ height: space.group }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function CreateScreen() {
  const padding = useTabPadding();
  useMember();
  if (audio) return <Recorder sound={audio} />;
  return (
    <View className="flex-1 bg-background" style={padding}>
      <TabTitle title="Create" />
      <Text className="px-margin text-[17px] text-muted-foreground" style={{ lineHeight: 24 }}>
        Recording was just added to Whisly. Close the app and open it again in a few minutes to record your story.
      </Text>
    </View>
  );
}
