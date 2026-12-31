import { redirect } from "next/navigation";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";

export const dynamic = "force-dynamic";

// Fil rouge de la visite guidée : une panne de machine à glace à
// Joal-Fadiouth, suivie du signal jusqu'au résultat. Les identifiants des
// situations varient d'une instance à l'autre : on choisit ici la plus
// complète (réglée, auteur prévenu) et on ouvre sa chaîne.
export default async function ExemplePage() {
  await requireSpace("etat", "/espace/etat/exemple");
  const state = await getState();
  const joal = state.territories.find((t) => t.name.startsWith("Joal"));
  // sit-glace est l'étape « L'État décide » de la visite : l'exemple réglé
  // en est un autre, pour que les deux étapes ne se confondent jamais.
  const ice = state.situations.filter((s) => s.id !== "sit-glace" && s.territoryId === joal?.id && /glace/i.test(s.title));
  const done = (s: (typeof ice)[number]) => s.status === "reglee" || s.status === "resultat";
  const best =
    ice.find((s) => done(s) && s.history.some((h) => h.label === "inform_actor")) ??
    ice.find(done) ??
    ice[0] ??
    state.situations.find((s) => s.id !== "sit-glace" && done(s));
  redirect(best ? `/espace/etat/chaine/${best.id}` : "/espace/etat/decisions");
}
