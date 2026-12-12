import { redirect } from "next/navigation";
import { currentSession } from "@/server/session";

// Garde de rôle côté serveur — même principe que
// src/app/app/(coordination)/administration/layout.tsx : le simulateur de
// démonstration lit/écrit des numéros de contact simulés (mandat T04 §11,
// "never expose actor phone numbers outside authorised internal views"),
// réservé à l'administration.
export default async function SimulateurWhatsappLayout({ children }: { children: React.ReactNode }) {
  const session = await currentSession();
  if (!session) redirect("/connexion?next=/app/simulateur-whatsapp");
  if (session.role !== "administrateur") redirect("/app/travail");
  return <>{children}</>;
}
