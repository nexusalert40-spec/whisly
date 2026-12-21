import { File } from "expo-file-system";

/** A finished recording as the bytes Whisly uploads. */
export async function readRecording(uri: string): Promise<{ base64: string; mime: string }> {
  return { base64: await new File(uri).base64(), mime: "audio/mp4" };
}
