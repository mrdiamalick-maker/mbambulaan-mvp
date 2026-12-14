// Deux modes, jamais mélangés :
// - « beta »  : lien officiel, base de données branchée (DATABASE_URL). La
//   plateforme démarre vide (référentiel seul) et conserve tout ce qui y
//   est saisi. Aucun compte ni scénario de démonstration.
// - « demo »  : lien de démonstration, sans base. Données de démonstration
//   et scénarios terrain rejoués, réinitialisés à chaque redémarrage.
// MBAMBULAAN_MODE=beta force la bêta sans base (tests locaux uniquement :
// les données restent alors en mémoire).
import { databaseUrl } from "@/server/database-url";

export type PlatformMode = "beta" | "demo";

export function platformMode(): PlatformMode {
  if (process.env.MBAMBULAAN_MODE === "beta" || databaseUrl()) return "beta";
  return "demo";
}

export const isBeta = () => platformMode() === "beta";
