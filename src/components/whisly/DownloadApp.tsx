import { useEffect, useState } from "react";
import { Download, Globe, Mail, Share } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { canPromptInstall, isIOS, isStandalone, onInstallChange, promptInstall } from "@/lib/pwa";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function DownloadApp() {
  const { t } = useI18n();
  const [canInstall, setCanInstall] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const sync = () => setCanInstall(canPromptInstall());
    sync();
    setInstalled(isStandalone());
    setIos(isIOS());
    return onInstallChange(sync);
  }, []);

  if (installed) return null;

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
    <section className="mt-10 border-t border-border pt-8 text-start">
      <div>
        <h2 className="text-lg font-medium">{t("appGet")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("appWeb")}</p>
        <Button asChild className="mt-5 min-h-12 h-auto w-full whitespace-normal py-3">
          <Link to="/signup"><Globe aria-hidden="true" /><span>{t("appStartWeb")}</span></Link>
        </Button>
        <Button asChild variant="outline" className="mt-4 min-h-12 h-auto w-full whitespace-normal py-3">
          <a href={`mailto:nexusalert40@gmail.com?subject=${encodeURIComponent("Whisly app waitlist")}&body=${encodeURIComponent("Please notify me by email when Whisly is available on Google Play or the App Store. I agree to receive an email about the store release.\n\nPreferred store and country (optional): ")}`}>
            <Mail aria-hidden="true" /><span>{t("appWaitlist")}</span>
          </a>
        </Button>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t("appWaitlistNote")}</p>
        <Button variant="outline" onClick={install} className="mt-4 min-h-12 h-auto w-full whitespace-normal py-3">
          <span aria-hidden="true">{ios && !canInstall ? <Share /> : <Download />}</span>
          <span>{t("appInstall")}</span>
        </Button>
      </div>
    </section>
  );
}
