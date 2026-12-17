CREATE OR REPLACE FUNCTION public.transfer_credits(_recipient_id uuid, _amount integer)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Credit transfers are coming soon';
END;
$$;
CREATE OR REPLACE FUNCTION public.transfer_credits_by_username(_username text, _amount integer)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Credit transfers are coming soon';
END;
$$;
CREATE OR REPLACE FUNCTION public.gift_credits(_story_id uuid, _amount integer)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Gifts are coming soon';
END;
$$;
REVOKE ALL ON FUNCTION public.transfer_credits(uuid, integer), public.transfer_credits_by_username(text, integer), public.gift_credits(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.transfer_credits(uuid, integer), public.transfer_credits_by_username(text, integer), public.gift_credits(uuid, integer) TO authenticated, service_role;
COMMENT ON FUNCTION public.transfer_credits(uuid, integer) IS 'Disabled while credit transfers are Coming soon. Must not move balances or mint withdrawable credits.';
COMMENT ON FUNCTION public.transfer_credits_by_username(text, integer) IS 'Disabled while credit transfers are Coming soon. Must not move balances or mint withdrawable credits.';
COMMENT ON FUNCTION public.gift_credits(uuid, integer) IS 'Disabled while gifts are Coming soon. Must not move balances or mint withdrawable credits.';
CREATE OR REPLACE FUNCTION public.review_crypto_payment(_id uuid, _approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE c public.crypto_payments;
BEGIN
  IF NOT public.has_role((SELECT auth.uid()), 'admin'::public.app_role) THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Forbidden';
  END IF;
  IF _approve IS DISTINCT FROM false THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Credit purchases are coming soon';
  END IF;
  SELECT * INTO c FROM public.crypto_payments WHERE id = _id FOR UPDATE;
  IF NOT FOUND OR c.status <> 'pending' THEN RAISE EXCEPTION 'Already reviewed'; END IF;
  UPDATE public.crypto_payments SET status = 'rejected', reviewed_at = now() WHERE id = _id;
END;
$$;
REVOKE ALL ON FUNCTION public.review_crypto_payment(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_crypto_payment(uuid, boolean) TO authenticated, service_role;
COMMENT ON FUNCTION public.review_crypto_payment(uuid, boolean) IS 'Reject-only historical review while credit purchases are Coming soon. Approval must not grant credits until independently verified payments are implemented.';