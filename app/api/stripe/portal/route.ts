import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await getAuthenticatedUser();
  if (!auth) return NextResponse.json({ error: "Connectez-vous pour gérer votre abonnement." }, { status: 401 });
  const { data: profile, error } = await auth.supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (error) {
    console.error("Could not load customer billing profile:", error.message);
    return NextResponse.json({ error: "Impossible de charger votre abonnement." }, { status: 500 });
  }
  if (!profile?.stripe_customer_id) {
    return NextResponse.json({ error: "Aucun abonnement Stripe associé à ce compte." }, { status: 404 });
  }

  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const session = await getStripe().billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: `${siteUrl}/profile`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe billing portal session creation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "La gestion de votre abonnement est temporairement indisponible." }, { status: 502 });
  }
}
