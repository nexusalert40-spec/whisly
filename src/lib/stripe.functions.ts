import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import type Stripe from "stripe";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { CREDIT_PACKS, PLANS, SUPPORT_PRICE_ID, normaliseWholeSupportAmount, type PackId, type PlanId } from "./plans";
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
  .handler(async ({ data, context }) => {
    const { data: controls } = await context.supabase.from("app_controls").select("credits_enabled").eq("id", true).maybeSingle();
    if (controls && !controls.credits_enabled) throw new Error("Credit purchases are currently disabled");
    return createCheckout(context.userId, "credits", data.packId, requestOrigin());
  });

export const createUpgradeCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ planId: z.enum(["month_1", "month_6", "year_1"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: controls } = await context.supabase.from("app_controls").select("upgrades_enabled").eq("id", true).maybeSingle();
    if (controls && !controls.upgrades_enabled) throw new Error("Upgrades are currently disabled");
    return createCheckout(context.userId, "upgrade", data.planId, requestOrigin());
  });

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

/** Public project support: a whole-dollar quantity of a tracked $1 Stripe price. */
export const createSupportCheckout = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ amount: z.number().int().min(1).max(100) }).parse(d))
  .handler(async ({ data }) => {
    const amount = normaliseWholeSupportAmount(data.amount);
    if (!amount) throw new Error("Choose a whole-dollar amount from 1 to 100");
    const stripe = await stripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: "project-support",
      line_items: [{ price: SUPPORT_PRICE_ID, quantity: amount }],
      metadata: { kind: "project_support" },
      payment_intent_data: { metadata: { kind: "project_support" } },
      success_url: `${requestOrigin()}/support-return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${requestOrigin()}/#support`,
    });
    if (!session.url) throw new Error("Stripe did not return a checkout URL");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("support_payments").insert({ amount, stripe_session_id: session.id });
    if (error) throw new Error("Could not record the support checkout");
    return { url: session.url };
  });

/** Return only the limited receipt for this exact support session; never expose account data. */
export const verifySupportPayment = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ sessionId: z.string().min(8).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: payment } = await supabaseAdmin.from("support_payments").select("amount,currency,status").eq("stripe_session_id", data.sessionId).maybeSingle();
    if (!payment) throw new Error("Support payment not found");
    if (payment.status === "completed") return { ok: true, amount: Number(payment.amount), currency: payment.currency };
    const stripe = await stripeClient();
    const session = await stripe.checkout.sessions.retrieve(data.sessionId);
    if (session.metadata?.["kind"] !== "project_support") throw new Error("Not a project-support payment");
    if (!stripeSubtotalMatches(session.amount_subtotal, session.currency, Number(payment.amount), payment.currency)) {
      await supabaseAdmin.from("support_payments").update({ status: "amount_mismatch" }).eq("stripe_session_id", data.sessionId);
      throw new Error("Support amount does not match");
    }
    if (session.status !== "complete" || session.payment_status !== "paid") throw new Error("Support payment is not complete");
    const { error } = await supabaseAdmin.from("support_payments").update({
      status: "completed",
      stripe_payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? "",
      processed_at: new Date().toISOString(),
    }).eq("stripe_session_id", data.sessionId);
    if (error) throw new Error("Could not confirm support");
    return { ok: true, amount: Number(payment.amount), currency: payment.currency };
  });
