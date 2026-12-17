"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, LoaderCircle } from "lucide-react";

export function CheckoutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function checkout() {
    setBusy(true); setError("");
    const response = await fetch("/api/stripe/checkout", { method: "POST" });
    const body = await response.json().catch(() => ({}));
    if (response.status === 401) { router.push("/login?next=/pricing"); return; }
    if (!response.ok || !body.url) {
      setBusy(false); setError(body.error || "Impossible de démarrer le paiement. Réessayez."); return;
    }
    window.location.assign(body.url);
  }

  return <div className="mt-8"><button onClick={checkout} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime px-5 py-4 font-bold text-forest transition hover:bg-white disabled:opacity-70">{busy?<><LoaderCircle size={17} className="animate-spin"/>Redirection…</>:<>Choisir My Ha Pro <ArrowUpRight size={17}/></>}</button>{error&&<p role="alert" className="mt-3 text-center text-sm text-red-200">{error}</p>}</div>;
}
