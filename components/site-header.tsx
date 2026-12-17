import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
      <Link href="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-lime"><Sparkles size={18} /></span>
        my ha<span className="text-forest">.</span>
      </Link>
      <nav className="hidden items-center gap-8 text-sm font-medium text-ink/70 md:flex">
        <Link href="/#fonctionnalites" className="transition hover:text-forest">Fonctionnalités</Link>
        <Link href="/pricing" className="transition hover:text-forest">Tarifs</Link>
        <Link href="/login" className="transition hover:text-forest">Connexion</Link>
      </nav>
      <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink">
        Créer mon CV <ArrowUpRight size={16} />
      </Link>
    </header>
  );
}
