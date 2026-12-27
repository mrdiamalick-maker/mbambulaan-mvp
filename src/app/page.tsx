import type { Metadata } from "next";
import { LaunchPage } from "@/components/launch/LaunchPage";

// Accueil — page de lancement produit (direction « startup produit »,
// 2026-12-12). Remplace l'accueil éditorial Public V2 ; les contenus
// détails du programme vivent sur /mbambulaan.
export const metadata: Metadata = {
  title: "Mbàmbulaan — Du quai à la décision, en un message",
  description:
    "Mbàmbulaan, programme de développement de la pêche artisanale et de l'économie maritime au Sénégal : les signaux de chaque quai, suivis jusqu'au résultat, au service de l'État et de ses partenaires.",
  alternates: { canonical: "/", languages: { fr: "/", en: "/en" } }
};

export const dynamic = "force-dynamic";

export default function HomePage() {
  return <LaunchPage />;
}
