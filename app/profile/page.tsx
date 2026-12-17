"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { PortalButton } from "@/components/portal-button";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [admin, setAdmin] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState("inactive");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError || !user) { router.replace("/login"); return; }
      setEmail(user.email || "");
      setAdmin(user.app_metadata.role === "admin");
      const { data, error: profileError } = await supabase.from("profiles").select("full_name,subscription_status").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (profileError) setError("Impossible de charger votre profil.");
      else {
        setName(data?.full_name || "");
        setSubscriptionStatus(data?.subscription_status || "inactive");
      }
    }
    void load();
    return () => { active = false; };
  }, [router]);

  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) { setBusy(false); setError("Votre session a expiré. Reconnectez-vous."); return; }
    const { error: saveError } = await supabase.from("profiles").update({ full_name: name.trim() }).eq("id", user.id);
    setBusy(false);
    if (saveError) setError("La mise à jour du profil a échoué.");
    else setMessage("Votre profil a été mis à jour.");
  }

  return <DashboardShell name={name} email={email} admin={admin}><div className="mb-8"><p className="eyebrow text-xs font-bold text-forest">Votre espace</p><h1 className="mt-2 font-display text-4xl font-extrabold">Mon profil</h1></div><form onSubmit={save} className="max-w-2xl space-y-5 rounded-3xl bg-white p-6 shadow-card sm:p-8"><label className="block text-sm font-semibold">Nom complet<input value={name} onChange={(e)=>setName(e.target.value)} required maxLength={100} className="form-input mt-2"/></label><label className="block text-sm font-semibold">Adresse e-mail<input value={email} disabled className="form-input mt-2 cursor-not-allowed opacity-60"/><span className="mt-2 block text-xs font-normal text-ink/45">Pour modifier votre adresse e-mail, contactez l’assistance.</span></label>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}{message&&<p role="status" className="text-sm text-forest">{message}</p>}<button disabled={busy} className="rounded-xl bg-forest px-5 py-3 font-bold text-white disabled:opacity-60">{busy?"Enregistrement…":"Enregistrer"}</button></form><section className="mt-6 max-w-2xl rounded-3xl bg-white p-6 shadow-card sm:p-8"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="font-display text-xl font-extrabold">Abonnement</h2><p className="mt-1 text-sm text-ink/55">{subscriptionStatus === "active" ? "My Ha Pro est actif." : "Aucun abonnement actif."}</p></div>{subscriptionStatus === "active" ? <PortalButton/> : <a href="/pricing" className="inline-flex w-fit rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white">Découvrir My Ha Pro</a>}</div></section></DashboardShell>;
}
