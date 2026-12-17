ALTER TABLE public.profiles ADD COLUMN withdrawable_credits integer NOT NULL DEFAULT 0;
COMMENT ON COLUMN public.profiles.withdrawable_credits IS 'Received gift credits eligible for manual withdrawal review; purchased credits are not directly withdrawable.';

CREATE TABLE public.app_controls (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  upgrades_enabled boolean NOT NULL DEFAULT true,
  credits_enabled boolean NOT NULL DEFAULT true,
  gifts_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.app_controls TO authenticated;
GRANT ALL ON public.app_controls TO service_role;
ALTER TABLE public.app_controls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members read controls" ON public.app_controls FOR SELECT TO authenticated USING (true);

CREATE TABLE public.member_bans (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason text NOT NULL DEFAULT '',
  banned_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.member_bans TO authenticated;
GRANT ALL ON public.member_bans TO service_role;
ALTER TABLE public.member_bans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own ban or admin read" ON public.member_bans FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.credit_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL,
  recipient_id uuid NOT NULL,
  story_id uuid,
  amount integer NOT NULL CHECK (amount > 0 AND amount <= 10000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.credit_transfers TO authenticated;
GRANT ALL ON public.credit_transfers TO service_role;
ALTER TABLE public.credit_transfers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "participants and admin read transfers" ON public.credit_transfers FOR SELECT TO authenticated USING (auth.uid() = sender_id OR auth.uid() = recipient_id OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.withdrawal_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  credits integer NOT NULL CHECK (credits >= 100),
  amount_usd numeric NOT NULL CHECK (amount_usd >= 100),
  payout_details text NOT NULL,
  fee_usd numeric CHECK (fee_usd IS NULL OR (fee_usd >= 0 AND fee_usd <= amount_usd)),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'payout_pending', 'paid', 'rejected')),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.withdrawal_requests TO authenticated;
GRANT ALL ON public.withdrawal_requests TO service_role;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own withdrawals or admin read" ON public.withdrawal_requests FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.support_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supporter_id uuid,
  amount numeric NOT NULL CHECK (amount >= 1 AND amount <= 100),
  currency text NOT NULL DEFAULT 'USD',
  stripe_session_id text NOT NULL UNIQUE,
  stripe_payment_intent text,
  status text NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'completed', 'amount_mismatch')),
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.support_payments TO authenticated;
GRANT ALL ON public.support_payments TO service_role;
ALTER TABLE public.support_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin reads project support" ON public.support_payments FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admin reads member profiles" ON public.profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.profiles_protect_fields()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    NEW.credits := OLD.credits;
    NEW.withdrawable_credits := OLD.withdrawable_credits;
    NEW.account_level := OLD.account_level;
    NEW.subscription_expiry_date := OLD.subscription_expiry_date;
    NEW.email := OLD.email;
    NEW.created_at := OLD.created_at;
    NEW.id := OLD.id;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.set_app_controls(_upgrades boolean, _credits boolean, _gifts boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  INSERT INTO public.app_controls (id, upgrades_enabled, credits_enabled, gifts_enabled, updated_at)
  VALUES (true, _upgrades, _credits, _gifts, now())
  ON CONFLICT (id) DO UPDATE SET upgrades_enabled = excluded.upgrades_enabled, credits_enabled = excluded.credits_enabled, gifts_enabled = excluded.gifts_enabled, updated_at = now();
END $$;
REVOKE ALL ON FUNCTION public.set_app_controls(boolean, boolean, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_app_controls(boolean, boolean, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.transfer_credits(_recipient_id uuid, _amount integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE bal integer; recipient uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _amount IS NULL OR _amount < 1 OR _amount > 10000 THEN RAISE EXCEPTION 'Invalid amount'; END IF;
  IF _recipient_id = auth.uid() THEN RAISE EXCEPTION 'Choose another member'; END IF;
  IF EXISTS (SELECT 1 FROM public.app_controls WHERE id = true AND NOT gifts_enabled) THEN RAISE EXCEPTION 'Gifts are currently disabled'; END IF;
  SELECT id INTO recipient FROM public.profiles WHERE id = _recipient_id;
  IF recipient IS NULL THEN RAISE EXCEPTION 'Recipient not found'; END IF;
  UPDATE public.profiles SET credits = credits - _amount, withdrawable_credits = greatest(0, withdrawable_credits - _amount)
   WHERE id = auth.uid() AND credits >= _amount RETURNING credits INTO bal;
  IF bal IS NULL THEN RAISE EXCEPTION 'Not enough credits'; END IF;
  UPDATE public.profiles SET credits = credits + _amount, withdrawable_credits = withdrawable_credits + _amount WHERE id = recipient;
  INSERT INTO public.credit_transfers (sender_id, recipient_id, amount) VALUES (auth.uid(), recipient, _amount);
  INSERT INTO public.notifications (user_id, kind, actor_id, amount) VALUES (recipient, 'gift', auth.uid(), _amount);
  RETURN bal;
END $$;
REVOKE ALL ON FUNCTION public.transfer_credits(uuid, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.transfer_credits(uuid, integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.gift_credits(_story_id uuid, _amount integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE author uuid; bal integer;
BEGIN
  IF _amount IS NULL OR _amount < 1 OR _amount > 10000 THEN RAISE EXCEPTION 'Invalid amount'; END IF;
  IF EXISTS (SELECT 1 FROM public.app_controls WHERE id = true AND NOT gifts_enabled) THEN RAISE EXCEPTION 'Gifts are currently disabled'; END IF;
  SELECT s.user_id INTO author FROM public.stories s WHERE s.id = _story_id AND s.country = (SELECT country FROM public.profiles WHERE id = auth.uid());
  IF author IS NULL THEN RAISE EXCEPTION 'Story not found'; END IF;
  IF author = auth.uid() THEN RAISE EXCEPTION 'You can''t gift your own story'; END IF;
  UPDATE public.profiles SET credits = credits - _amount, withdrawable_credits = greatest(0, withdrawable_credits - _amount)
   WHERE id = auth.uid() AND credits >= _amount RETURNING credits INTO bal;
  IF bal IS NULL THEN RAISE EXCEPTION 'Not enough credits'; END IF;
  UPDATE public.profiles SET credits = credits + _amount, withdrawable_credits = withdrawable_credits + _amount WHERE id = author;
  INSERT INTO public.credit_transfers (sender_id, recipient_id, story_id, amount) VALUES (auth.uid(), author, _story_id, _amount);
  INSERT INTO public.notifications (user_id, kind, actor_id, story_id, amount) VALUES (author, 'gift', auth.uid(), _story_id, _amount);
  RETURN bal;
END $$;

CREATE OR REPLACE FUNCTION public.request_withdrawal(_amount integer, _payout_details text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE bal integer; request_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _amount IS NULL OR _amount < 100 OR _amount > 1000000 THEN RAISE EXCEPTION 'Minimum withdrawal is 100'; END IF;
  IF _payout_details IS NULL OR length(trim(_payout_details)) < 5 OR length(trim(_payout_details)) > 500 THEN RAISE EXCEPTION 'Enter valid payout details'; END IF;
  IF EXISTS (SELECT 1 FROM public.withdrawal_requests WHERE user_id = auth.uid() AND status IN ('pending', 'approved', 'payout_pending')) THEN RAISE EXCEPTION 'A withdrawal is already in progress'; END IF;
  UPDATE public.profiles SET credits = credits - _amount, withdrawable_credits = withdrawable_credits - _amount
   WHERE id = auth.uid() AND credits >= _amount AND withdrawable_credits >= _amount RETURNING credits INTO bal;
  IF bal IS NULL THEN RAISE EXCEPTION 'Not enough withdrawable gift credits'; END IF;
  INSERT INTO public.withdrawal_requests (user_id, credits, amount_usd, payout_details) VALUES (auth.uid(), _amount, _amount, trim(_payout_details)) RETURNING id INTO request_id;
  RETURN request_id;
END $$;
REVOKE ALL ON FUNCTION public.request_withdrawal(integer, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.request_withdrawal(integer, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.review_withdrawal(_id uuid, _approve boolean, _fee numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.withdrawal_requests;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  SELECT * INTO r FROM public.withdrawal_requests WHERE id = _id FOR UPDATE;
  IF NOT FOUND OR r.status <> 'pending' THEN RAISE EXCEPTION 'Withdrawal is not pending'; END IF;
  IF _approve THEN
    IF _fee IS NULL OR _fee < 0 OR _fee > r.amount_usd THEN RAISE EXCEPTION 'Enter a valid actual fee'; END IF;
    UPDATE public.withdrawal_requests SET status = 'approved', fee_usd = _fee, reviewed_at = now() WHERE id = r.id;
  ELSE
    UPDATE public.withdrawal_requests SET status = 'rejected', reviewed_at = now() WHERE id = r.id;
    UPDATE public.profiles SET credits = credits + r.credits, withdrawable_credits = withdrawable_credits + r.credits WHERE id = r.user_id;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.review_withdrawal(uuid, boolean, numeric) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.review_withdrawal(uuid, boolean, numeric) TO authenticated;

CREATE OR REPLACE FUNCTION public.accept_withdrawal_quote(_id uuid, _accept boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.withdrawal_requests;
BEGIN
  SELECT * INTO r FROM public.withdrawal_requests WHERE id = _id AND user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND OR r.status <> 'approved' OR r.fee_usd IS NULL THEN RAISE EXCEPTION 'No fee quote to review'; END IF;
  IF _accept THEN
    UPDATE public.withdrawal_requests SET status = 'payout_pending' WHERE id = r.id;
  ELSE
    UPDATE public.withdrawal_requests SET status = 'rejected', reviewed_at = now() WHERE id = r.id;
    UPDATE public.profiles SET credits = credits + r.credits, withdrawable_credits = withdrawable_credits + r.credits WHERE id = r.user_id;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.accept_withdrawal_quote(uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.accept_withdrawal_quote(uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.mark_withdrawal_paid(_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  UPDATE public.withdrawal_requests SET status = 'paid', reviewed_at = now() WHERE id = _id AND status = 'payout_pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'Withdrawal is not ready for payout'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.mark_withdrawal_paid(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.mark_withdrawal_paid(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, country)
  VALUES (NEW.id, left(coalesce(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''), 100), NEW.email, nullif(left(NEW.raw_user_meta_data->>'country', 2), ''));
  IF lower(NEW.email) = 'nexusalert40@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
