import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Ha — Votre prochain chapitre commence ici",
  description: "Créez un CV et une lettre de motivation remarquables avec l'aide de l'IA.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
