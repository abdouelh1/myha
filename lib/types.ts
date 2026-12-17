export type DocumentKind = "cv" | "letter";

export type GeneratedDocument = {
  id: string;
  title: string;
  kind: DocumentKind;
  content: Record<string, unknown>;
  created_at: string;
};

export type CvContent = {
  contact?: { name: string; email: string };
  headline: string;
  summary: string;
  experience: Array<{ role: string; company: string; period: string; details: string[] }>;
  education: Array<{ degree: string; school: string; period: string }>;
  skills: string[];
  languages: string[];
};
