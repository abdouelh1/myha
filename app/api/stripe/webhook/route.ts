import type Stripe from "stripe";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

async function updateSubscription(subscription: Stripe.Subscription) {
  const supabase = createAdminClient();
  const userId = subscription.metadata.user_id;
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
  const status = subscription.status === "active" || subscription.status === "trialing"
    ? subscription.status
    : subscription.status === "past_due" ? "past_due" : "canceled";
  let resolvedUserId = userId;
  if (!resolvedUserId) {
    const { data } = await supabase.from("profiles").select("id").eq("stripe_customer_id", customerId).maybeSingle();
    resolvedUserId = data?.id;
  }
  if (!resolvedUserId) throw new Error(`No profile found for Stripe customer ${customerId}.`);
  const { error } = await supabase.from("profiles").update({
    stripe_customer_id: customerId,
    stripe_subscription_id: subscription.id,
    subscription_status: status,
    subscription_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
  }).eq("id", resolvedUserId);
  if (error) throw new Error(`Could not update subscription: ${error.message}`);
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return NextResponse.json({ error: "Webhook configuration is missing." }, { status: 400 });
  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, secret);
  } catch (error) {
    console.error("Invalid Stripe webhook signature:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }
  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode === "subscription" && session.subscription) {
        const subscription = await getStripe().subscriptions.retrieve(String(session.subscription));
        if (session.client_reference_id && !subscription.metadata.user_id) {
          await getStripe().subscriptions.update(subscription.id, { metadata: { user_id: session.client_reference_id } });
          subscription.metadata.user_id = session.client_reference_id;
        }
        await updateSubscription(subscription);
      }
    } else if (event.type.startsWith("customer.subscription.")) {
      await updateSubscription(event.data.object as Stripe.Subscription);
    }
  } catch (error) {
    console.error("Stripe webhook processing failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
