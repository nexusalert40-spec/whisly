import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useProfile } from "@/hooks/use-profile";
import { useI18n } from "@/lib/i18n";
import { setFollow, useFollowing } from "@/lib/social";
import { cn } from "@/lib/utils";

/** Follow / Following toggle for another member; renders nothing for the viewer's own account. */
export function FollowButton({ userId, className }: { userId: string; className?: string }) {
  const { t } = useI18n();
  const { data: profile } = useProfile();
  const me = profile?.id;
  const qc = useQueryClient();
  const following = useFollowing(me);
  const on = following.data?.includes(userId) ?? false;
  const toggle = useMutation({
    mutationFn: () => (me ? setFollow(me, userId, !on) : Promise.reject(new Error("signed out"))),
    onSuccess: () => {
      for (const key of ["following", "follow-counts", "follow-list"]) void qc.invalidateQueries({ queryKey: [key, me] });
    },
    onError: () => toast.error(t("featuredActionError")),
  });
  if (!me || me === userId) return null;
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={toggle.isPending || !following.isSuccess}
      onClick={() => toggle.mutate()}
      className={cn(
        "min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition disabled:opacity-60",
        on ? "bg-secondary text-foreground hover:bg-accent" : "bg-gradient-cta text-primary-foreground hover:brightness-110",
        className,
      )}
    >
      {on ? t("following") : t("follow")}
    </button>
  );
}
