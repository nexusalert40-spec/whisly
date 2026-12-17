ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS discoverable boolean NOT NULL DEFAULT false;

GRANT UPDATE (name, country, first_name, last_name, avatar_url, username, city, birth_date, gender, bio,
  preferred_language, show_country, show_city, show_bio, show_birth_date, show_gender, show_support_activity, phone, discoverable)
  ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.can_view_discoverable_creator(_folder text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  viewer_country text;
  creator_id uuid;
BEGIN
  IF auth.uid() IS NULL OR _folder !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' THEN
    RETURN false;
  END IF;
  creator_id := _folder::uuid;
  SELECT country INTO viewer_country FROM public.profiles WHERE id = auth.uid();
  IF viewer_country IS NULL THEN RETURN false; END IF;
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = creator_id
      AND p.discoverable
      AND p.country = viewer_country
      AND EXISTS (SELECT 1 FROM public.stories s WHERE s.user_id = p.id AND s.country = viewer_country)
      AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = p.id)
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.can_view_discoverable_creator(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_discoverable_creator(text) TO authenticated;

CREATE POLICY "avatar read discoverable same-country creator" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars' AND public.can_view_discoverable_creator((storage.foldername(name))[1]));

CREATE OR REPLACE FUNCTION public.suggested_creators(_category text DEFAULT 'all')
RETURNS TABLE (
  creator_id uuid,
  display_name text,
  username text,
  avatar_url text,
  story_id uuid,
  story_title text,
  story_category text,
  story_likes integer,
  story_plays integer,
  total_likes bigint,
  total_plays bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  viewer_country text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _category NOT IN ('all', 'love', 'life', 'friendship', 'negative', 'freedom', 'family', 'other') THEN
    RAISE EXCEPTION 'Invalid category';
  END IF;
  SELECT country INTO viewer_country FROM public.profiles WHERE id = auth.uid();
  IF viewer_country IS NULL THEN RETURN; END IF;

  RETURN QUERY
  WITH visible_stories AS (
    SELECT s.*,
      row_number() OVER (
        PARTITION BY s.user_id
        ORDER BY (s.likes_count * 3 + s.plays_count) DESC, s.created_at DESC
      ) AS story_rank
    FROM public.stories s
    WHERE s.country = viewer_country
      AND (_category = 'all' OR s.category = _category)
  ),
  creator_stats AS (
    SELECT s.user_id,
      sum(s.likes_count)::bigint AS likes_total,
      sum(s.plays_count)::bigint AS plays_total,
      max(s.created_at) AS latest_story
    FROM public.stories s
    WHERE s.country = viewer_country
      AND (_category = 'all' OR s.category = _category)
    GROUP BY s.user_id
    HAVING sum(s.likes_count) >= 3 OR sum(s.plays_count) >= 10
  )
  SELECT
    p.id,
    left(nullif(btrim(p.name), ''), 100),
    p.username,
    p.avatar_url,
    s.id,
    s.title,
    s.category,
    s.likes_count,
    s.plays_count,
    c.likes_total,
    c.plays_total
  FROM creator_stats c
  JOIN public.profiles p ON p.id = c.user_id
  JOIN visible_stories s ON s.user_id = p.id AND s.story_rank = 1
  WHERE p.discoverable
    AND p.country = viewer_country
    AND p.id <> auth.uid()
    AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = p.id)
  ORDER BY (c.likes_total * 3 + c.plays_total) DESC, c.latest_story DESC
  LIMIT 10;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.suggested_creators(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.suggested_creators(text) TO authenticated;