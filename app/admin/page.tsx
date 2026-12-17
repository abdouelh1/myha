import { redirect } from "next/navigation";
import { Users, FileText, CreditCard, Activity } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!isAdmin(user)) redirect("/dashboard");
  const adminClient = createAdminClient();
  const [users, documents, subscriptions] = await Promise.all([
    adminClient.from("profiles").select("id", { count: "exact", head: true }),
    adminClient.from("documents").select("id", { count: "exact", head: true }),
    adminClient.from("profiles").select("id", { count: "exact", head: true }).eq("subscription_status", "active"),
  ]);
  const hasError = Boolean(users.error || documents.error || subscriptions.error);
  if (hasError) {
    console.error("Could not load admin statistics:", users.error?.message, documents.error?.message, subscriptions.error?.message);
  }
  const stats = [
    { label: "Comptes inscrits", value: users.count ?? "—", icon: Users },
    { label: "Documents créés", value: documents.count ?? "—", icon: FileText },
    { label: "Abonnements actifs", value: subscriptions.count ?? "—", icon: CreditCard },
  ];
  return <DashboardShell name={String(user.user_metadata.full_name || "Administration")} email={user.email || ""} admin><div className="mb-9"><p className="eyebrow text-xs font-bold text-forest">Espace restreint</p><h1 className="mt-2 font-display text-4xl font-extrabold">Administration</h1><p className="mt-2 text-sm text-ink/55">Statistiques globales de votre application.</p></div>{hasError && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">Impossible de charger certaines statistiques. Réessayez plus tard.</p>}<section className="grid gap-4 sm:grid-cols-3">{stats.map(({label,value,icon:Icon})=><article key={label} className="rounded-2xl border border-forest/10 bg-white p-6 shadow-card"><span className="grid h-11 w-11 place-items-center rounded-xl bg-mint text-forest"><Icon size={20}/></span><p className="mt-5 text-sm text-ink/50">{label}</p><p className="mt-1 font-display text-3xl font-extrabold">{hasError ? "—" : value}</p></article>)}</section><div className="mt-7 rounded-2xl border border-forest/10 bg-white p-6"><div className="flex items-center gap-3"><Activity className="text-forest"/><div><h2 className="font-bold">Accès administrateur</h2><p className="mt-1 text-sm leading-6 text-ink/55">Les droits administrateur proviennent des métadonnées Supabase Auth et ne peuvent pas être modifiés depuis l’application.</p></div></div></div></DashboardShell>;
}
