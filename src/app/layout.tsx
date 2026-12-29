import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import { PwaRegistration } from "@/components/providers/PwaRegistration";
import { PublicAnalyticsTracker } from "@/components/public/PublicAnalyticsTracker";
import { fontVars } from "@/components/site/font-vars";
import "./globals.css";
import "./brand.css";
import "./public-design-system.css";
// produit-design-system.css (P2.DESIGN-0 §3) — import retiré : 0
// consommateur confirmé (aucune classe .op-* ni .op-scope utilisée dans
// tout src/**/*.tsx) pour un fichier censé porter le langage visuel de
// Coordination/Pro. Fichier conservé sur disque, non chargé, en attente
// d'une suppression complète dans un lot de nettoyage ultérieur — voir
// son en-tête pour le détail.
import "./etat-design-system.css";
import "./mb-foundations.css";
import "leaflet/dist/leaflet.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);
  const title = "Mbàmbulaan — Du quai à la décision, en un message";
  const description = "Programme de développement de la pêche artisanale et de l'économie maritime au Sénégal : écouter chaque quai, prévenir les risques en mer, transformer les problèmes en opportunités. Missions et services à impact.";

  return {
    metadataBase,
    title,
    description,
    manifest: "/manifest.webmanifest",
    icons: { icon: "/favicon.ico", apple: "/icons/apple-icon.png" },
    appleWebApp: { capable: true, title: "Mbàmbulaan", statusBarStyle: "default" },
    openGraph: {
      title,
      description,
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Mbàmbulaan, programme de développement de la pêche artisanale au Sénégal." }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og.jpg"]
    }
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // P2.DESIGN-0 (§10) — alignée sur le marine verrouillé (#0B1A2A) ; la
  // valeur précédente (#071d26) venait de --mb-navy (brand.css), un
  // navy legacy distinct de la palette de marque, jamais destiné à
  // piloter la couleur système PWA/navigateur.
  themeColor: "#042442"
};

// Public V2 (mandat "Relais exceptionnel Codex — Public V2 ISO design") —
// Newsreader (titres) et Instrument Sans (texte courant) sont les deux
// polices du HTML source Mbàmbulaan_Public_V2.html ; chargées ici une
// seule fois pour tout le site public, exposées en variables CSS et
// référencées directement par leur nom (fontFamily: 'var(--font-newsreader)…')
// dans les composants Public V2, sans dépendre d'une classe utilitaire.
// 2026-12-12 — passage à next/font/local : next/font/google téléchargeait
// ces polices PENDANT le build, appel réseau qui échoue de façon
// intermittente (Vercel, environnements sans accès Google Fonts). Mêmes
// familles, fichiers auto-hébergés (public/private-v3-fonts pour
// Newsreader, public/fonts/launch pour Instrument Sans, licence OFL).
const newsreader = localFont({ src: "../../public/private-v3-fonts/newsreader-variable-latin.woff2", weight: "200 800", style: "normal", variable: "--font-newsreader", display: "swap" });
const instrumentSans = localFont({ src: "../../public/fonts/launch/instrument-sans-latin-wght-normal.woff2", weight: "400 700", style: "normal", variable: "--font-instrument-sans", display: "swap" });

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${newsreader.variable} ${instrumentSans.variable} ${fontVars}`}>
      <body>
        <PwaRegistration />
        <PublicAnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
