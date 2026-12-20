import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { cleanComment, COMMENT_MAX } from "@/lib/featured-stories";
import { addComment, deleteComment, loadComments } from "@/lib/stories";

/** Comment list and composer for one member story. */
export function StoryComments({ storyId, viewerId, onCount }: { storyId: string; viewerId: string | undefined; onCount: (n: number) => void }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");
  const key = ["story-comments", storyId] as const;
  const comments = useQuery({ queryKey: key, queryFn: () => loadComments(storyId, viewerId) });
  const count = comments.data?.length;
  useEffect(() => {
    if (count !== undefined) onCount(count);
  }, [count, onCount]);
  const refresh = () => void qc.invalidateQueries({ queryKey: key });
  const failed = () => toast.error(t("featuredActionError"));
  const post = useMutation({
    mutationFn: (body: string) => (viewerId ? addComment(storyId, viewerId, body) : Promise.reject(new Error("signed out"))),
    onSuccess: () => {
      setDraft("");
      refresh();
    },
    onError: failed,
  });
  const remove = useMutation({ mutationFn: deleteComment, onSuccess: refresh, onError: failed });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const body = cleanComment(draft);
    if (body) post.mutate(body);
  };
  const inputId = `story-comment-${storyId}`;
  return (
    <div className="mt-3 border-t border-border pt-3">
      <form onSubmit={submit}>
        <label htmlFor={inputId} className="sr-only">{t("featuredCommentPlaceholder")}</label>
        <textarea id={inputId} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={COMMENT_MAX} rows={2}
          placeholder={t("featuredCommentPlaceholder")}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring" />
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <p className="min-w-0 text-xs text-muted-foreground">{t("featuredCommentPublic")}</p>
          <button type="submit" disabled={!cleanComment(draft) || post.isPending}
            className="min-h-10 shrink-0 rounded-full bg-gradient-cta px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">{t("featuredCommentPost")}</button>
        </div>
      </form>
      {comments.isError ? (
        <p role="alert" className="mt-3 text-sm text-muted-foreground">{t("featuredActionError")}</p>
      ) : comments.data?.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{t("featuredCommentEmpty")}</p>
      ) : (
        <ul className="mt-3 space-y-2">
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
  );
}
