CREATE TABLE public.crypto_upgrade_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  network text NOT NULL CHECK (network IN ('eth_arbitrum','btc')),
  plan_id text NOT NULL CHECK (plan_id IN ('month_1','month_6','year_1')),
  tx_hash text NOT NULL UNIQUE CHECK (char_length(tx_hash) BETWEEN 20 AND 120),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  days integer CHECK (days IN (30, 180, 365)),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.crypto_upgrade_payments TO authenticated;
GRANT INSERT (user_id, network, plan_id, tx_hash) ON public.crypto_upgrade_payments TO authenticated;
GRANT ALL ON public.crypto_upgrade_payments TO service_role;
ALTER TABLE public.crypto_upgrade_payments ENABLE ROW LEVEL SECURITY;
CREATE INDEX crypto_upgrade_payments_user_created_idx ON public.crypto_upgrade_payments (user_id, created_at DESC);
CREATE POLICY "own crypto upgrades or admin read" ON public.crypto_upgrade_payments
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "own pending crypto upgrade submit" ON public.crypto_upgrade_payments
  FOR INSERT TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND status = 'pending'
    AND days IS NULL
    AND EXISTS (SELECT 1 FROM public.app_controls WHERE id = true AND upgrades_enabled)
    AND NOT EXISTS (SELECT 1 FROM public.crypto_payments WHERE tx_hash = crypto_upgrade_payments.tx_hash)
  );

CREATE OR REPLACE FUNCTION public.review_crypto_upgrade_payment(_id uuid, _approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.crypto_upgrade_payments; membership_days integer; member_id uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO p FROM public.crypto_upgrade_payments WHERE id = _id FOR UPDATE;
  IF NOT FOUND OR p.status <> 'pending' THEN RAISE EXCEPTION 'Already reviewed'; END IF;
  membership_days := CASE p.plan_id WHEN 'month_1' THEN 30 WHEN 'month_6' THEN 180 WHEN 'year_1' THEN 365 ELSE 0 END;
  IF membership_days = 0 THEN RAISE EXCEPTION 'Unknown membership plan'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p.tx_hash, 0));
  IF _approve AND EXISTS (SELECT 1 FROM public.crypto_payments WHERE tx_hash = p.tx_hash AND status = 'approved') THEN
    RAISE EXCEPTION 'Transaction already used for a credit purchase';
  END IF;
  IF _approve THEN
    UPDATE public.profiles
      SET subscription_expiry_date = greatest(coalesce(subscription_expiry_date, now()), now()) + make_interval(days => membership_days),
          account_level = 'premium'
      WHERE id = p.user_id
      RETURNING id INTO member_id;
    IF member_id IS NULL THEN RAISE EXCEPTION 'Member profile not found'; END IF;
    UPDATE public.crypto_upgrade_payments SET status = 'approved', days = membership_days, reviewed_at = now() WHERE id = p.id;
  ELSE
    UPDATE public.crypto_upgrade_payments SET status = 'rejected', reviewed_at = now() WHERE id = p.id;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.review_crypto_upgrade_payment(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_crypto_upgrade_payment(uuid, boolean) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.review_crypto_payment(_id uuid, _approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.crypto_payments; n int;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO c FROM public.crypto_payments WHERE id = _id FOR UPDATE;
  IF NOT FOUND OR c.status <> 'pending' THEN RAISE EXCEPTION 'Already reviewed'; END IF;
  n := CASE c.pack_id WHEN 'pack_100' THEN 100 WHEN 'pack_550' THEN 550 WHEN 'pack_1200' THEN 1200 ELSE 0 END;
  IF n = 0 THEN RAISE EXCEPTION 'Unknown credit pack'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(c.tx_hash, 0));
  IF _approve AND EXISTS (SELECT 1 FROM public.crypto_upgrade_payments WHERE tx_hash = c.tx_hash AND status = 'approved') THEN
    RAISE EXCEPTION 'Transaction already used for a membership upgrade';
  END IF;
  IF _approve THEN
    UPDATE public.crypto_payments SET status = 'approved', credits = n, reviewed_at = now() WHERE id = _id;
    UPDATE public.profiles SET credits = credits + n WHERE id = c.user_id;
    INSERT INTO public.notifications (user_id, kind, amount) VALUES (c.user_id, 'credits', n);
  ELSE
    UPDATE public.crypto_payments SET status = 'rejected', reviewed_at = now() WHERE id = _id;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.review_crypto_payment(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_crypto_payment(uuid, boolean) TO authenticated, service_role;

REVOKE INSERT ON public.payoneer_payments FROM authenticated;
REVOKE ALL ON FUNCTION public.review_payoneer_payment(uuid, boolean) FROM PUBLIC, anon, authenticated;
COMMENT ON TABLE public.payoneer_payments IS 'DEPRECATED: historical records only; Payoneer is no longer an active website payment method.';
COMMENT ON TABLE public.stripe_payments IS 'DEPRECATED: historical records only; Stripe is no longer an active website payment method.';
COMMENT ON TABLE public.support_payments IS 'DEPRECATED: historical records only; card-based project support is no longer active.';
COMMENT ON FUNCTION public.fulfil_stripe_payment(text, text) IS 'DEPRECATED: retained only for historical payment records; website checkout no longer uses Stripe.';
COMMENT ON FUNCTION public.review_payoneer_payment(uuid, boolean) IS 'DEPRECATED: Payoneer review is disabled; historical records are retained.';