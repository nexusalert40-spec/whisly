import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

type AudioModule = typeof import("expo-audio");

// An installed copy of the app from before sound was added has no player inside it; loading it there would close the app.
const present = Platform.OS === "web" || requireOptionalNativeModule("ExpoAudio") != null;

export const audio: AudioModule | null = present ? (require("expo-audio") as AudioModule) : null;
