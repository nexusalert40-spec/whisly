/** A finished recording as the bytes Whisly uploads. */
export async function readRecording(uri: string): Promise<{ base64: string; mime: string }> {
  const blob = await (await fetch(uri)).blob();
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  return { base64, mime: blob.type || "audio/webm" };
}
