import type { ProductState } from "./types";
import { trainingNeeds } from "./formation";
import { campaigns } from "./dispositifs";

// Prévention des départs en mer : ce que les CLPA font avec Mbàmbulaan,
// compté à partir des données existantes (campagne relayée, alertes de
// sécurité en mer, besoins en formation). Mbàmbulaan reste du côté de la
// prévention et de la sécurité en mer : il ne suit aucune personne.
const DAY = 86_400_000;

export function preventionView(state: ProductState, now = Date.now()) {
  const campaign = campaigns(state).find((c) => c.id === "cmp-prevention");
  const since = now - 30 * DAY;
  const seaAlerts = state.signals.filter((s) => s.category === "securite" && Date.parse(s.createdAt ?? "") >= since).length;
  const training = trainingNeeds(state).length;
  return {
    informed: campaign?.reached ?? 0,
    quais: campaign?.quais ?? 0,
    seaAlerts,
    training
  };
}
