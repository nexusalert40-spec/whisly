CREATE TABLE public.featured_story_likes (
  story_key text NOT NULL CHECK (story_key IN ('the-lie-i-still-carry','betrayal','greed','army')),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (story_key, user_id)
);
CREATE INDEX featured_story_likes_user_idx ON public.featured_story_likes (user_id);
GRANT SELECT, INSERT, DELETE ON public.featured_story_likes TO authenticated;
GRANT ALL ON public.featured_story_likes TO service_role;
ALTER TABLE public.featured_story_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own featured likes read" ON public.featured_story_likes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own featured likes insert" ON public.featured_story_likes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = auth.uid()));
CREATE POLICY "own featured likes delete" ON public.featured_story_likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.featured_story_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_key text NOT NULL CHECK (story_key IN ('the-lie-i-still-carry','betrayal','greed','army')),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 500 AND char_length(body) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX featured_story_comments_story_idx ON public.featured_story_comments (story_key, created_at DESC);
CREATE INDEX featured_story_comments_user_idx ON public.featured_story_comments (user_id);
GRANT SELECT, INSERT, DELETE ON public.featured_story_comments TO authenticated;
GRANT ALL ON public.featured_story_comments TO service_role;
ALTER TABLE public.featured_story_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own or admin featured comments read" ON public.featured_story_comments FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "own featured comments insert" ON public.featured_story_comments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = auth.uid()));
CREATE POLICY "own or admin featured comments delete" ON public.featured_story_comments FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE FUNCTION public.featured_story_stats()
RETURNS TABLE (story_key text, likes bigint, comments bigint, liked boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT k.story_key,
    (SELECT count(*) FROM public.featured_story_likes l WHERE l.story_key = k.story_key),
    (SELECT count(*) FROM public.featured_story_comments c WHERE c.story_key = k.story_key
       AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = c.user_id)),
    EXISTS (SELECT 1 FROM public.featured_story_likes l WHERE l.story_key = k.story_key AND l.user_id = auth.uid())
  FROM unnest(ARRAY['the-lie-i-still-carry','betrayal','greed','army']) AS k(story_key);
$$;
REVOKE EXECUTE ON FUNCTION public.featured_story_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.featured_story_stats() TO anon, authenticated, service_role;

CREATE FUNCTION public.featured_story_comment_list(_key text)
RETURNS TABLE (id uuid, body text, created_at timestamptz, author text, removable boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT c.id, c.body, c.created_at, p.name,
    auth.uid() IS NOT NULL AND (c.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  FROM public.featured_story_comments c
  JOIN public.profiles p ON p.id = c.user_id
  WHERE c.story_key = _key
    AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = c.user_id)
  ORDER BY c.created_at DESC
  LIMIT 50;
$$;
REVOKE EXECUTE ON FUNCTION public.featured_story_comment_list(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.featured_story_comment_list(text) TO anon, authenticated, service_role;