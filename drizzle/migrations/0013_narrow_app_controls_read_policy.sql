DROP POLICY IF EXISTS "members read controls" ON public.app_controls;
CREATE POLICY "members read singleton controls" ON public.app_controls
  FOR SELECT TO authenticated USING (id = true);