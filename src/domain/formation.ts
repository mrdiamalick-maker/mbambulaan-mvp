import type { ProductState } from "./types";
import { DISPOSITIFS } from "./dispositifs";

// Besoins et capacités : Mbàmbulaan ne forme pas lui-même. Il repère les
// besoins en formation exprimés sur les quais et les relie aux formations
// qui existent déjà (dispositifs réels, sourcés). Tout est compté à partir
// des signaux de catégorie « formation » et des messages dont le sujet est
// la formation : aucun chiffre n'est saisi à la main.

export type TrainingTheme = "securite" | "hygiene" | "gestion" | "transformation" | "numerique" | "autre";

export const trainingThemeLabels: Record<TrainingTheme, string> = {
  securite: "Sécurité en mer",
  hygiene: "Hygiène et qualité",
  gestion: "Gestion et financement",
  transformation: "Transformation du poisson",
  numerique: "Numérique",
  autre: "Autres métiers"
};

const THEME_WORDS: Array<[TrainingTheme, string[]]> = [
  ["securite", ["sécurité", "securite", "gilet", "survie", "naufrage", "radio"]],
  ["hygiene", ["hygiène", "hygiene", "qualité", "qualite", "export"]],
  ["transformation", ["fumage", "séchage", "sechage", "transformation"]],
  ["gestion", ["gestion", "comptes", "comptabilité", "financement", "gie"]],
  ["numerique", ["numérique", "numerique", "téléphone", "telephone", "application"]]
];

// Formations existantes, par thème : seuls des dispositifs réels et sourcés.
const OFFERS_BY_THEME: Partial<Record<TrainingTheme, string[]>> = {
  securite: ["formation-marins", "gilets"],
  hygiene: ["formation-marins"],
  gestion: ["der"],
  transformation: ["transformation", "formation-marins"]
};

function themeOf(text: string): TrainingTheme {
  const lower = text.toLowerCase();
  return THEME_WORDS.find(([, words]) => words.some((w) => lower.includes(w)))?.[0] ?? "autre";
}

export interface TrainingNeed {
  id: string;
  territoryId: string;
  territoryName: string;
  theme: TrainingTheme;
  title: string;
  at?: string;
  source: "signal" | "message";
}

export function trainingNeeds(state: ProductState): TrainingNeed[] {
  const name = (id?: string) => state.territories.find((t) => t.id === id)?.name ?? "Quai non précisé";
  const fromSignals: TrainingNeed[] = state.signals
    .filter((s) => s.category === "formation")
    .map((s) => ({ id: s.id, territoryId: s.territoryId ?? "", territoryName: name(s.territoryId), theme: themeOf(`${s.title} ${s.description}`), title: s.title, at: s.createdAt, source: "signal" as const }));
  const promoted = new Set(state.signals.map((s) => (s.sourceRef?.objectType === "terrain_interaction" ? s.sourceRef.objectId : "")));
  const fromMessages: TrainingNeed[] = state.terrainInteractions
    .filter((i) => i.interpretation?.subject === "formation" && !promoted.has(i.id))
    .map((i) => {
      const territoryId = i.territoryId ?? i.interpretation?.territoryId ?? "";
      return { id: i.id, territoryId, territoryName: name(territoryId), theme: themeOf(i.rawContent), title: i.interpretation?.summary ?? i.rawContent, at: i.receivedAt, source: "message" as const };
    });
  return [...fromSignals, ...fromMessages].sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
}

export interface TrainingThemeView {
  theme: TrainingTheme;
  label: string;
  needs: number;
  quais: string[];
  offers: Array<{ id: string; title: string; porteur: string; source: { label: string; url: string } }>;
}

// Capacités à renforcer : par thème, combien de besoins, sur quels quais,
// et quelles formations existent déjà. Un thème sans offre existante est
// un manque à combler : c'est là qu'un projet de formation est finançable.
export function trainingThemes(state: ProductState): TrainingThemeView[] {
  const needs = trainingNeeds(state);
  const themes = [...new Set(needs.map((n) => n.theme))];
  return themes
    .map((theme) => {
      const list = needs.filter((n) => n.theme === theme);
      return {
        theme,
        label: trainingThemeLabels[theme],
        needs: list.length,
        quais: [...new Set(list.map((n) => n.territoryName))],
        offers: (OFFERS_BY_THEME[theme] ?? [])
          .map((id) => DISPOSITIFS.find((d) => d.id === id))
          .filter((d): d is (typeof DISPOSITIFS)[number] => Boolean(d))
          .map((d) => ({ id: d.id, title: d.title, porteur: d.porteur, source: d.source }))
      };
    })
    .sort((a, b) => b.needs - a.needs);
}
