"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, LayoutDashboard, LogOut, Menu, Settings2, Sparkles, UserRound, X } from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/dashboard", label: "Vue d’ensemble", icon: LayoutDashboard },
  { href: "/cv", label: "Créer un CV", icon: FileText },
  { href: "/letter", label: "Lettre de motivation", icon: Sparkles },
  { href: "/profile", label: "Mon profil", icon: UserRound },
];

export function DashboardShell({ children, name, email, admin = false }: {
  children: React.ReactNode; name: string; email: string; admin?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function signOut() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      window.alert("La déconnexion a échoué. Réessayez.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[250px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-forest/10 bg-white p-5 transition-transform md:static md:w-auto md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <Link href="/" className="mb-10 flex items-center gap-2 px-2 font-display text-xl font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-lime"><Sparkles size={18} /></span> my ha.
        </Link>
        <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-ink/40">Espace personnel</div>
        <nav className="space-y-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${pathname === href ? "bg-mint text-forest" : "text-ink/60 hover:bg-paper hover:text-ink"}`}>
              <Icon size={18} strokeWidth={1.8} />{label}
            </Link>
          ))}
          {admin && <Link href="/admin" onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${pathname === "/admin" ? "bg-mint text-forest" : "text-ink/60 hover:bg-paper"}`}><Settings2 size={18} />Administration</Link>}
        </nav>
        <div className="mt-auto rounded-2xl bg-forest p-4 text-white">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold"><Sparkles size={15} className="text-lime" />Passez à Pro</div>
          <p className="mb-4 text-xs leading-5 text-white/70">Des candidatures qui font la différence, sans limite.</p>
          <Link href="/pricing" className="block rounded-lg bg-lime px-3 py-2 text-center text-xs font-bold text-forest">Découvrir l’offre</Link>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-forest/10 pt-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mint text-sm font-bold text-forest">{name?.[0]?.toUpperCase() || "M"}</span>
          <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{name || "Mon compte"}</div><div className="truncate text-xs text-ink/50">{email}</div></div>
          <button onClick={signOut} aria-label="Se déconnecter" className="rounded-lg p-2 text-ink/50 hover:bg-paper hover:text-ink"><LogOut size={17} /></button>
        </div>
      </aside>
      {open && <button aria-label="Fermer le menu" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/30 md:hidden" />}
      <main className="min-w-0">
        <div className="flex items-center justify-between border-b border-forest/10 bg-white/80 px-5 py-4 backdrop-blur md:hidden">
          <button onClick={() => setOpen(true)} aria-label="Ouvrir le menu" className="rounded-lg p-2"><Menu size={20} /></button>
          <Link href="/" className="font-display font-extrabold">my ha.</Link>
          <button onClick={() => setOpen(false)} aria-label="Fermer" className="p-2"><X size={20} /></button>
        </div>
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:py-10">{children}</div>
      </main>
    </div>
  );
}
