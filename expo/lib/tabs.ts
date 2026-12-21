import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import { palette } from "./theme";

type Tab = { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol };

/** The five sections of Whisly, in the order they sit in the bar. Both layouts read this one list. */
export const tabs: Tab[] = [
  { name: "home", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home" },
  { name: "discover", title: "Discover", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search" },
  { name: "create", title: "Create", sf: { default: "plus.circle", selected: "plus.circle.fill" }, md: "add_circle" },
  { name: "activity", title: "Activity", sf: { default: "bell", selected: "bell.fill" }, md: "notifications" },
  { name: "profile", title: "Profile", sf: { default: "person", selected: "person.fill" }, md: "person" },
];

export const accent = palette.light.primary;
export const accentTint = "#fbdbe6";
