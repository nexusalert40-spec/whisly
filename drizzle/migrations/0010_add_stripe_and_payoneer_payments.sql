CREATE TABLE public.stripe_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('credits', 'upgrade')),
  item_id text NOT NULL,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'USD' CHECK (currency = 'USD'),
  credits integer CHECK (credits > 0),
  stripe_session_id text NOT NULL UNIQUE,
  stripe_payment_intent text,
  status text NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'completed', 'amount_mismatch')),
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.stripe_payments TO authenticated;
GRANT ALL ON public.stripe_payments TO service_role;
ALTER TABLE public.stripe_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own stripe payments read" ON public.stripe_payments FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.payoneer_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  pack_id text NOT NULL CHECK (pack_id IN ('pack_100', 'pack_550', 'pack_1200')),
  reference text NOT NULL UNIQUE CHECK (char_length(trim(reference)) BETWEEN 4 AND 120),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  credits integer CHECK (credits > 0),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.payoneer_payments TO authenticated;
GRANT ALL ON public.payoneer_payments TO service_role;
ALTER TABLE public.payoneer_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own payoneer payments read" ON public.payoneer_payments FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "own payoneer payments submit" ON public.payoneer_payments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND status = 'pending' AND credits IS NULL);

CREATE OR REPLACE FUNCTION public.fulfil_stripe_payment(_session_id text, _payment_intent text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE p public.stripe_payments; days integer;
BEGIN
  SELECT * INTO p FROM public.stripe_payments WHERE stripe_session_id = _session_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;
  IF p.status = 'completed' THEN RETURN true; END IF;
  IF p.status <> 'created' THEN RAISE EXCEPTION 'Payment cannot be fulfilled'; END IF;
  UPDATE public.stripe_payments SET status = 'completed', stripe_payment_intent = _payment_intent, processed_at = now() WHERE id = p.id;
  IF p.kind = 'upgrade' THEN
    days := CASE p.item_id WHEN 'month_1' THEN 30 WHEN 'month_6' THEN 180 WHEN 'year_1' THEN 365 ELSE 0 END;
    IF days = 0 THEN RAISE EXCEPTION 'Unknown membership plan'; END IF;
    UPDATE public.profiles
      SET subscription_expiry_date = greatest(coalesce(subscription_expiry_date, now()), now()) + make_interval(days => days),
          account_level = 'premium'
      WHERE id = p.user_id;
  ELSIF p.kind = 'credits' AND coalesce(p.credits, 0) > 0 THEN
    UPDATE public.profiles SET credits = credits + p.credits WHERE id = p.user_id;
    INSERT INTO public.notifications (user_id, kind, amount) VALUES (p.user_id, 'credits', p.credits);
  ELSE
    RAISE EXCEPTION 'Invalid credit payment';
  END IF;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.fulfil_stripe_payment(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fulfil_stripe_payment(text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.review_payoneer_payment(_id uuid, _approve boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE p public.payoneer_payments; n integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO p FROM public.payoneer_payments WHERE id = _id FOR UPDATE;
  IF NOT FOUND OR p.status <> 'pending' THEN RAISE EXCEPTION 'Already reviewed'; END IF;
  n := CASE p.pack_id WHEN 'pack_100' THEN 100 WHEN 'pack_550' THEN 550 WHEN 'pack_1200' THEN 1200 ELSE 0 END;
  IF n = 0 THEN RAISE EXCEPTION 'Unknown credit pack'; END IF;
  IF _approve THEN
    UPDATE public.payoneer_payments SET status = 'approved', credits = n, reviewed_at = now() WHERE id = _id;
    UPDATE public.profiles SET credits = credits + n WHERE id = p.user_id;
    INSERT INTO public.notifications (user_id, kind, amount) VALUES (p.user_id, 'credits', n);
  ELSE
    UPDATE public.payoneer_payments SET status = 'rejected', reviewed_at = now() WHERE id = _id;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.review_payoneer_payment(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_payoneer_payment(uuid, boolean) TO authenticated;

REVOKE ALL ON FUNCTION public.fulfil_payment(text) FROM PUBLIC, anon, authenticated;
COMMENT ON TABLE public.payments IS 'Historical PayPal records retained for accounting; no longer used by checkout.';
COMMENT ON FUNCTION public.fulfil_payment(text) IS 'DEPRECATED: legacy PayPal fulfilment retained only for historical records.';