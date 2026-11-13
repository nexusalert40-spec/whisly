import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import type Stripe from "stripe";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { CREDIT_PACKS, PLANS, type PackId, type PlanId } from "./plans";
import { stripeSubtotalMatches } from "./payment-validation";

async function stripeClient() {
  const { default: Stripe } = await import("stripe");
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new Error("Stripe is not configured");
  return new Stripe(key, {
    apiVersion: "2025-08-27.basil",
    httpClient: Stripe.createFetchHttpClient(),
  });
}

function requestOrigin() {
  return new URL(getRequest().url).origin;
}

async function createCheckout(userId: string, kind: "credits" | "upgrade", itemId: string, origin: string) {
  const item = kind === "credits" ? CREDIT_PACKS[itemId as PackId] : PLANS[itemId as PlanId];
  if (!item) throw new Error("Unknown purchase");

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: profile } = await supabaseAdmin.from("profiles").select("email").eq("id", userId).maybeSingle();
  const stripe = await stripeClient();
  const metadata = { user_id: userId, kind, item_id: itemId };
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    ...(profile?.email ? { customer_email: profile.email } : {}),
    client_reference_id: userId,
    line_items: [{ price: item.priceId, quantity: 1 }],
    metadata,
    payment_intent_data: { metadata },
    success_url: `${origin}/payment-return?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/${kind === "credits" ? "credits" : "upgrade"}`,
  };
  const session = await stripe.checkout.sessions.create(params);
  if (!session.url) throw new Error("Stripe did not return a checkout URL");

  const { error } = await supabaseAdmin.from("stripe_payments").insert({
    user_id: userId,
    kind,
    item_id: itemId,
    amount: Number(item.price),
    credits: kind === "credits" ? CREDIT_PACKS[itemId as PackId].credits : null,
    stripe_session_id: session.id,
  });
  if (error) throw new Error("Could not record the checkout");
  return { url: session.url };
}

export const createCreditsCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ packId: z.enum(["pack_100", "pack_550", "pack_1200"]) }).parse(d))
  .handler(async ({ data, context }) => createCheckout(context.userId, "credits", data.packId, requestOrigin()));

export const createUpgradeCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ planId: z.enum(["month_1", "month_6", "year_1"]) }).parse(d))
  .handler(async ({ data, context }) => createCheckout(context.userId, "upgrade", data.planId, requestOrigin()));

/** Verify the paid Stripe session before releasing credits or membership time. */
export const verifyStripePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ sessionId: z.string().min(8).max(200) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: payment } = await context.supabase
      .from("stripe_payments")
      .select("user_id, kind, amount, currency, status")
      .eq("stripe_session_id", data.sessionId)
      .maybeSingle();
    if (!payment || payment.user_id !== context.userId) throw new Error("Payment not found");
    const kind = payment.kind === "upgrade" ? "upgrade" : "credits";
    if (payment.status === "completed") return { ok: true, kind };

    const stripe = await stripeClient();
    const session = await stripe.checkout.sessions.retrieve(data.sessionId);
    const belongsToUser = session.client_reference_id === context.userId && session.metadata?.["user_id"] === context.userId;
    if (!belongsToUser) throw new Error("Payment does not belong to this account");

    const amountMatches = stripeSubtotalMatches(session.amount_subtotal, session.currency, Number(payment.amount), payment.currency);
    if (!amountMatches) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("stripe_payments").update({ status: "amount_mismatch" }).eq("stripe_session_id", data.sessionId);
      throw new Error("Payment amount does not match");
    }
    if (session.status !== "complete" || session.payment_status !== "paid") throw new Error("Payment is not complete");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("fulfil_stripe_payment", {
      _session_id: session.id,
      _payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? "",
    });
    if (error) throw new Error("Could not fulfil the payment");
    return { ok: true, kind };
  });
