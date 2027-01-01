// Déclarations du relais : les chiffres du jour d'un quai, pour l'espace État.
// Toujours par quai, jamais par personne.

import type { ProductState, QuaiDeclaration, QuaiDeclarationKind, QuaiQuantityBand } from "./types";

export const DECLARATION_KINDS: Array<{ kind: QuaiDeclarationKind; label: string; icon: string }> = [
  { kind: "sorties", label: "Pirogues sorties aujourd'hui", icon: "🚤" },
  { kind: "debarquement", label: "Débarquement du jour", icon: "🐟" },
  { kind: "prix", label: "Prix du jour", icon: "💰" },
  { kind: "sensibilisation", label: "Sensibilisation faite", icon: "📣" }
];

export const QUANTITY_BANDS: Array<{ band: QuaiQuantityBand; label: string }> = [
  { band: "moins_500", label: "Moins de 500 kg" },
  { band: "500_2000", label: "500 kg à 2 tonnes" },
  { band: "2000_5000", label: "2 à 5 tonnes" },
  { band: "plus_5000", label: "Plus de 5 tonnes" }
];

export const SENSITIZATION_TOPICS = ["Sécurité en mer et gilets", "Hygiène et glace", "Repos biologique", "Autre sujet"];

export function declarationSpecies(state: ProductState) {
  return state.species
    .filter((s) => s.active)
    .slice(0, 8)
    .map((s) => ({ id: s.id, label: s.localNames[0] ? `${s.nameFr} (${s.localNames[0]})` : s.nameFr }));
}

export function bandLabel(band?: QuaiQuantityBand) {
  return QUANTITY_BANDS.find((b) => b.band === band)?.label ?? "";
}

export function kindLabel(kind: QuaiDeclarationKind) {
  return DECLARATION_KINDS.find((k) => k.kind === kind)?.label ?? kind;
}

export function speciesNames(state: ProductState, ids?: string[]) {
  return (ids ?? []).map((sid) => state.species.find((s) => s.id === sid)?.nameFr).filter(Boolean).join(", ");
}

export function declarationText(state: ProductState, d: QuaiDeclaration) {
  if (d.kind === "sorties") return `${d.pirogues} pirogues sorties`;
  if (d.kind === "debarquement") {
    const parts = [`${d.pirogues} pirogues rentrées`];
    const sp = speciesNames(state, d.speciesIds);
    if (sp) parts.push(sp);
    if (d.quantityBand) parts.push(bandLabel(d.quantityBand).toLowerCase());
    return parts.join(" · ");
  }
  if (d.kind === "prix") return `${speciesNames(state, d.speciesIds)} : ${d.priceFcfaKg?.toLocaleString("fr-FR")} FCFA le kilo`;
  return `${d.people} personnes informées${d.topic ? ` · ${d.topic.toLowerCase()}` : ""}`;
}

// Pour chaque quai, la dernière déclaration de chaque sorte.
export function quaiDeclarationBoard(state: ProductState) {
  const recent = [...(state.quaiDeclarations ?? [])];
  const byQuai = new Map<string, Partial<Record<QuaiDeclarationKind, QuaiDeclaration>>>();
  for (const d of recent.sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const row = byQuai.get(d.territoryId) ?? {};
    if (!row[d.kind]) row[d.kind] = d;
    byQuai.set(d.territoryId, row);
  }
  return [...byQuai.entries()]
    .map(([territoryId, row]) => ({
      territoryId,
      territory: state.territories.find((t) => t.id === territoryId)?.name ?? territoryId,
      row,
      last: Object.values(row).reduce((max, d) => (d && d.createdAt > max ? d.createdAt : max), "")
    }))
    .sort((a, b) => b.last.localeCompare(a.last));
}

// Lire un nombre dans ce que le relais écrit ou dit : « 40 », « 40 pirogues », « environ 1 500 ».
export function readNumber(text: string) {
  const match = text.replace(/(\d)[\s.](?=\d{3}\b)/g, "$1").match(/\d+/);
  return match ? Number(match[0]) : undefined;
}

// « 1 3 », « 1,3 », « 1 et 3 » : plusieurs choix dans une liste.
export function readChoices(text: string, max: number) {
  const picks = [...new Set((text.match(/\d+/g) ?? []).map(Number).filter((n) => n >= 1 && n <= max))];
  return picks;
}
