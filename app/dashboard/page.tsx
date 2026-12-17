import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, FileText, Plus, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: profile }, { data: documents, error }] = await Promise.all([
    supabase.from("profiles").select("full_name,subscription_status").eq("id", user.id).maybeSingle(),
    supabase.from("documents").select("id,title,kind,created_at").order("created_at", { ascending: false }).limit(8),
  ]);
  if (error) console.error("Could not load user documents:", error.message);
  const name = profile?.full_name || String(user.user_metadata.full_name || "").split(" ")[0] || "vous";
  return <DashboardShell name={profile?.full_name || name} email={user.email || ""} admin={user.app_metadata.role === "admin"}>
    <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="eyebrow text-xs font-bold text-forest">Votre espace</p><h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">Bonjour, {name} <span>👋</span></h1><p className="mt-2 text-sm text-ink/55">Un nouveau projet professionnel commence par une bonne candidature.</p></div><Link href="/pricing" className="inline-flex items-center gap-2 self-start rounded-full border border-forest/15 bg-white px-4 py-2.5 text-xs font-bold text-forest sm:self-auto">{profile?.subscription_status === "active" ? "Offre Pro active" : "Découvrir l’offre Pro"}<ArrowUpRight size={14}/></Link></div>
    <section className="grid gap-4 sm:grid-cols-2">
      {[{href:"/cv",icon:FileText,title:"Créer un CV",text:"Présentez votre expérience avec clarté et impact.",cta:"Commencer mon CV"},{href:"/letter",icon:Sparkles,title:"Écrire une lettre",text:"Une lettre personnalisée qui donne envie de vous rencontrer.",cta:"Rédiger ma lettre"}].map(({href,icon:Icon,title,text,cta})=><Link key={href} href={href} className="group rounded-3xl bg-forest p-6 text-white transition hover:-translate-y-1 hover:shadow-card sm:p-8"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-lime"><Icon size={22}/></span><h2 className="mt-6 font-display text-2xl font-extrabold">{title}</h2><p className="mt-2 max-w-xs text-sm leading-6 text-white/60">{text}</p><span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-lime">{cta}<ArrowUpRight size={16}/></span></Link>)}
    </section>
    <section className="mt-10"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-xl font-extrabold">Mes documents</h2><p className="mt-1 text-sm text-ink/50">{documents?.length || 0} document{documents?.length === 1 ? "" : "s"} récemment créé{documents?.length === 1 ? "" : "s"}</p></div><Link href="/cv" className="inline-flex items-center gap-2 text-sm font-bold text-forest"><Plus size={16}/>Nouveau</Link></div>
      {error ? <div role="alert" className="rounded-2xl bg-red-50 px-5 py-8 text-center text-sm text-red-700">Impossible de charger vos documents. Actualisez la page pour réessayer.</div> : documents?.length ? <div className="overflow-hidden rounded-2xl border border-forest/10 bg-white">{documents.map((doc)=><div key={doc.id} className="flex items-center justify-between gap-3 border-b border-forest/10 px-5 py-4 last:border-0"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint text-forest"><FileText size={17}/></span><div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{doc.title}</div><div className="mt-1 text-xs text-ink/45">{doc.kind === "cv" ? "CV" : "Lettre"} · {new Date(doc.created_at).toLocaleDateString("fr-FR")}</div></div><span className="rounded-full bg-paper px-3 py-1 text-xs text-ink/50">Enregistré</span></div>)}</div> : <div className="rounded-2xl border border-dashed border-forest/20 bg-white px-5 py-12 text-center"><FileText className="mx-auto text-forest/40"/><p className="mt-3 text-sm font-semibold">Vos créations apparaîtront ici.</p><p className="mt-1 text-xs text-ink/50">Générez votre premier document pour commencer.</p></div>}
    </section>
  </DashboardShell>;
}
