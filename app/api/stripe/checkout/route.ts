import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await getAuthenticatedUser();
  if (!auth) return NextResponse.json({ error: "Connectez-vous pour vous abonner." }, { status: 401 });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  try {
    const stripe = getStripe();
    const { data: profile } = await auth.supabase.from("profiles").select("stripe_customer_id,subscription_status").eq("id", auth.user.id).maybeSingle();
    if (profile?.subscription_status === "active") {
      return NextResponse.json({ error: "Votre abonnement est déjà actif." }, { status: 409 });
    }
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: profile?.stripe_customer_id || undefined,
      customer_email: profile?.stripe_customer_id ? undefined : auth.user.email,
      client_reference_id: auth.user.id,
      line_items: [{
        price_data: {
          currency: "eur",
          unit_amount: 500,
          recurring: { interval: "month" },
          product_data: { name: "My Ha Pro", description: "Création illimitée de CV et lettres de motivation" },
        },
        quantity: 1,
      }],
      subscription_data: { metadata: { user_id: auth.user.id } },
      success_url: `${siteUrl}/dashboard?checkout=success`,
      cancel_url: `${siteUrl}/pricing?checkout=cancelled`,
    });
    if (!session.url) throw new Error("Stripe did not return a checkout URL.");
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe Checkout session creation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Le paiement est temporairement indisponible." }, { status: 502 });
  }
}
