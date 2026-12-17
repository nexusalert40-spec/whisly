import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Gift, Heart, MessageCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  addFeaturedComment, cleanComment, COMMENT_MAX, deleteFeaturedComment, loadFeaturedComments,
  loadFeaturedStats, setFeaturedLike, signedInUserId, type FeaturedStoryKey,
} from "@/lib/featured-stories";
import { SupportDialog } from "./SupportDialog";

const STATS_KEY = ["featured-story-stats"] as const;
const actionClass = "inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-foreground transition hover:bg-secondary";

export function FeaturedStoryActions({ storyKey, title }: { storyKey: FeaturedStoryKey; title: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [giftOpen, setGiftOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const stats = useQuery({ queryKey: STATS_KEY, queryFn: loadFeaturedStats });
  const mine = stats.data?.find((row) => row.story_key === storyKey);
  const user = useQuery({ queryKey: ["featured-story-viewer"], queryFn: signedInUserId, enabled: commentsOpen });
  const commentsKey = ["featured-story-comments", storyKey] as const;
  const comments = useQuery({ queryKey: commentsKey, queryFn: () => loadFeaturedComments(storyKey), enabled: commentsOpen });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: STATS_KEY });
    void queryClient.invalidateQueries({ queryKey: commentsKey });
  };
  const failed = () => toast.error(t("featuredActionError"));

  const like = useMutation({
    mutationFn: async () => {
      const userId = await signedInUserId();
      if (!userId) return false;
      await setFeaturedLike(storyKey, userId, !mine?.liked);
      return true;
    },
    onSuccess: (done) => (done ? refresh() : void navigate({ to: "/auth" })),
    onError: failed,
  });

  const post = useMutation({
    mutationFn: async (body: string) => {
      const userId = await signedInUserId();
      if (!userId) return false;
      await addFeaturedComment(storyKey, userId, body);
      return true;
    },
    onSuccess: (done) => {
      if (!done) return void navigate({ to: "/auth" });
      setDraft("");
      refresh();
    },
    onError: failed,
  });

  const remove = useMutation({ mutationFn: deleteFeaturedComment, onSuccess: refresh, onError: failed });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const body = cleanComment(draft);
    if (body) post.mutate(body);
  };

  const panelId = `featured-comments-${storyKey}`;
  return (
    <div className="mt-4 border-t border-border pt-3">
      <div className="flex flex-wrap items-center gap-1">
        <button type="button" aria-pressed={!!mine?.liked} disabled={like.isPending} onClick={() => like.mutate()} className={actionClass}>
          <Heart aria-hidden="true" className={cn("size-5 transition", mine?.liked ? "fill-brand-pink text-brand-pink" : "text-primary")} />
          <span>{t("like")}</span>
          <span className="text-muted-foreground" translate="no">{mine?.likes ?? 0}</span>
        </button>
        <button type="button" onClick={() => setGiftOpen(true)} className={actionClass}>
          <Gift aria-hidden="true" className="size-5 text-primary" />
          <span>{t("featuredGift")}</span>
        </button>
        <button type="button" aria-expanded={commentsOpen} aria-controls={panelId} onClick={() => setCommentsOpen((open) => !open)} className={actionClass}>
          <MessageCircle aria-hidden="true" className="size-5 text-primary" />
          <span>{t("featuredComment")}</span>
          <span className="text-muted-foreground" translate="no">{mine?.comments ?? 0}</span>
        </button>
      </div>

      {commentsOpen && (
        <div id={panelId} className="mt-3">
          {user.data ? (
            <form onSubmit={submit}>
              <label htmlFor={`${panelId}-input`} className="sr-only">{t("featuredCommentPlaceholder")}</label>
              <textarea id={`${panelId}-input`} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={COMMENT_MAX} rows={2}
                placeholder={t("featuredCommentPlaceholder")}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring" />
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <p className="min-w-0 text-xs text-muted-foreground">{t("featuredCommentPublic")}</p>
                <button type="submit" disabled={!cleanComment(draft) || post.isPending}
                  className="min-h-10 shrink-0 rounded-full bg-gradient-cta px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">{t("featuredCommentPost")}</button>
              </div>
            </form>
          ) : user.isSuccess ? (
            <Link to="/auth" className="inline-flex min-h-10 items-center font-medium text-primary">{t("featuredCommentSignIn")}</Link>
          ) : null}

          {comments.isError ? (
            <p role="alert" className="mt-3 text-sm text-muted-foreground">{t("featuredActionError")}</p>
          ) : comments.data?.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">{t("featuredCommentEmpty")}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {comments.data?.map((comment) => (
                <li key={comment.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl bg-secondary px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{comment.author || t("anonymous")}</p>
                    <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-muted-foreground">{comment.body}</p>
                  </div>
                  {comment.removable && (
                    <button type="button" aria-label={t("featuredCommentDelete")} disabled={remove.isPending} onClick={() => remove.mutate(comment.id)}
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground">
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <SupportDialog storyId={storyKey} title={title} open={giftOpen} onOpenChange={setGiftOpen} />
    </div>
  );
}
