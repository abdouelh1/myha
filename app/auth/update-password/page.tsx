"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const password = String(new FormData(event.currentTarget).get("password") || "");
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(updateError.message);
    else setMessage("Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter.");
  }
  return <main className="grid min-h-screen place-items-center px-5 py-12"><section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-card"><h1 className="font-display text-3xl font-extrabold">Nouveau mot de passe</h1><p className="mb-7 mt-2 text-sm text-ink/55">Choisissez au moins 8 caractères.</p><form onSubmit={submit} className="space-y-4"><input name="password" type="password" minLength={8} required autoComplete="new-password" className="form-input" placeholder="Nouveau mot de passe"/>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}{message&&<p role="status" className="rounded-xl bg-mint p-3 text-sm text-forest">{message} <Link href="/login" className="font-bold underline">Connexion</Link></p>}<button disabled={busy} className="w-full rounded-xl bg-forest px-5 py-3 font-bold text-white disabled:opacity-60">{busy?"Enregistrement…":"Modifier le mot de passe"}</button></form></section></main>;
}
