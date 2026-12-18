import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// Whisly's idea: one voice on a dark stage, everything else waits in the light. Type: Outfit. Motion: settle.
export const palette = {
  light: {
    background: "#f7f5f5",
    foreground: "#26212b",
    card: "#ffffff",
    cardForeground: "#26212b",
    primary: "#e84b83",
    primaryForeground: "#ffffff",
    secondary: "#ece8ed",
    secondaryForeground: "#26212b",
    muted: "#ece8ed",
    mutedForeground: "#68626e",
    destructive: "#c4182b",
    destructiveForeground: "#ffffff",
    border: "#e2dde4",
    input: "#ece8ed",
    // The stage a story plays on: curtain plum, with its own text and track tones.
    stage: "#2e2140",
    stageForeground: "#ffffff",
    stageMuted: "#cdc2dd",
    stageTrack: "#5a4b70",
    spotlight: "#f0679a",
  },
  dark: {
    background: "#141017",
    foreground: "#f5f1f6",
    card: "#1f1a24",
    cardForeground: "#f5f1f6",
    primary: "#f0679a",
    primaryForeground: "#26111a",
    secondary: "#2a2430",
    secondaryForeground: "#f5f1f6",
    muted: "#2a2430",
    mutedForeground: "#aca3b4",
    destructive: "#ff6b6b",
    destructiveForeground: "#1a0a0a",
    border: "#332c3a",
    input: "#2a2430",
    stage: "#2e2140",
    stageForeground: "#ffffff",
    stageMuted: "#cdc2dd",
    stageTrack: "#5a4b70",
    spotlight: "#f0679a",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
