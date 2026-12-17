import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { DocumentGenerator } from "@/components/document-generator";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
  return <DashboardShell name={profile?.full_name || ""} email={user.email || ""} admin={user.app_metadata.role === "admin"}>
    <div className="mb-8"><p className="eyebrow text-xs font-bold text-forest">Un parcours, une histoire</p><h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">Créer mon CV</h1><p className="mt-2 text-sm text-ink/55">Les bons mots pour faire ressortir ce qui vous rend unique.</p></div>
    <DocumentGenerator kind="cv"/>
  </DashboardShell>;
}
