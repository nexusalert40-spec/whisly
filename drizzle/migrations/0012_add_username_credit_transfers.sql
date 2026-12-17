CREATE OR REPLACE FUNCTION public.transfer_credits_by_username(_username text, _amount integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE recipient uuid;
BEGIN
  IF _username IS NULL THEN RAISE EXCEPTION 'Recipient not found'; END IF;
  SELECT id INTO recipient FROM public.profiles WHERE lower(username) = lower(trim(leading '@' from _username)) AND username IS NOT NULL;
  IF recipient IS NULL THEN RAISE EXCEPTION 'Recipient not found'; END IF;
  RETURN public.transfer_credits(recipient, _amount);
END $$;
REVOKE ALL ON FUNCTION public.transfer_credits_by_username(text, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.transfer_credits_by_username(text, integer) TO authenticated;
