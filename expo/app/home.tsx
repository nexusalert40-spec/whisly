import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, type GestureResponderEvent, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { HomeMenu } from "@/components/whisly/HomeMenu";
import { getUnread } from "@/lib/api.gen";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { audio } from "@/lib/audio";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { stories, type Story } from "@/lib/stories";
import { symbolProps } from "@/lib/symbols";
import { hairline, space, useThemeColors } from "@/lib/theme";
import { clock, stripPosition, voiceStrip } from "@/lib/voice";

const BARS = 44;
const STRIP_HEIGHT = 56;

type Playback = {
  index: number;
  playing: boolean;
  seconds: number;
  length: number;
  choose: (index: number) => void;
  toggle: () => void;
  pause: () => void;
  moveTo: (part: number) => void;
};

/** The real player: only rendered when the phone has sound support inside the app. */
function usePlayback(sound: NonNullable<typeof audio>): Playback {
  const [index, setIndex] = useState(0);
  const first = stories[0];
  const player = sound.useAudioPlayer(first ? first.audio : null);
  const status = sound.useAudioPlayerStatus(player);
  const story = stories[index];
  const length = status.duration > 0 ? status.duration : (story?.seconds ?? 0);

  useEffect(() => {
    // Stories are spoken word: they should be heard even when the phone's ringer is off.
    void sound.setAudioModeAsync({ playsInSilentMode: true });
  }, [sound]);

  const choose = useCallback(
    (next: number) => {
      const target = stories[next];
      if (!target) return;
      setIndex(next);
      player.replace(target.audio);
      player.play();
    },
    [player],
  );

  useEffect(() => {
    // When a story ends, the next voice begins by itself; after the last one the stage rests.
    if (status.didJustFinish && index < stories.length - 1) choose(index + 1);
  }, [status.didJustFinish, index, choose]);

  const toggle = useCallback(() => {
    if (status.playing) {
      player.pause();
      return;
    }
    if (length > 0 && status.currentTime >= length - 0.25) void player.seekTo(0);
    player.play();
  }, [player, status.playing, status.currentTime, length]);

  const moveTo = useCallback(
    (part: number) => {
      if (length > 0) void player.seekTo(part * length);
    },
    [player, length],
  );

  const pause = useCallback(() => player.pause(), [player]);

  return { index, playing: status.playing, seconds: status.currentTime, length, choose, toggle, pause, moveTo };
}

function VoiceStrip({ story, part, onMove }: { story: Story; part: number; onMove: (part: number) => void }) {
  const colors = useThemeColors();
  const heights = useMemo(() => voiceStrip(story.id, BARS), [story.id]);
  const [width, setWidth] = useState(0);
  const told = Math.round(part * BARS);

  const press = (event: GestureResponderEvent) => onMove(stripPosition(event.nativeEvent.locationX, width));

  return (
    <Pressable
      accessibilityRole="adjustable"
      accessibilityLabel="Story position"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(part * 100) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) =>
        onMove(Math.min(1, Math.max(0, part + (event.nativeEvent.actionName === "increment" ? 0.1 : -0.1))))
      }
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      onPress={press}
      className="flex-row items-center justify-between"
      style={{ height: STRIP_HEIGHT }}
    >
      {heights.map((height, i) => (
        <View
          key={i}
          pointerEvents="none"
          style={{
            width: 3,
            height: Math.max(4, height * STRIP_HEIGHT),
            borderRadius: 1.5,
            backgroundColor: i < told ? colors.spotlight : colors.stageTrack,
          }}
        />
      ))}
    </Pressable>
  );
}

function Stage({ playback, soundReady, menu }: { playback: Playback; soundReady: boolean; menu: ReactNode }) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const story = stories[playback.index];
  if (!story) return null;
  const part = playback.length > 0 ? Math.min(1, playback.seconds / playback.length) : 0;

  return (
    <View style={{ backgroundColor: colors.stage, paddingTop: insets.top + space.inset }}>
      {/* Keeps the stage's colour above the screen when the list is pulled down. */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", left: 0, right: 0, top: -600, height: 600, backgroundColor: colors.stage }}
      />
      <View style={readable} className="px-margin pb-group">
        <View className="flex-row items-center justify-between">
          <Text accessibilityRole="header" className="font-outfit-light text-[28px]" style={{ color: colors.stageForeground, letterSpacing: 0.5 }}>
            whisly
          </Text>
          {menu}
        </View>
        <Text className="mt-inline text-[15px]" style={{ color: colors.stageMuted }}>
          Every Voice Has a Story.
        </Text>

        <View className="mt-group flex-row items-center gap-item">
          <Image
            source={story.portrait}
            contentFit="cover"
            transition={200}
            accessibilityLabel={story.name}
            style={{ width: 56, height: 56, borderRadius: 28 }}
          />
          <Text className="flex-1 font-outfit-medium text-[17px]" style={{ color: colors.stageMuted }}>
            {story.name}
          </Text>
        </View>

        <Text
          className="mt-inset font-outfit-medium text-[34px]"
          style={{ color: colors.stageForeground, lineHeight: 41, letterSpacing: -0.4 }}
        >
          {story.title}
        </Text>

        <View className="mt-group">
          <VoiceStrip story={story} part={part} onMove={playback.moveTo} />
          <View className="mt-stack flex-row justify-between">
            <Text className="text-[13px]" style={{ color: colors.stageMuted, fontVariant: ["tabular-nums"] }}>
              {clock(playback.seconds)}
            </Text>
            <Text className="text-[13px]" style={{ color: colors.stageMuted, fontVariant: ["tabular-nums"] }}>
              {clock(playback.length)}
            </Text>
          </View>
        </View>

        {soundReady ? (
          <View className="mt-inset items-center">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={playback.playing ? "Pause" : "Play"}
              onPress={() => {
                tick();
                playback.toggle();
              }}
              className="items-center justify-center active:opacity-80"
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                backgroundColor: colors.spotlight,
                shadowColor: colors.spotlight,
                shadowOpacity: 0.45,
                shadowRadius: 18,
                shadowOffset: { width: 0, height: 6 },
                elevation: 8,
              }}
            >
              <SymbolView
                {...symbolProps(playback.playing ? "pause.fill" : "play.fill")}
                size={34}
                tintColor={colors.stage}
              />
            </Pressable>
          </View>
        ) : (
          <Text className="mt-inset text-[15px]" style={{ color: colors.stageMuted, lineHeight: 21 }}>
            Sound was just added to Whisly. Close the app and open it again in a few minutes to listen.
          </Text>
        )}
      </View>
    </View>
  );
}

function StoryRow({ story, current, playing, last, onPress }: { story: Story; current: boolean; playing: boolean; last: boolean; onPress?: () => void }) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${story.title}, by ${story.name}, ${clock(story.seconds)}`}
      accessibilityState={{ selected: current, disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      className="active:bg-secondary"
    >
      <View style={readable} className="min-h-[76px] flex-row items-center gap-item px-margin">
        <Image source={story.portrait} contentFit="cover" transition={200} style={{ width: 48, height: 48, borderRadius: 24 }} />
        <View
          className="min-h-[76px] flex-1 flex-row items-center gap-item"
          style={last ? undefined : { borderBottomWidth: hairline, borderBottomColor: colors.border }}
        >
          <View className="flex-1 py-item">
            <Text className={current ? "font-outfit-medium text-[17px] text-primary" : "font-outfit-medium text-[17px]"} style={{ lineHeight: 22 }}>
              {story.title}
            </Text>
            <Text className="mt-inline text-[15px] text-muted-foreground" numberOfLines={1}>
              {story.name}
            </Text>
          </View>
          {current && playing ? (
            <SymbolView {...symbolProps("speaker.wave.2.fill")} size={20} tintColor={colors.primary} />
          ) : (
            <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {clock(story.seconds)}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

function Listen({ playback, soundReady }: { playback: Playback; soundReady: boolean }) {
  const insets = useSafeAreaInsets();
  const { ready } = useMember();
  const unread = useLoad(getUnread, ready);
  const menu = (
    <HomeMenu
      messages={unread.data?.messages ?? 0}
      alerts={unread.data?.notifications ?? 0}
      onOpen={(screen) => {
        playback.pause();
        router.push(screen);
      }}
    />
  );
  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <FlatList
        data={stories}
        keyExtractor={(story) => story.id}
        ListHeaderComponent={
          <View>
            <Stage playback={playback} soundReady={soundReady} menu={menu} />
            <View style={readable} className="px-margin pb-item pt-group">
              <Text accessibilityRole="header" className="font-outfit-medium text-[22px]">
                Voices to hear
              </Text>
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <StoryRow
            story={item}
            current={index === playback.index}
            playing={playback.playing}
            last={index === stories.length - 1}
            {...(soundReady
              ? {
                  onPress: () => {
                    tick();
                    if (index === playback.index) playback.toggle();
                    else playback.choose(index);
                  },
                }
              : {})}
          />
        )}
        ListFooterComponent={
          <View style={readable} className="items-center px-margin pt-pause">
            <Text className="text-center font-outfit-light text-[28px]" style={{ lineHeight: 34 }}>
              Listen. Share. Connect.
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: insets.bottom + space.pause }}
      />
    </View>
  );
}

function ListenWithSound({ sound }: { sound: NonNullable<typeof audio> }) {
  return <Listen playback={usePlayback(sound)} soundReady />;
}

const silent: Playback = {
  index: 0,
  playing: false,
  seconds: 0,
  length: stories[0]?.seconds ?? 0,
  choose: () => {},
  toggle: () => {},
  pause: () => {},
  moveTo: () => {},
};

export default function HomeScreen() {
  return audio ? <ListenWithSound sound={audio} /> : <Listen playback={silent} soundReady={false} />;
}
