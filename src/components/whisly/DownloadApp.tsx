import { useEffect, useState } from "react";
import { Download, Globe, Mail, Share } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { canPromptInstall, isIOS, isStandalone, onInstallChange, promptInstall } from "@/lib/pwa";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { ANDROID_APK, DOWNLOAD_SECTION_ID, GOOGLE_PLAY_URL } from "@/lib/store-links";

/** True inside the Whisly phone app, which shows this website in its Home tab. */
function useInsideApp() {
  const [inside, setInside] = useState(false);
  useEffect(() => setInside("ReactNativeWebView" in window), []);
  return inside;
}

/** Header button: opens Google Play once the listing is live, else jumps to the download section. */
export function DownloadAppButton() {
  const { t } = useI18n();
  const insideApp = useInsideApp();
  if (insideApp) return null;
  const live = GOOGLE_PLAY_URL !== "";
  return (
    <a
      href={live ? GOOGLE_PLAY_URL : `#${DOWNLOAD_SECTION_ID}`}
      {...(live ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={t("appDownload")}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gradient-brand px-3 py-2 font-medium text-primary-foreground"
    >
      <Download aria-hidden="true" className="size-4 shrink-0" />
      <span className="hidden sm:inline">{t("appDownload")}</span>
    </a>
  );
}

export function DownloadApp() {
  const { t } = useI18n();
  const [canInstall, setCanInstall] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const insideApp = useInsideApp();
  const live = GOOGLE_PLAY_URL !== "";

  useEffect(() => {
    const sync = () => setCanInstall(canPromptInstall());
    sync();
    setInstalled(isStandalone());
    setIos(isIOS());
    return onInstallChange(sync);
  }, []);

  if (installed || insideApp) return null;

  async function install() {
    if (canInstall) {
      await promptInstall();
    } else if (ios) {
      toast(t("appInstallIOS"));
    } else {
      toast(t("appInstallBrowser"));
    }
  }

  return (
    <section id={DOWNLOAD_SECTION_ID} className="mt-10 scroll-mt-24 border-t border-border pt-8 text-start">
      <div>
        <h2 className="text-lg font-medium">{t("appGet")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{live ? t("appPlayReady") : t("appWeb")}</p>
        {live ? (
          <Button asChild className="mt-5 min-h-12 h-auto w-full whitespace-normal py-3">
            <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer"><Download aria-hidden="true" /><span>{t("appOnPlay")}</span></a>
          </Button>
        ) : null}
        {!live && ANDROID_APK && !ios ? (
          <>
            <Button asChild className="mt-5 min-h-12 h-auto w-full whitespace-normal py-3">
              <a href={ANDROID_APK.url} download="Whisly.apk"><Download aria-hidden="true" /><span>{t("appApk")}</span></a>
            </Button>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t("appApkNote").replace("{size}", String(Math.round(ANDROID_APK.size / 1_000_000)))}</p>
          </>
        ) : null}
        <Button asChild variant={live || (ANDROID_APK && !ios) ? "outline" : "default"} className="mt-5 min-h-12 h-auto w-full whitespace-normal py-3">
          <Link to="/signup"><Globe aria-hidden="true" /><span>{t("appStartWeb")}</span></Link>
        </Button>
        {live ? null : (
          <>
        <Button asChild variant="outline" className="mt-4 min-h-12 h-auto w-full whitespace-normal py-3">
          <a href={`mailto:nexusalert40@gmail.com?subject=${encodeURIComponent("Whisly app waitlist")}&body=${encodeURIComponent("Please notify me by email when Whisly is available on Google Play or the App Store. I agree to receive an email about the store release.\n\nPreferred store and country (optional): ")}`}>
            <Mail aria-hidden="true" /><span>{t("appWaitlist")}</span>
          </a>
        </Button>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t("appWaitlistNote")}</p>
          </>
        )}
        <Button variant="outline" onClick={install} className="mt-4 min-h-12 h-auto w-full whitespace-normal py-3">
          <span aria-hidden="true">{ios && !canInstall ? <Share /> : <Download />}</span>
          <span>{t("appInstall")}</span>
        </Button>
      </div>
    </section>
  );
}
