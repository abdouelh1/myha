"use client";

import { FormEvent, useState } from "react";
import { Download, LoaderCircle, Sparkles } from "lucide-react";
import { jsPDF } from "jspdf";
import { useRouter } from "next/navigation";
import type { CvContent, DocumentKind } from "@/lib/types";

type Props = { kind: DocumentKind };
type Result = { id: string; title: string; content: CvContent | string };

export function DocumentGenerator({ kind }: Props) {
  const router = useRouter();
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setResult(null);
    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, fields: Object.fromEntries(formData.entries()) }),
    });
    const payload = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) { setError(payload.error || "La génération a échoué. Réessayez."); return; }
    setResult(payload.document);
    router.refresh();
  }

  function downloadPdf() {
    if (!result) return;
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = 210;
    const margin = 18;
    let y = 22;
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(19);
    pdf.text(result.title, margin, y, { maxWidth: pageWidth - margin * 2 }); y += 12;
    pdf.setDrawColor(22, 61, 45); pdf.line(margin, y, pageWidth - margin, y); y += 8;
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(10);
    const lines = typeof result.content === "string"
      ? result.content.split("\n")
      : [
          ...(result.content.contact ? [result.content.contact.name, result.content.contact.email] : []),
          result.content.headline, result.content.summary, "",
          ...result.content.experience.flatMap((item) => [`${item.role} — ${item.company} (${item.period})`, ...item.details.map((detail) => `• ${detail}`), ""]),
          "Formation", ...result.content.education.map((item) => `${item.degree} — ${item.school} (${item.period})`), "",
          `Compétences : ${result.content.skills.join(", ")}`, `Langues : ${result.content.languages.join(", ")}`,
        ];
    for (const paragraph of lines) {
      if (!paragraph) { y += 4; continue; }
      const wrapped = pdf.splitTextToSize(paragraph, pageWidth - margin * 2) as string[];
      if (y + wrapped.length * 5 > 280) { pdf.addPage(); y = 20; }
      pdf.text(wrapped, margin, y); y += wrapped.length * 5 + 2;
    }
    pdf.save(`${result.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`);
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[.9fr_1.1fr]">
      <form onSubmit={generate} className="space-y-4 rounded-3xl border border-forest/10 bg-white p-5 shadow-card sm:p-7">
        <h2 className="font-display text-xl font-extrabold">{kind === "cv" ? "Votre parcours" : "Votre candidature"}</h2>
        <p className="mb-5 text-sm leading-6 text-ink/55">Donnez-nous quelques éléments : l’IA les transforme en un document professionnel et personnalisé.</p>
        <label className="block text-sm font-semibold">{kind === "cv" ? "Poste recherché" : "Intitulé du poste"}<input name="job" required maxLength={160} className="form-input mt-2" placeholder="Ex. Cheffe de projet digital" /></label>
        {kind === "letter" && <label className="block text-sm font-semibold">Entreprise<input name="company" required maxLength={160} className="form-input mt-2" placeholder="Ex. Atelier Studio" /></label>}
        <label className="block text-sm font-semibold">Expériences, réalisations et contexte<textarea name="experience" required minLength={20} maxLength={5000} rows={6} className="form-input mt-2 resize-y" placeholder="Décrivez votre parcours, vos missions, vos résultats chiffrés…" /></label>
        {kind === "cv" && <label className="block text-sm font-semibold">Formation et compétences<input name="skills" required maxLength={1500} className="form-input mt-2" placeholder="Formation, outils, langues, points forts…" /></label>}
        {kind === "letter" && <label className="block text-sm font-semibold">Pourquoi cette entreprise ?<textarea name="motivation" required maxLength={1500} rows={3} className="form-input mt-2" placeholder="Vos motivations et votre intérêt pour l’entreprise…" /></label>}
        <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3.5 font-bold text-white transition hover:bg-ink disabled:opacity-60">
          {busy ? <><LoaderCircle size={17} className="animate-spin" />Rédaction en cours…</> : <><Sparkles size={17} />Générer mon document</>}
        </button>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <p className="text-center text-xs leading-5 text-ink/45">Vérifiez et personnalisez toujours le contenu avant de l’envoyer. Vos données restent privées.</p>
      </form>
      <section className="min-h-[460px] rounded-3xl border border-forest/10 bg-white p-5 shadow-card sm:p-7">
        <div className="mb-6 flex items-center justify-between border-b border-forest/10 pb-4">
          <div><div className="text-xs font-bold uppercase tracking-[.16em] text-ink/40">Aperçu</div><div className="mt-1 font-display font-extrabold">{result?.title || "Votre document apparaîtra ici"}</div></div>
          {result && <button onClick={downloadPdf} className="inline-flex items-center gap-2 rounded-xl bg-mint px-4 py-2.5 text-sm font-bold text-forest"><Download size={16} />PDF</button>}
        </div>
        {!result ? <div className="grid min-h-[330px] place-items-center text-center"><div><span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-paper text-forest"><Sparkles /></span><p className="max-w-xs text-sm leading-6 text-ink/50">Remplissez le formulaire pour créer votre document personnalisé.</p></div></div> :
          typeof result.content === "string" ? <div className="whitespace-pre-wrap text-sm leading-7 text-ink/75">{result.content}</div> :
          <div className="prose-document text-sm text-ink/75">{result.content.contact && <p className="mb-2 text-xs text-ink/50">{result.content.contact.name} · {result.content.contact.email}</p>}<h2 className="!mt-0 !text-2xl">{result.content.headline}</h2><p>{result.content.summary}</p><h2>Expérience professionnelle</h2>{result.content.experience.map((item, i) => <div key={i}><p className="font-bold">{item.role} — {item.company}</p><p className="text-xs text-ink/50">{item.period}</p><ul>{item.details.map((detail, j) => <li key={j}>{detail}</li>)}</ul></div>)}<h2>Formation</h2>{result.content.education.map((item, i) => <p key={i}><strong>{item.degree}</strong> — {item.school} <span className="text-ink/50">{item.period}</span></p>)}<h2>Compétences</h2><p>{result.content.skills.join(" · ")}</p><p className="mt-3 text-xs text-ink/50">Langues : {result.content.languages.join(" · ")}</p></div>}
      </section>
    </div>
  );
}
