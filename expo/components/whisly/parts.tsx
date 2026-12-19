import { SymbolView } from "expo-symbols";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { isBackendAvailable } from "@/lib/lovable-api";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

/** Rows in the shape of a list, shown while it loads. */
export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <View accessibilityLabel="Loading" className="px-margin pt-inset">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="min-h-[64px] flex-row items-center gap-item">
          <View className="h-[40px] w-[40px] rounded-full bg-muted" />
          <View className="flex-1 gap-stack">
            <View className="h-[14px] w-1/2 rounded-control bg-muted" />
            <View className="h-[12px] w-4/5 rounded-control bg-muted" />
          </View>
        </View>
      ))}
    </View>
  );
}

export function LoadFailed({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <View className="items-center gap-item px-margin pt-pause">
      <Text className="text-center text-[17px]" style={{ lineHeight: 24 }}>
        {isBackendAvailable() ? `${what} couldn't be loaded. Check your connection and try again.` : `${what} can't be reached from this preview.`}
      </Text>
      <Button variant="tinted" onPress={onRetry}>
        Try again
      </Button>
    </View>
  );
}

export function Empty({ line, action }: { line: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View className="items-center gap-item px-margin pt-pause">
      <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 24 }}>
        {line}
      </Text>
      {action ? (
        <Button variant="tinted" onPress={action.onPress}>
          {action.label}
        </Button>
      ) : null}
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="px-margin pb-stack pt-group font-outfit-medium text-[13px] text-muted-foreground">
      {children}
    </Text>
  );
}

type RowProps = {
  label: string;
  value?: string;
  icon?: SFSymbol;
  android?: AndroidSymbol;
  destructive?: boolean;
  last?: boolean;
  trailing?: ReactNode;
  onPress?: () => void;
};

/** One line of a settings-style list: an icon, a label, and a value or a chevron at the end. */
export function Row({ label, value, icon, android, destructive, last, trailing, onPress }: RowProps) {
  const colors = useThemeColors();
  const tint = destructive ? colors.destructive : colors.foreground;
  const body = (
    <View className="min-h-[52px] flex-row items-center gap-item pl-margin">
      {icon ? <SymbolView {...symbolProps(icon, android ? { android } : {})} size={22} tintColor={tint} /> : null}
      <View
        className="min-h-[52px] flex-1 flex-row items-center gap-item pr-margin"
        style={last ? undefined : { borderBottomWidth: hairline, borderBottomColor: colors.border }}
      >
        <Text className={destructive ? "flex-1 text-[17px] text-destructive" : "flex-1 text-[17px]"}>{label}</Text>
        {value ? (
          <Text className="max-w-[60%] text-[17px] text-muted-foreground" numberOfLines={1}>
            {value}
          </Text>
        ) : null}
        {trailing}
        {onPress && !destructive && !trailing ? (
          <SymbolView {...symbolProps("chevron.right")} size={18} tintColor={colors.mutedForeground} />
        ) : null}
      </View>
    </View>
  );
  if (!onPress) return <View className="bg-card">{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : label} onPress={onPress} className="bg-card active:bg-secondary">
      {body}
    </Pressable>
  );
}

export function Initials({ name, size = 40 }: { name: string; size?: number }) {
  const letter = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <View className="items-center justify-center rounded-full bg-primary/15" style={{ width: size, height: size }}>
      <Text className="font-outfit-medium text-primary" style={{ fontSize: size * 0.42 }}>
        {letter}
      </Text>
    </View>
  );
}

/** "3 min ago", "Yesterday", or a short date. */
export function ago(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "Now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
