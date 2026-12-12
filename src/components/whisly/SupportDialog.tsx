import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { ComingSoon } from "./ComingSoon";

export function SupportDialog({ title, open, onOpenChange }: { storyId: string; title: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-4xl">
        <DialogHeader>
          <DialogTitle className="text-center">{t("giftsSoonTitle")}</DialogTitle>
          <DialogDescription className="text-center">“{title}”</DialogDescription>
        </DialogHeader>
        <ComingSoon kind="gifts" />
      </DialogContent>
    </Dialog>
  );
}
