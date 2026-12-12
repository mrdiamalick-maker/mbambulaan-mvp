import type { Metadata } from "next";
import { LaunchPage } from "@/components/launch/LaunchPage";

// Accueil — page de lancement produit (direction « startup produit »,
// 2026-12-12). Remplace l'accueil éditorial Public V2 ; les contenus
// éditoriaux restent accessibles via /decouvrir, /atlas et /mbambulaan.
export const metadata: Metadata = {
  title: "Mbàmbulaan — Du quai à la décision, en un message",
  description:
    "Mbàmbulaan transforme les messages WhatsApp des acteurs de la pêche artisanale en mises en relation concrètes et en données fiables pour piloter la filière."
};

export default function HomePage() {
  return <LaunchPage />;
}
