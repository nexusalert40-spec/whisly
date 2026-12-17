import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { useI18n } from "@/lib/i18n";

export type HelpTopic = "Feed" | "Record" | "Profile" | "Account" | "Personal" | "Messages" | "Notif" | "Pay" | "Security";

/** "?" button that opens short how-to tips for the current page. */
export function HelpButton({ topic, className = "" }: { topic: HelpTopic; className?: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const tips = [1, 2, 3].map((n) => t(`help${topic}${n}` as Parameters<typeof t>[0]));
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t("helpOpen")} title={t("helpOpen")}
        className={`flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition hover:bg-secondary ${className}`}>
        <CircleHelp className="size-6" strokeWidth={1.8} />
      </button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="mx-auto max-w-md rounded-t-4xl pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          <DrawerHeader><DrawerTitle className="text-center text-lg">{t(`help${topic}T` as Parameters<typeof t>[0])}</DrawerTitle></DrawerHeader>
          <ol className="flex flex-col gap-3 px-5">
            {tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-3 rounded-2xl bg-soft p-3 text-sm">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{i + 1}</span>
                <span className="pt-0.5">{tip}</span>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => setOpen(false)} className="mx-5 mt-5 h-12 rounded-full bg-gradient-cta font-semibold text-primary-foreground shadow-glow">
            {t("helpGotIt")}
          </button>
        </DrawerContent>
      </Drawer>
    </>
  );
}
