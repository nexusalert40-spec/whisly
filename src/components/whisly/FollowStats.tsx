import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { followCounts, loadFollowList } from "@/lib/social";
import { FollowButton } from "./FollowButton";

type Kind = "followers" | "following";

/** Follower and following counts for the signed-in member; each opens its list. */
export function FollowStats({ me }: { me: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<Kind | null>(null);
  const counts = useQuery({ queryKey: ["follow-counts", me], queryFn: () => followCounts(me) });
  const list = useQuery({ queryKey: ["follow-list", me, open], enabled: !!open, queryFn: () => loadFollowList(me, open ?? "followers") });
  return (
    <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
      {(["followers", "following"] as const).map((kind) => (
        <button key={kind} type="button" onClick={() => setOpen(kind)} className="min-h-11 rounded-2xl bg-soft px-2 py-2 text-center transition hover:bg-secondary">
          <span className="text-lg font-bold tabular-nums" translate="no">{counts.data?.[kind] ?? 0}</span>{" "}
          <span className="text-sm text-muted-foreground">{t(kind)}</span>
        </button>
      ))}
      <Dialog open={!!open} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent className="rounded-4xl">
          <DialogHeader>
            <DialogTitle>{open ? t(open) : ""}</DialogTitle>
          </DialogHeader>
          {list.isLoading && <Loader2 className="mx-auto size-6 animate-spin text-primary" />}
          {list.isError && <p role="alert" className="text-sm text-muted-foreground">{t("featuredActionError")}</p>}
          {list.data?.length === 0 && <p className="text-sm text-muted-foreground">{t("followListEmpty")}</p>}
          <ul className="max-h-[60vh] space-y-2 overflow-y-auto">
            {list.data?.map((person) => (
              <li key={person.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-secondary px-4 py-2">
                <span className="truncate font-medium">{person.name}</span>
                <FollowButton userId={person.id} />
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
