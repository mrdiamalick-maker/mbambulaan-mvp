import { redirect } from "next/navigation";
import localFont from "next/font/local";
import { currentSession } from "@/server/session";
import { InstitutionProductShell } from "@/components/institution/InstitutionProductShell";

// P2.DESIGN-1A.2 (North Star Claude Design) — typographie propre à
// l'Espace État : Newsreader (display éditorial) + IBM Plex Sans (corps/UI)
// + IBM Plex Mono (légendes techniques, ex. coordonnées cartographiques).
// Fichiers auto-hébergés via next/font/local (changement post-déploiement
// Dakar) — anciennement next/font/google, qui télécharge sa propre copie
// des polices Google Fonts PENDANT le build. Cet appel réseau au build a
// échoué de façon intermittente sur l'infrastructure de build Vercel
// (TypeError dans le loader interne de Next, aucun rapport avec le code
// applicatif), bloquant tout déploiement. Les mêmes fichiers .woff2 sont
// déjà présents dans le dépôt (public/private-v3-fonts/, extraits pour
// src/v3-template/fonts.css — voir son en-tête pour la provenance) : les
// réutiliser ici élimine complètement cette dépendance réseau au build,
// de façon permanente, plutôt que de compter sur une relance. Sous-ensemble
// latin seul (U+0000-00FF) : couvre tous les caractères accentués du
// français ; aucun style italique utilisé dans etat-design-system.css,
// donc aucun fichier italique n'est requis.
const newsreader = localFont({
  src: "../../../../public/private-v3-fonts/newsreader-variable-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-etat-display"
});
const ibmPlexSans = localFont({
  src: "../../../../public/private-v3-fonts/ibmplexsans-variable-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-etat-body"
});
const ibmPlexMono = localFont({
  src: [
    { path: "../../../../public/private-v3-fonts/ibmplexmono-400-latin.woff2", weight: "400", style: "normal" },
    { path: "../../../../public/private-v3-fonts/ibmplexmono-500-latin.woff2", weight: "500", style: "normal" }
  ],
  variable: "--font-etat-mono"
});

// Espace État : point d'entrée professionnel réservé au mandat ministère
// (rôle "institution") et à l'administrateur Mbàmbulaan pour supervision.
// Jamais accessible depuis le site public — garde posée côté serveur.
// Coquille : InstitutionProductShell (D9), pas ProductShell/AppShell —
// cette route est volontairement hors du groupe de routes
// src/app/app/(coordination) qui porte le shell partagé.
export default async function EtatLayout({ children }: { children: React.ReactNode }) {
  const session = await currentSession();
  if (!session) redirect("/connexion?next=/app/etat");
  if (session.role !== "institution" && session.role !== "administrateur") redirect("/app/travail");
  return (
    <div className={`${newsreader.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} contents`}>
      <InstitutionProductShell>{children}</InstitutionProductShell>
    </div>
  );
}
