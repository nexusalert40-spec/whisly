ALTER TABLE public.notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE public.notifications ADD CONSTRAINT notifications_kind_check
  CHECK (kind = ANY (ARRAY['like','message','gift','credits','comment','follow']));

CREATE OR REPLACE FUNCTION public.can_follow(_target uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT auth.uid() IS NOT NULL AND _target <> auth.uid()
    AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id IN (auth.uid(), _target))
    AND NOT EXISTS (SELECT 1 FROM public.user_blocks ub
      WHERE (ub.blocker_id = auth.uid() AND ub.blocked_id = _target) OR (ub.blocker_id = _target AND ub.blocked_id = auth.uid()))
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _target AND p.discoverable
      AND p.country = (SELECT me.country FROM public.profiles me WHERE me.id = auth.uid()))
$$;
REVOKE ALL ON FUNCTION public.can_follow(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_follow(uuid) TO authenticated;

CREATE TABLE public.follows (
  follower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  followed_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followed_id),
  CONSTRAINT follows_not_self CHECK (follower_id <> followed_id)
);
CREATE INDEX follows_followed_id_idx ON public.follows (followed_id);
GRANT SELECT, INSERT, DELETE ON public.follows TO authenticated;
GRANT ALL ON public.follows TO service_role;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own follows" ON public.follows FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = follower_id OR (SELECT auth.uid()) = followed_id);
CREATE POLICY "follow as myself" ON public.follows FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = follower_id AND public.can_follow(followed_id));
CREATE POLICY "unfollow as myself" ON public.follows FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = follower_id);

CREATE OR REPLACE FUNCTION public.notify_follow() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (user_id, kind, actor_id) VALUES (NEW.followed_id, 'follow', NEW.follower_id);
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.notify_follow() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER follows_notify AFTER INSERT ON public.follows FOR EACH ROW EXECUTE FUNCTION public.notify_follow();

CREATE OR REPLACE FUNCTION public.comment_author_visible(_author uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = _author)
    AND NOT EXISTS (SELECT 1 FROM public.user_blocks ub WHERE ub.blocker_id = auth.uid() AND ub.blocked_id = _author)
$$;
REVOKE ALL ON FUNCTION public.comment_author_visible(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.comment_author_visible(uuid) TO authenticated;

CREATE TABLE public.story_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT story_comments_body_check CHECK (char_length(btrim(body)) >= 1 AND char_length(body) <= 500)
);
CREATE INDEX story_comments_story_idx ON public.story_comments (story_id, created_at);
CREATE INDEX story_comments_user_idx ON public.story_comments (user_id);
GRANT SELECT, INSERT, DELETE ON public.story_comments TO authenticated;
GRANT ALL ON public.story_comments TO service_role;
ALTER TABLE public.story_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read comments on visible stories" ON public.story_comments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_id) AND public.comment_author_visible(user_id));
CREATE POLICY "comment as myself" ON public.story_comments FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id
    AND EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_id)
    AND public.comment_author_visible(user_id));
CREATE POLICY "delete own comment or admin" ON public.story_comments FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE OR REPLACE FUNCTION public.notify_comment() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE author uuid;
BEGIN
  SELECT user_id INTO author FROM public.stories WHERE id = NEW.story_id;
  IF author IS NOT NULL AND author <> NEW.user_id THEN
    INSERT INTO public.notifications (user_id, kind, actor_id, story_id) VALUES (author, 'comment', NEW.user_id, NEW.story_id);
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.notify_comment() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER story_comments_notify AFTER INSERT ON public.story_comments FOR EACH ROW EXECUTE FUNCTION public.notify_comment();

CREATE OR REPLACE FUNCTION public.story_comment_counts(_ids uuid[])
RETURNS TABLE(story_id uuid, comments bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT c.story_id, count(*) FROM public.story_comments c WHERE c.story_id = ANY(_ids) GROUP BY c.story_id
$$;
REVOKE ALL ON FUNCTION public.story_comment_counts(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.story_comment_counts(uuid[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_members(_q text)
RETURNS TABLE(id uuid, display_name text, username text, avatar_url text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  viewer_country text;
  pattern text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _q IS NULL OR char_length(btrim(_q)) < 2 OR char_length(_q) > 60 THEN RETURN; END IF;
  SELECT country INTO viewer_country FROM public.profiles WHERE profiles.id = auth.uid();
  IF viewer_country IS NULL THEN RETURN; END IF;
  pattern := '%' || replace(replace(replace(btrim(_q), '\', '\\'), '%', '\%'), '_', '\_') || '%';
  RETURN QUERY
  SELECT p.id, left(nullif(btrim(p.name), ''), 100), p.username, p.avatar_url
  FROM public.profiles p
  WHERE p.discoverable AND p.country = viewer_country AND p.id <> auth.uid()
    AND (p.name ILIKE pattern OR p.username ILIKE pattern)
    AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = p.id)
    AND NOT EXISTS (SELECT 1 FROM public.user_blocks ub
      WHERE (ub.blocker_id = auth.uid() AND ub.blocked_id = p.id) OR (ub.blocker_id = p.id AND ub.blocked_id = auth.uid()))
  ORDER BY p.name, p.id
  LIMIT 20;
END $$;
REVOKE ALL ON FUNCTION public.search_members(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_members(text) TO authenticated;