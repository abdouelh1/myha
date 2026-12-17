import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, FileText, Heart, Sparkles, WandSparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <main>
      <div className="noise overflow-hidden bg-paper">
        <SiteHeader />
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-12 sm:px-8 sm:pb-28 sm:pt-20 lg:grid-cols-[1.05fr_.95fr]">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-forest/10 bg-white px-4 py-2 text-xs font-semibold text-forest shadow-sm"><Sparkles size={14} />L’IA au service de votre prochain chapitre</div>
            <h1 className="max-w-3xl font-display text-5xl font-extrabold leading-[1.05] tracking-[-.055em] sm:text-6xl lg:text-[4.5rem]">Votre talent mérite un <span className="text-forest underline decoration-lime decoration-8 underline-offset-2">CV remarquable.</span></h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-ink/60">Le bon poste commence par les bons mots. Créez un CV et une lettre qui vous ressemblent, avec l’aide de l’IA.</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/register" className="inline-flex items-center gap-3 rounded-full bg-forest px-7 py-4 font-bold text-white transition hover:-translate-y-0.5 hover:bg-ink">Créer mon CV gratuitement <ArrowUpRight size={17} /></Link>
              <Link href="#fonctionnalites" className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-ink/60">Découvrir <ArrowDown size={15} /></Link>
            </div>
            <div className="mt-10 flex items-center gap-4 text-xs text-ink/50"><div className="flex -space-x-2">{["C", "M", "A", "S"].map((item, i) => <span key={i} className={`grid h-8 w-8 place-items-center rounded-full border-2 border-paper text-xs font-bold ${i % 2 ? "bg-lime text-forest" : "bg-mint text-forest"}`}>{item}</span>)}</div><span><strong className="text-ink">+2 400</strong> candidats accompagnés</span><span className="text-lime">★★★★★</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -right-4 -top-5 z-10 rounded-2xl bg-lime p-4 shadow-lg sm:-right-8 sm:top-8"><WandSparkles size={25} className="text-forest" /></div>
            <div className="absolute -bottom-5 -left-4 z-10 rounded-2xl bg-white px-5 py-4 shadow-card sm:-left-10"><div className="flex items-center gap-2 text-sm font-bold text-forest"><Check size={17} />Prêt en quelques minutes</div></div>
            <div className="rotate-1 rounded-[2rem] border border-forest/10 bg-white p-5 shadow-[0_35px_80px_rgba(22,61,45,.15)] sm:p-8">
              <div className="flex items-center justify-between border-b border-forest/10 pb-5"><div><div className="h-2 w-14 rounded-full bg-lime" /><p className="mt-3 font-display text-2xl font-extrabold">Camille Martin</p><p className="mt-1 text-xs text-ink/50">Cheffe de projet digital</p></div><div className="grid h-14 w-14 place-items-center rounded-2xl bg-mint text-lg font-bold text-forest">CM</div></div>
              <div className="grid grid-cols-[1fr_.7fr] gap-5 pt-5">
                <div><p className="mb-2 text-[9px] font-extrabold uppercase tracking-[.2em] text-forest">Expérience</p><div className="space-y-4"><div><p className="text-xs font-bold">Responsable marketing</p><p className="text-[10px] text-ink/45">Maison Créative · 2021 — 2024</p><p className="mt-1 text-[10px] leading-4 text-ink/60">Pilotage de campagnes 360° et croissance de l’engagement de +38%.</p></div><div><p className="text-xs font-bold">Cheffe de projet</p><p className="text-[10px] text-ink/45">Studio Nord · 2019 — 2021</p></div></div></div>
                <div><p className="mb-2 text-[9px] font-extrabold uppercase tracking-[.2em] text-forest">Compétences</p><div className="flex flex-wrap gap-1.5">{["Stratégie", "SEO", "Notion", "Figma", "Analytics"].map((tag) => <span key={tag} className="rounded-full bg-paper px-2 py-1 text-[9px] font-semibold text-ink/60">{tag}</span>)}</div><div className="mt-8 rounded-xl bg-forest p-3 text-white"><Sparkles size={13} className="text-lime" /><p className="mt-2 text-[9px] leading-4 text-white/75">Une histoire professionnelle qui donne envie d’en savoir plus.</p></div></div>
              </div>
              <div className="mt-5 h-2 w-full rounded-full bg-paper"><div className="h-2 w-[78%] rounded-full bg-lime" /></div>
            </div>
            <div className="absolute -bottom-12 -right-4 -z-10 h-40 w-40 rounded-full bg-lime/40 blur-3xl" />
          </div>
        </section>
      </div>
      <section id="fonctionnalites" className="bg-white px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center"><p className="eyebrow text-xs font-bold text-forest">Simplement vous, en mieux</p><h2 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Tout pour faire <span className="text-forest">bonne impression.</span></h2><p className="mt-5 leading-7 text-ink/55">Moins de temps à chercher les mots. Plus de temps à trouver le poste qui vous correspond.</p></div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[{icon: WandSparkles,title:"L’IA vous accompagne",text:"Des suggestions adaptées à votre parcours et au poste que vous visez, sans jamais perdre votre voix."},{icon: FileText,title:"Des documents qui vous ressemblent",text:"Un CV soigné et une lettre de motivation personnalisée, prêts à être téléchargés en PDF."},{icon: Heart,title:"Votre parcours, en sécurité",text:"Retrouvez vos créations à tout moment. Vos informations restent privées et sous votre contrôle."}].map(({icon: Icon,title,text},i)=><article key={title} className={`rounded-3xl p-7 ${i===1?"bg-forest text-white":"bg-paper"}`}><span className={`grid h-12 w-12 place-items-center rounded-2xl ${i===1?"bg-white/10 text-lime":"bg-mint text-forest"}`}><Icon size={21}/></span><h3 className="mt-7 font-display text-xl font-extrabold">{title}</h3><p className={`mt-3 text-sm leading-6 ${i===1?"text-white/65":"text-ink/55"}`}>{text}</p></article>)}
          </div>
        </div>
      </section>
      <section className="bg-lime px-5 py-16 sm:px-8"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row"><div><p className="eyebrow text-xs font-bold text-forest/60">Le prochain chapitre est à vous</p><h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">Prêt·e à vous lancer ?</h2></div><Link href="/register" className="inline-flex items-center gap-3 rounded-full bg-forest px-7 py-4 font-bold text-white hover:bg-ink">Créer mon premier document <ArrowRight size={17}/></Link></div></section>
      <footer className="flex flex-col items-center justify-between gap-3 bg-forest px-5 py-7 text-xs text-white/50 sm:flex-row sm:px-10"><Link href="/" className="font-display text-lg font-extrabold text-white">my ha.</Link><span>© {new Date().getFullYear()} My Ha. Fait avec soin pour votre carrière.</span><Link href="/pricing" className="hover:text-white">Tarifs</Link></footer>
    </main>
  );
}
