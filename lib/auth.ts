import { createClient } from "@/lib/supabase/server";

export async function getAuthenticatedUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return { supabase, user };
}

export function isAdmin(user: { app_metadata: Record<string, unknown> }) {
  return user.app_metadata.role === "admin";
}
