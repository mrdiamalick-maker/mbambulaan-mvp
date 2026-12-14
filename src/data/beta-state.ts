// État initial de la BÊTA (lien officiel, base de données branchée).
//
// La bêta démarre VIDE de toute donnée de démonstration : seuls restent le
// référentiel géographique (les 18 territoires du littoral et leurs sites :
// quai, marché, zone de pêche), le référentiel des espèces et les offres
// d'abonnement. Aucun signal, acteur, équipement, situation ou programme
// fictif : tout ce qui apparaîtra viendra du terrain, saisi ou capté par
// l'équipe Mbàmbulaan pendant le pilote.
//
// L'état des territoires part de « stable » : la plateforme le recalcule à
// partir des situations et des équipements réellement enregistrés.

import { createDemoState } from "./demo-state";
import type { ProductState } from "@/domain/types";

export const BETA_ADMIN_ACTOR_ID = "act-admin";

export function createBetaState(): ProductState {
  const demo = createDemoState();
  const empty = Object.fromEntries(
    Object.entries(demo).map(([key, value]) => [key, Array.isArray(value) ? [] : value])
  ) as unknown as ProductState;

  return {
    ...empty,
    revision: 0,
    tenant: { ...demo.tenant, mode: "production" },
    territories: demo.territories.map((territory) => ({ ...territory, activity: "stable" })),
    sites: demo.sites.map((site) => ({ ...site, source: "Référentiel Mbàmbulaan" })),
    species: demo.species,
    plans: demo.plans,
    actors: [
      {
        id: BETA_ADMIN_ACTOR_ID,
        name: process.env.MBAMBULAAN_ADMIN_NAME?.trim() || "Administration Mbàmbulaan",
        role: "administrateur",
        territoryIds: demo.territories.map((territory) => territory.id),
        phone: "",
        verified: true
      }
    ]
  };
}
