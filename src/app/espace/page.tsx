import { redirect } from "next/navigation";
import { currentSession } from "@/server/session";
import { homeSpaceFor } from "@/server/plateforme-access";

export const dynamic = "force-dynamic";

// Point d'entrée après connexion : chaque rôle arrive dans son espace.
export default async function EspacePage() {
  const session = await currentSession();
  if (!session) redirect("/connexion?next=/espace");
  redirect(`/espace/${homeSpaceFor(session.role)}`);
}
