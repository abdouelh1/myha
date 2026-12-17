import { NextResponse } from "next/server";
import { getAuthenticatedUser, isAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET() {
  const auth = await getAuthenticatedUser();
  if (!auth) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!isAdmin(auth.user)) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const supabase = createAdminClient();
  const [users, documents, subscriptions] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("documents").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("subscription_status", "active"),
  ]);
  const failure = users.error || documents.error || subscriptions.error;
  if (failure) {
    console.error("Could not load admin statistics:", failure.message);
    return NextResponse.json({ error: "Unable to load statistics." }, { status: 500 });
  }
  return NextResponse.json({
    users: users.count ?? 0,
    documents: documents.count ?? 0,
    activeSubscriptions: subscriptions.count ?? 0,
  });
}
