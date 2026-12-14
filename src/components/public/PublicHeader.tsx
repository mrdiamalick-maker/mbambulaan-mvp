"use client";

// PublicHeader — désormais l'en-tête de la Charte Mbàmbulaan (décembre
// 2026), partagé avec toutes les pages publiques. `dark` reste accepté
// pour les anciens appelants mais n'a plus d'effet.
import { SiteHeader } from "@/components/site/SiteChrome";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function PublicHeader(_props: { dark?: boolean }) {
  return <SiteHeader />;
}
