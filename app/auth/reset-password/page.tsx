"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,
    });
    setBusy(false);
    if (resetError) setError(resetError.message);
    else setMessage("Si un compte existe pour cette adresse, un lien de réinitialisation vient d’être envoyé.");
  }

  return <main className="grid min-h-screen place-items-center px-5 py-12"><section className="w-full max-w-md rounded-3xl border border-forest/10 bg-white p-7 shadow-card sm:p-10"><Link href="/login" className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-ink/55"><ArrowLeft size={16}/>Retour à la connexion</Link><p className="eyebrow text-xs font-bold text-forest">Récupération du compte</p><h1 className="mt-3 font-display text-3xl font-extrabold">Mot de passe oublié ?</h1><p className="mb-7 mt-3 text-sm leading-6 text-ink/55">Entrez votre e-mail et nous vous enverrons un lien sécurisé pour choisir un nouveau mot de passe.</p><form onSubmit={submit} className="space-y-4"><label className="block text-sm font-semibold">Adresse e-mail<input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} className="form-input mt-2" autoComplete="email"/></label>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}{message&&<p role="status" className="rounded-xl bg-mint p-3 text-sm text-forest">{message}</p>}<button disabled={busy} className="w-full rounded-xl bg-forest px-5 py-3.5 font-bold text-white disabled:opacity-60">{busy?"Envoi…":"Envoyer le lien"}</button></form></section></main>;
}
