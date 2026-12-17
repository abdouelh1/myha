"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";

export function PortalButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function openPortal() {
    setBusy(true); setError("");
    const response = await fetch("/api/stripe/portal", { method: "POST" });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.url) {
      setBusy(false); setError(body.error || "Impossible d’ouvrir la gestion de l’abonnement.");
      return;
    }
    window.location.assign(body.url);
  }

  return <div><button onClick={openPortal} disabled={busy} className="rounded-xl border border-forest/15 px-4 py-2.5 text-sm font-bold text-forest hover:bg-mint disabled:opacity-60">{busy?<span className="inline-flex items-center gap-2"><LoaderCircle size={15} className="animate-spin"/>Ouverture…</span>:"Gérer mon abonnement"}</button>{error&&<p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}</div>;
}
