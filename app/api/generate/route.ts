import OpenAI from "openai";
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import type { CvContent, DocumentKind } from "@/lib/types";

export const runtime = "nodejs";

type Fields = {
  job: string;
  experience: string;
  skills?: string;
  company?: string;
  motivation?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function boundedString(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

function isStringArray(value: unknown, maxItems: number): value is string[] {
  return Array.isArray(value) && value.length <= maxItems &&
    value.every((item) => typeof item === "string" && item.length <= 400);
}

function isCvContent(value: unknown): value is CvContent {
  if (!isRecord(value) || !boundedString(value.headline, 1, 180) ||
      !boundedString(value.summary, 1, 1200) || !isStringArray(value.skills, 24) ||
      !isStringArray(value.languages, 12) || !Array.isArray(value.experience) ||
      value.experience.length > 12 || !Array.isArray(value.education) || value.education.length > 8) {
    return false;
  }
  const experienceValid = value.experience.every((item) =>
    isRecord(item) && boundedString(item.role, 1, 180) &&
    boundedString(item.company, 1, 180) && boundedString(item.period, 1, 100) &&
    isStringArray(item.details, 8),
  );
  const educationValid = value.education.every((item) =>
    isRecord(item) && boundedString(item.degree, 1, 180) &&
    boundedString(item.school, 1, 180) && boundedString(item.period, 1, 100),
  );
  return experienceValid && educationValid;
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedUser();
  if (!auth) return NextResponse.json({ error: "Connectez-vous pour générer un document." }, { status: 401 });

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > 12_000) {
    return NextResponse.json({ error: "Le formulaire dépasse la taille maximale autorisée." }, { status: 413 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Le formulaire est invalide." }, { status: 400 });
  }
  if (!isRecord(payload) || !isRecord(payload.fields) ||
      (payload.kind !== "cv" && payload.kind !== "letter")) {
    return NextResponse.json({ error: "Vérifiez les champs du formulaire et réessayez." }, { status: 400 });
  }
  const rawFields = payload.fields;
  if (!boundedString(rawFields.job, 2, 160) || !boundedString(rawFields.experience, 20, 5000) ||
      (rawFields.skills !== undefined && !boundedString(rawFields.skills, 0, 1500)) ||
      (rawFields.company !== undefined && !boundedString(rawFields.company, 0, 160)) ||
      (rawFields.motivation !== undefined && !boundedString(rawFields.motivation, 0, 1500))) {
    return NextResponse.json({ error: "Vérifiez les champs du formulaire et réessayez." }, { status: 400 });
  }
  const kind: DocumentKind = payload.kind;
  const fields: Fields = {
    job: rawFields.job.trim(),
    experience: rawFields.experience.trim(),
    ...(typeof rawFields.skills === "string" ? { skills: rawFields.skills.trim() } : {}),
    ...(typeof rawFields.company === "string" ? { company: rawFields.company.trim() } : {}),
    ...(typeof rawFields.motivation === "string" ? { motivation: rawFields.motivation.trim() } : {}),
  };
  if (kind === "letter" && (!fields.company || !fields.motivation)) {
    return NextResponse.json({ error: "L’entreprise et vos motivations sont nécessaires." }, { status: 400 });
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "La génération IA n’est pas encore configurée." }, { status: 503 });
  const { data: allowed, error: limitError } = await auth.supabase.rpc("allow_document_generation");
  if (limitError) {
    console.error("Could not check document generation limit:", limitError.message);
    return NextResponse.json({ error: "La génération est temporairement indisponible." }, { status: 503 });
  }
  if (!allowed) {
    return NextResponse.json({ error: "Vous avez atteint la limite de 10 générations par heure. Réessayez plus tard." }, { status: 429 });
  }
  const openai = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const system = kind === "cv"
    ? "Tu es un coach carrière français. Rédige un CV crédible, professionnel et concis en français à partir uniquement des informations fournies. N'invente aucune entreprise, date, formation, métrique ou compétence. Si une donnée manque, omets-la. Retourne uniquement un objet JSON avec headline, summary, experience (role, company, period, details), education (degree, school, period), skills et languages."
    : "Tu es un coach carrière français. Rédige une lettre de motivation personnalisée, professionnelle, chaleureuse et concise en français. Utilise uniquement les informations fournies, n'invente aucune réalisation. Retourne uniquement le texte de la lettre, sans markdown.";
  let generated: CvContent | string;
  try {
    const completion = await openai.chat.completions.create({
      model,
      temperature: 0.55,
      max_tokens: kind === "cv" ? 1400 : 900,
      response_format: kind === "cv" ? { type: "json_object" } : { type: "text" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: JSON.stringify({
          ...fields,
          ...(kind === "cv" ? {
            candidateName: auth.user.user_metadata.full_name || "",
            candidateEmail: auth.user.email || "",
          } : {}),
        }) },
      ],
    });
    const content = completion.choices[0]?.message.content?.trim();
    if (!content) throw new Error("OpenAI returned an empty response.");
    if (kind === "cv") {
      const cv: unknown = JSON.parse(content);
      if (!isCvContent(cv)) throw new Error("The generated CV did not match the expected format.");
      generated = {
        ...cv,
        contact: {
          name: String(auth.user.user_metadata.full_name || "Candidat·e"),
          email: auth.user.email || "",
        },
      };
    } else {
      generated = content;
    }
  } catch (error) {
    console.error("Document generation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "La génération a échoué. Vérifiez vos informations et réessayez." }, { status: 502 });
  }

  const title = kind === "cv" ? `CV — ${fields.job}` : `Lettre — ${fields.company}`;
  const { data: document, error: saveError } = await auth.supabase
    .from("documents")
    .insert({ user_id: auth.user.id, title, kind, content: generated })
    .select("id,title,kind,content,created_at")
    .single();
  if (saveError || !document) {
    console.error("Could not save generated document:", saveError?.message);
    return NextResponse.json({ error: "Votre document a été créé, mais son enregistrement a échoué. Réessayez." }, { status: 500 });
  }
  return NextResponse.json({ document }, { status: 201 });
}
