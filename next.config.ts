import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(),
  // Migration de l'ancien Espace État vers l'expérience privée V3.
  // Les redirections restent temporaires jusqu'à validation du lot : le
  // navigateur ne doit pas mémoriser définitivement une migration qui n'a
  // pas encore été intégrée ni déployée.
  // Les anciens espaces (/app, /etat V3, /private-v3) sont remplacés par la
  // plateforme Terrain · Hub · État (/espace). On y redirige toute ancienne
  // adresse : un seul produit visible, aucun lien mort.
  async redirects() {
    return [
      { source: "/private-v3", destination: "/espace/etat", permanent: false },
      { source: "/etat", destination: "/espace/etat", permanent: false },
      { source: "/etat/:path*", destination: "/espace/etat", permanent: false },
      { source: "/app", destination: "/espace", permanent: false },
      { source: "/app/:path*", destination: "/espace", permanent: false },
      { source: "/design-foundations", destination: "/", permanent: false },
      { source: "/solutions", destination: "/contact?profil=signaler", permanent: false },
      { source: "/partager", destination: "/contact?profil=signaler", permanent: false },
      { source: "/atlas", destination: "/mbambulaan", permanent: false },
      { source: "/atlas/:path*", destination: "/mbambulaan", permanent: false },
      { source: "/decouvrir", destination: "/mbambulaan", permanent: false },
      { source: "/decouvrir/:path*", destination: "/mbambulaan", permanent: false },
      { source: "/espace/guide", destination: "/espace", permanent: false },
      { source: "/opportunites", destination: "/mbambulaan", permanent: false },
      { source: "/opportunites/:path*", destination: "/mbambulaan", permanent: false },
      // Simplification des espaces (décembre 2026) : un menu court par espace,
      // sans doublon. Les pages fusionnées renvoient vers celle qui reste.
      { source: "/espace/etat/atlas", destination: "/espace/etat", permanent: false },
      { source: "/espace/etat/territoires", destination: "/espace/etat", permanent: false },
      { source: "/espace/etat/infrastructures", destination: "/espace/etat", permanent: false },
      { source: "/espace/etat/priorites", destination: "/espace/etat/note", permanent: false },
      { source: "/espace/etat/tableaux", destination: "/espace/etat/note", permanent: false },
      { source: "/espace/etat/chaine", destination: "/espace/etat/decisions", permanent: false },
      { source: "/espace/etat/opportunites", destination: "/espace/etat/portefeuille", permanent: false },
      { source: "/espace/hub/situations", destination: "/espace/hub?etape=cours", permanent: false },
      { source: "/espace/terrain/dispositifs", destination: "/espace/terrain", permanent: false }
    ];
  },
  // La livraison publique est une recette démontrable. Un déploiement relié à
  // un fournisseur OTP réel doit définir explicitement DEMO_MODE=false.
  env: {
    DEMO_MODE: process.env.DEMO_MODE ?? "true",
    // Mode de la plateforme, connu au moment du build : « beta » dès qu'une
    // base de données est branchée (lien officiel), « demo » sinon.
    MBAMBULAAN_PLATFORM_MODE:
      process.env.MBAMBULAAN_DATA === "simulation"
        ? "demo"
        : process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL || process.env.MBAMBULAAN_MODE === "beta"
          ? "beta"
          : "demo"
  }
};

export default nextConfig;
