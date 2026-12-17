import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return <main className="grid min-h-screen lg:grid-cols-2">
    <section className="grid-paper hidden items-center justify-center bg-forest p-12 text-white lg:flex"><div className="max-w-md"><Link href="/" className="flex items-center gap-2 font-display text-2xl font-extrabold"><Sparkles className="text-lime"/>my ha.</Link><h1 className="mt-20 font-display text-5xl font-extrabold leading-tight">Le prochain chapitre de votre carrière commence ici.</h1><p className="mt-6 leading-7 text-white/60">Des mots justes peuvent ouvrir de grandes portes. On vous aide à les trouver.</p></div></section>
    <section className="flex items-center justify-center px-6 py-12"><div className="w-full max-w-md"><Link href="/" className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-ink/55"><ArrowLeft size={16}/>Retour à l’accueil</Link><p className="eyebrow text-xs font-bold text-forest">Ravi·e de vous revoir</p><h2 className="mt-3 font-display text-4xl font-extrabold">Connexion</h2><p className="mb-8 mt-2 text-sm text-ink/55">Connectez-vous pour retrouver vos documents.</p><Suspense><AuthForm mode="login"/></Suspense></div></section>
  </main>;
}
