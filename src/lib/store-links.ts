import androidApk from "@/assets/downloads/whisly-android.apk.asset.json";

/**
 * Official store listing for the Whisly Android app.
 * Leave empty until the app is live on Google Play; then paste the listing URL
 * (https://play.google.com/store/apps/details?id=app.whisly.qx652c) and every
 * "Download App" button on the website starts pointing at it.
 */
export const GOOGLE_PLAY_URL: string = "";

/**
 * Direct Android download offered on the website until the Play listing is live.
 * To replace the file, upload the new APK as a fresh asset and point this import at it;
 * set ANDROID_APK to null to hide the button.
 */
export const ANDROID_APK: { url: string; size: number } | null = androidApk;

export const DOWNLOAD_SECTION_ID = "download-app";
