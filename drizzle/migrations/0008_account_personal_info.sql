ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS username text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS birth_date date,
  ADD COLUMN IF NOT EXISTS gender text,
  ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS preferred_language text,
  ADD COLUMN IF NOT EXISTS show_country boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_city boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS show_bio boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_birth_date boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS show_gender boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS show_support_activity boolean NOT NULL DEFAULT false;

ALTER TABLE public.profiles ADD CONSTRAINT profiles_username_format CHECK (username IS NULL OR username ~ '^[a-z0-9_.]{3,30}$');
ALTER TABLE public.profiles ADD CONSTRAINT profiles_city_len CHECK (city IS NULL OR char_length(city) <= 80);
ALTER TABLE public.profiles ADD CONSTRAINT profiles_bio_len CHECK (char_length(bio) <= 300);
ALTER TABLE public.profiles ADD CONSTRAINT profiles_gender_values CHECK (gender IS NULL OR gender IN ('female','male','other','prefer_not'));
ALTER TABLE public.profiles ADD CONSTRAINT profiles_lang_values CHECK (preferred_language IS NULL OR preferred_language IN ('en','fr','it','ru','ms','ja','ar','es','pt'));
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_key ON public.profiles (lower(username));

GRANT UPDATE (username, city, birth_date, gender, bio, preferred_language, show_country, show_city, show_bio, show_birth_date, show_gender, show_support_activity) ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.profiles_validate_birth_date() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.birth_date IS NOT NULL AND (NEW.birth_date > (now() - interval '13 years')::date OR NEW.birth_date < date '1900-01-01') THEN
    RAISE EXCEPTION 'You must be at least 13 years old';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS profiles_birth_date_check ON public.profiles;
CREATE TRIGGER profiles_birth_date_check BEFORE INSERT OR UPDATE OF birth_date ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.profiles_validate_birth_date();

-- Username availability without exposing other profiles.
CREATE OR REPLACE FUNCTION public.username_available(_username text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(_username) AND id <> auth.uid())
$$;
REVOKE ALL ON FUNCTION public.username_available(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.username_available(text) TO authenticated;