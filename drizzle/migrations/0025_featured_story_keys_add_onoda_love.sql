ALTER TABLE public.featured_story_likes DROP CONSTRAINT featured_story_likes_story_key_check;
ALTER TABLE public.featured_story_likes ADD CONSTRAINT featured_story_likes_story_key_check CHECK (story_key = ANY (ARRAY['the-lie-i-still-carry','betrayal','greed','army','uber-driver','sandy-inheritance','night-alone','hiroo-onoda','eighty-years-love','brian-miller']));
ALTER TABLE public.featured_story_comments DROP CONSTRAINT featured_story_comments_story_key_check;
ALTER TABLE public.featured_story_comments ADD CONSTRAINT featured_story_comments_story_key_check CHECK (story_key = ANY (ARRAY['the-lie-i-still-carry','betrayal','greed','army','uber-driver','sandy-inheritance','night-alone','hiroo-onoda','eighty-years-love','brian-miller']));

CREATE OR REPLACE FUNCTION public.featured_story_stats()
 RETURNS TABLE(story_key text, likes bigint, comments bigint, liked boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT k.story_key,
    (SELECT count(*) FROM public.featured_story_likes l WHERE l.story_key = k.story_key),
    (SELECT count(*) FROM public.featured_story_comments c WHERE c.story_key = k.story_key
       AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = c.user_id)),
    EXISTS (SELECT 1 FROM public.featured_story_likes l WHERE l.story_key = k.story_key AND l.user_id = auth.uid())
  FROM unnest(ARRAY['the-lie-i-still-carry','betrayal','greed','army','uber-driver','sandy-inheritance','night-alone','hiroo-onoda','eighty-years-love','brian-miller']) AS k(story_key);
$function$;