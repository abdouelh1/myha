"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const supabase = createClient();
    const result = mode === "register"
      ? await supabase.auth.signUp({
          email, password,
          options: {
            data: { full_name: String(form.get("name") || "").trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          },
        })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) { setError(result.error.message); return; }
    if (mode === "register" && !result.data.session) {
      setMessage("Un lien de vérification vient de vous être envoyé. Consultez votre boîte mail.");
      return;
    }
    const destination = params.get("next");
    router.replace(destination?.startsWith("/") && !destination.startsWith("//") ? destination : "/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {mode === "register" && <label className="block text-sm font-semibold">Nom complet<input name="name" required maxLength={100} autoComplete="name" className="form-input mt-2" placeholder="Camille Martin" /></label>}
      <label className="block text-sm font-semibold">Adresse e-mail<input name="email" type="email" required autoComplete="email" className="form-input mt-2" placeholder="vous@exemple.fr" /></label>
      <label className="block text-sm font-semibold">Mot de passe<input name="password" type="password" required minLength={8} autoComplete={mode === "register" ? "new-password" : "current-password"} className="form-input mt-2" placeholder="8 caractères minimum" /></label>
      {mode === "login" && <div className="text-right"><Link href="/auth/reset-password" className="text-xs font-semibold text-forest underline underline-offset-2">Mot de passe oublié ?</Link></div>}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="rounded-xl bg-mint p-3 text-sm text-forest">{message}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-forest px-5 py-3.5 font-bold text-white transition hover:bg-ink disabled:opacity-60">{busy ? "Un instant…" : mode === "register" ? "Créer mon compte" : "Me connecter"}</button>
      <p className="pt-2 text-center text-sm text-ink/60">{mode === "register" ? "Déjà un compte ?" : "Pas encore de compte ?"}{" "}<Link href={mode === "register" ? "/login" : "/register"} className="font-bold text-forest underline underline-offset-2">{mode === "register" ? "Connexion" : "Créer un compte"}</Link></p>
    </form>
  );
}
