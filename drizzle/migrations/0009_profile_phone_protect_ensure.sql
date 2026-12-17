ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_phone_format;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_phone_format CHECK (phone IS NULL OR phone ~ '^\+?[0-9 ()-]{6,20}$');

-- Browser may edit only profile fields, never balances, plan or email.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.profiles FROM anon, authenticated;
REVOKE SELECT ON public.profiles FROM anon;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (name, country, first_name, last_name, avatar_url, username, city, birth_date, gender, bio,
  preferred_language, show_country, show_city, show_bio, show_birth_date, show_gender, show_support_activity, phone)
  ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

CREATE OR REPLACE FUNCTION public.profiles_protect_fields()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    NEW.credits := OLD.credits;
    NEW.account_level := OLD.account_level;
    NEW.subscription_expiry_date := OLD.subscription_expiry_date;
    NEW.email := OLD.email;
    NEW.created_at := OLD.created_at;
    NEW.id := OLD.id;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS profiles_protect_fields ON public.profiles;
CREATE TRIGGER profiles_protect_fields BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_protect_fields();

-- Self-heal: create the caller's profile row if it is missing.
CREATE OR REPLACE FUNCTION public.ensure_profile()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE u auth.users;
BEGIN
  IF auth.uid() IS NULL THEN RETURN; END IF;
  SELECT * INTO u FROM auth.users WHERE id = auth.uid();
  IF NOT FOUND THEN RETURN; END IF;
  INSERT INTO public.profiles (id, name, email, country)
  VALUES (u.id,
    left(coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', ''), 100),
    u.email,
    nullif(left(u.raw_user_meta_data->>'country', 2), ''))
  ON CONFLICT (id) DO NOTHING;
END $$;
REVOKE EXECUTE ON FUNCTION public.ensure_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_profile() TO authenticated;