import Link from "next/link";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { CheckoutButton } from "@/components/checkout-button";

const benefits = [
  "CV et lettres de motivation générés avec l’IA",
  "Téléchargements PDF illimités",
  "Vos documents sauvegardés et accessibles partout",
  "Résiliation à tout moment",
];

export default function PricingPage() {
  return <main className="min-h-screen px-5 py-10 sm:px-8"><div className="mx-auto max-w-6xl"><Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-ink/55"><ArrowLeft size={16}/>Retour à l’accueil</Link><div className="mx-auto mt-14 max-w-2xl text-center"><p className="eyebrow text-xs font-bold text-forest">Un tarif, sans surprise</p><h1 className="mt-4 font-display text-5xl font-extrabold tracking-tight">Investissez dans <span className="text-forest">la suite.</span></h1><p className="mt-5 text-lg leading-7 text-ink/55">Tout ce qu’il faut pour présenter le meilleur de vous-même.</p></div><section className="mx-auto mt-12 max-w-lg rounded-[2rem] bg-forest p-7 text-white shadow-card sm:p-10"><div className="flex items-center gap-2 text-sm font-bold text-lime"><Sparkles size={17}/>MY HA PRO</div><div className="mt-7 flex items-end gap-2"><span className="font-display text-6xl font-extrabold">5 €</span><span className="pb-2 text-sm text-white/55">/ mois, sans engagement</span></div><p className="mt-3 text-sm text-white/60">Pour une candidature à la hauteur de votre ambition.</p><div className="my-7 h-px bg-white/15"/><ul className="space-y-4">{benefits.map((benefit)=><li key={benefit} className="flex items-start gap-3 text-sm"><Check size={17} className="mt-0.5 shrink-0 text-lime"/>{benefit}</li>)}</ul><CheckoutButton/><p className="mt-4 text-center text-xs text-white/45">Paiement sécurisé via Stripe. Annulez à tout moment.</p></section><p className="mt-8 text-center text-xs text-ink/40">Le paiement récurrent est géré par Stripe. L’abonnement est activé après confirmation du paiement.</p></div></main>;
}
