import { applyCommand } from "@/domain/rules";
import type { ProductState, Signal } from "@/domain/types";

// Besoins en formation de démonstration (volet « besoins et capacités »).
// Créés par la même commande qu'un geste humain (create_signal), datés sur
// les dernières semaines. Ce sont des exemples de démonstration : aucun
// chiffre, aucun nom réel.
const DAY = 86_400_000;
const COORDINATOR = "act-coordinateur";

const ITEMS: Array<{ territoryId: string; daysAgo: number; channel: Signal["channel"]; title: string; text: string }> = [
  { territoryId: "joal", daysAgo: 3, channel: "terrain", title: "Former les transformatrices à l'hygiène pour l'export", text: "Les transformatrices du GIE demandent une formation en hygiène et qualité pour vendre à l'export." },
  { territoryId: "kayar", daysAgo: 5, channel: "poste_quai", title: "Former les jeunes pêcheurs à la sécurité en mer", text: "Les jeunes pêcheurs demandent une formation en sécurité en mer : gilets, radio, gestes de survie." },
  { territoryId: "mbour", daysAgo: 8, channel: "terrain", title: "Former le GIE des mareyeuses à la gestion", text: "Le GIE des mareyeuses veut apprendre à tenir ses comptes et à préparer un dossier de financement." },
  { territoryId: "saint-louis", daysAgo: 11, channel: "poste_quai", title: "Former les capitaines à la sécurité en mer", text: "Les capitaines demandent une formation en sécurité en mer avant la saison des houles." },
  { territoryId: "kafountine", daysAgo: 14, channel: "terrain", title: "Former les transformatrices au fumage amélioré", text: "Les transformatrices demandent une formation au fumage amélioré et à l'hygiène des produits." },
  { territoryId: "rufisque", daysAgo: 18, channel: "terrain", title: "Former les relais au numérique", text: "Les relais du quai demandent une formation à l'usage du téléphone pour transmettre les signalements." }
];

export function applyDemoFormation(state: ProductState, now = Date.now()): ProductState {
  if (state.signals.some((s) => s.category === "formation")) return state;
  let next = state;
  const previous = globalThis.mbambulaanReplayClock;
  try {
    for (const item of ITEMS) {
      if (!next.territories.some((t) => t.id === item.territoryId)) continue;
      const at = new Date(now - item.daysAgo * DAY).toISOString();
      globalThis.mbambulaanReplayClock = () => at;
      next = applyCommand(next, {
        type: "create_signal",
        actorId: COORDINATOR,
        territoryId: item.territoryId,
        title: item.title,
        description: item.text,
        channel: item.channel,
        category: "formation"
      });
    }
  } finally {
    globalThis.mbambulaanReplayClock = previous;
  }
  return next;
}
