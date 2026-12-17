ALTER POLICY "own featured likes read" ON public.featured_story_likes USING ((select auth.uid()) = user_id);
ALTER POLICY "own featured likes insert" ON public.featured_story_likes
  WITH CHECK ((select auth.uid()) = user_id AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = (select auth.uid())));
ALTER POLICY "own featured likes delete" ON public.featured_story_likes USING ((select auth.uid()) = user_id);
ALTER POLICY "own or admin featured comments read" ON public.featured_story_comments
  USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')));
ALTER POLICY "own featured comments insert" ON public.featured_story_comments
  WITH CHECK ((select auth.uid()) = user_id AND NOT EXISTS (SELECT 1 FROM public.member_bans b WHERE b.user_id = (select auth.uid())));
ALTER POLICY "own or admin featured comments delete" ON public.featured_story_comments
  USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')));