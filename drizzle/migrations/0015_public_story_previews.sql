ALTER TABLE public.stories ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false;
ALTER TABLE public.stories ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE public.stories ADD CONSTRAINT stories_description_len CHECK (char_length(description) <= 500);
CREATE INDEX IF NOT EXISTS stories_public_created_idx ON public.stories (created_at DESC) WHERE is_public;

CREATE OR REPLACE FUNCTION public.public_stories(_category text DEFAULT NULL, _limit integer DEFAULT 50, _id uuid DEFAULT NULL)
RETURNS TABLE (id uuid, title text, category text, description text, duration_seconds integer, created_at timestamptz, author_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT s.id, s.title, s.category, s.description, s.duration_seconds, s.created_at,
         COALESCE(NULLIF(p.username, ''), NULLIF(p.first_name, ''), 'Whisly member')
  FROM public.stories s JOIN public.profiles p ON p.id = s.user_id
  WHERE s.is_public
    AND (_id IS NULL OR s.id = _id)
    AND (_category IS NULL OR s.category = _category)
    AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = s.user_id)
  ORDER BY s.created_at DESC
  LIMIT LEAST(GREATEST(COALESCE(_limit, 50), 1), 5000);
$$;
REVOKE EXECUTE ON FUNCTION public.public_stories(text, integer, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_stories(text, integer, uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.set_story_public(_id uuid, _public boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $$
BEGIN
  UPDATE public.stories SET is_public = _public WHERE id = _id AND user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Story not found'; END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.set_story_public(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_story_public(uuid, boolean) TO authenticated;