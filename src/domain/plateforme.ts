// Modèles de vue de la plateforme Mbàmbulaan (Terrain · Coordination · État).
//
// Fonctions PURES : ProductState -> données prêtes à afficher. Aucune
// valeur n'est inventée ici : chaque nombre est un compte, une somme ou un
// ratio calculé sur l'état produit (données de démonstration tant
// qu'aucune source réelle n'est branchée). Quand une donnée manque, la
// fonction renvoie null / « non renseigné » plutôt qu'une estimation.

import { computeSignalCrossingAlerts, deriveDatasetReferenceAt, type SignalCrossingAlert } from "./signal-crossing";
import type {
  Infrastructure,
  Initiative,
  Priority,
  ProductState,
  ServiceRequestIntent,
  Situation,
  SituationStatus,
  Territory
} from "./types";

export type Health = "critique" | "vigilance" | "stable";

export const healthLabels: Record<Health, string> = {
  critique: "Critique",
  vigilance: "Vigilance",
  stable: "Stable"
};

export const priorityLabels: Record<Priority, string> = {
  critique: "Critique",
  haute: "Haute",
  moyenne: "Moyenne",
  faible: "Faible"
};

export const situationStatusLabels: Record<SituationStatus, string> = {
  recue: "Reçue",
  qualification: "En qualification",
  priorisee: "Priorisée",
  coordination: "En coordination",
  intervention: "Intervention",
  attente: "En attente",
  resultat: "Résultat à confirmer",
  reglee: "Réglée"
} as Record<SituationStatus, string>;

export const infrastructureTypeLabels: Record<Infrastructure["type"], string> = {
  fabrique_glace: "Fabrique de glace",
  chambre_froide: "Chambre froide",
  quai: "Quai",
  marche: "Marché",
  balance: "Balance",
  transport: "Transport",
  transformation: "Transformation"
};

export const infrastructureStatusLabels: Record<Infrastructure["status"], string> = {
  operationnelle: "Opérationnelle",
  fragile: "Fragile",
  indisponible: "Indisponible"
};

export const intentLabels: Record<ServiceRequestIntent, string> = {
  achat: "Achat de poisson",
  transformation: "Transformation",
  conservation: "Conservation / froid",
  transport: "Transport",
  equipement: "Équipement",
  maintenance: "Maintenance",
  formation: "Formation",
  financement: "Financement",
  sourcing: "Approvisionnement",
  autre: "Autre"
};

export const signalChannelLabels: Record<string, string> = {
  terrain: "Relais terrain",
  telephone: "Téléphone",
  whatsapp_structure: "WhatsApp",
  whatsapp: "WhatsApp",
  poste_quai: "Poste de quai",
  espace_public: "Espace public",
  sms: "SMS"
};

export const signalCategoryLabels: Record<string, string> = {
  infrastructure: "Infrastructure",
  production: "Production",
  marche: "Marché",
  qualite: "Qualité",
  securite: "Sécurité",
  conformite: "Conformité",
  formation: "Formation",
  autre: "Autre"
};

export const initiativeStatusLabels: Record<Initiative["status"], string> = {
  cadrage: "Cadrage",
  financee: "Financé",
  execution: "En exécution",
  terminee: "Terminé"
};

const CLOSED_STATUSES = new Set<SituationStatus>(["reglee" as SituationStatus]);
const PRIORITY_RANK: Record<Priority, number> = { critique: 0, haute: 1, moyenne: 2, faible: 3 };
const DAY_MS = 86_400_000;

export function isOpenSituation(situation: Situation) {
  return !CLOSED_STATUSES.has(situation.status);
}

export function territoryName(state: ProductState, territoryId?: string) {
  if (!territoryId) return "Territoire non précisé";
  return state.territories.find((t) => t.id === territoryId)?.name ?? territoryId;
}

// Horloge du jeu de données structuré (signaux, équipements, situations).
// Les messages WhatsApp reçus en direct pendant une démonstration ne la
// font pas avancer : sinon toutes les données de démonstration
// paraîtraient vieilles de plusieurs mois dès le premier message.
export function referenceDate(state: ProductState): Date {
  let max = 0;
  const take = (value?: string) => {
    const t = value ? new Date(value).getTime() : NaN;
    if (Number.isFinite(t) && t > max) max = t;
  };
  state.signals.forEach((s) => take(s.createdAt));
  state.infrastructures.forEach((i) => take(i.updatedAt));
  state.situations.forEach((s) => s.history.forEach((h) => take(h.at)));
  if (max > 0) return new Date(max);
  const ref = deriveDatasetReferenceAt(state);
  return ref ? new Date(ref) : new Date();
}

function siteIdsOf(territory: Territory) {
  return new Set(territory.siteIds);
}

// ---------------------------------------------------------------------------
// Chaîne du signal au résultat
// ---------------------------------------------------------------------------

export interface ChainStep {
  key: string;
  label: string;
  value: number;
  detail: string;
}

export function interactionTerritory(interaction: ProductState["terrainInteractions"][number]) {
  return interaction.territoryId ?? interaction.interpretation?.territoryId;
}

// Messages WhatsApp qui portent un contenu métier. Les messages
// d'inscription (« Bonjour » d'un numéro pas encore inscrit) sont exclus.
export function businessInteractions(state: ProductState) {
  return state.terrainInteractions.filter((i) => !(i.intent === "non_classifie" && !i.actorId) && i.interpretation?.subject !== "menu_whatsapp");
}

export function signalChain(state: ProductState): ChainStep[] {
  const messages = businessInteractions(state).filter((i) => i.intent !== "non_classifie").length;
  const fromSignals = state.signals.filter((s) => s.sourceRef?.objectType !== "terrain_interaction").length;
  const decidedSituations = new Set(state.decisions.map((d) => d.situationId).filter(Boolean));
  const settled = state.situations.filter((s) => s.status === ("reglee" as SituationStatus) || s.status === ("resultat" as SituationStatus)).length;
  return [
    {
      key: "signaux",
      label: "Remontées du terrain",
      value: messages + fromSignals,
      detail: `${fromSignals} par appel, relais, poste de quai ou site · ${messages} par message`
    },
    { key: "situations", label: "Situations suivies", value: state.situations.length, detail: `${state.situations.filter(isOpenSituation).length} encore ouvertes` },
    { key: "decisions", label: "Décisions", value: state.decisions.length, detail: `${decidedSituations.size} situations décidées` },
    { key: "resultats", label: "Situations réglées", value: settled, detail: `${state.results.length} résultat${state.results.length > 1 ? "s" : ""} de programme documenté${state.results.length > 1 ? "s" : ""} en plus` }
  ];
}

// ---------------------------------------------------------------------------
// Territoires et quais
// ---------------------------------------------------------------------------

export interface TerritorySummary {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  health: Health;
  quais: number;
  sites: number;
  infrastructures: { total: number; operationnelle: number; fragile: number; indisponible: number };
  openSituations: number;
  criticalSituations: number;
  openRequests: number;
  landingsKg: number;
  landingsCount: number;
  vesselsAtSea: number;
  actors: number;
  alerts: number;
  programmes: number;
  voices: number;
}

export function territorySummaries(state: ProductState, alerts = computeSignalCrossingAlerts(state)): TerritorySummary[] {
  return state.territories
    .map((territory) => {
      const siteIds = siteIdsOf(territory);
      const infra = state.infrastructures.filter((i) => i.territoryId === territory.id);
      const situations = state.situations.filter((s) => s.territoryId === territory.id && isOpenSituation(s));
      const landings = state.landings.filter((l) => siteIds.has(l.siteId) && l.status !== "attendu");
      const vessels = new Set(state.vessels.filter((v) => siteIds.has(v.homeSiteId)).map((v) => v.id));
      return {
        id: territory.id,
        name: territory.name,
        region: territory.region,
        latitude: territory.latitude,
        longitude: territory.longitude,
        health: worst(territory.activity as Health, derivedHealth(situations, infra)),
        quais: state.sites.filter((s) => s.territoryId === territory.id && s.type === "quai").length,
        sites: state.sites.filter((s) => s.territoryId === territory.id).length,
        infrastructures: {
          total: infra.length,
          operationnelle: infra.filter((i) => i.status === "operationnelle").length,
          fragile: infra.filter((i) => i.status === "fragile").length,
          indisponible: infra.filter((i) => i.status === "indisponible").length
        },
        openSituations: situations.length,
        criticalSituations: situations.filter((s) => s.priority === "critique" || s.priority === "haute").length,
        openRequests: state.serviceRequests.filter((r) => r.territoryId === territory.id && r.status === "ouvert").length,
        landingsKg: landings.reduce((sum, l) => sum + (l.totalWeightKg ?? 0), 0),
        landingsCount: landings.length,
        vesselsAtSea: state.trips.filter((t) => vessels.has(t.vesselId) && t.status === "en_mer").length,
        actors: state.actors.filter((a) => a.territoryIds?.includes(territory.id) && a.role !== "administrateur").length,
        alerts: alerts.filter((a) => a.territoryId === territory.id).length,
        programmes: state.initiatives.filter((i) => i.territoryIds.includes(territory.id)).length,
        voices:
          state.signals.filter((sig) => sig.territoryId === territory.id).length +
          businessInteractions(state).filter((i) => interactionTerritory(i) === territory.id).length
      };
    })
    .sort((a, b) => healthRank(a.health) - healthRank(b.health) || b.openSituations - a.openSituations);
}

// État d'un territoire recalculé à partir des données réellement
// enregistrées : une situation critique ou un équipement à l'arrêt le rend
// critique ; une situation haute ou un équipement fragile, en vigilance.
function derivedHealth(openSituations: Situation[], infra: Infrastructure[]): Health {
  if (openSituations.some((s) => s.priority === "critique") || infra.some((i) => i.status === "indisponible")) return "critique";
  if (openSituations.some((s) => s.priority === "haute") || infra.some((i) => i.status === "fragile")) return "vigilance";
  return "stable";
}

function worst(a: Health, b: Health): Health {
  return healthRank(a) <= healthRank(b) ? a : b;
}

function healthRank(health: Health) {
  return health === "critique" ? 0 : health === "vigilance" ? 1 : 2;
}

// ---------------------------------------------------------------------------
// Infrastructures : état, capacité, fraîcheur de l'information
// ---------------------------------------------------------------------------

export interface InfrastructureRow {
  id: string;
  name: string;
  type: string;
  typeKey: Infrastructure["type"];
  territoryId: string;
  territory: string;
  status: Infrastructure["status"];
  capacityLabel: string;
  capacityRatio: number | null;
  ageDays: number;
  stale: boolean;
}

export const STALE_AFTER_DAYS = 14;

export function infrastructureRows(state: ProductState): InfrastructureRow[] {
  const ref = referenceDate(state).getTime();
  const statusRank = { indisponible: 0, fragile: 1, operationnelle: 2 } as const;
  return state.infrastructures
    .map((infra) => {
      const ageDays = Math.max(0, Math.floor((ref - new Date(infra.updatedAt).getTime()) / DAY_MS));
      const ratio = infra.theoreticalCapacity > 0 ? infra.availableCapacity / infra.theoreticalCapacity : null;
      return {
        id: infra.id,
        name: infra.name,
        type: infrastructureTypeLabels[infra.type],
        typeKey: infra.type,
        territoryId: infra.territoryId,
        territory: territoryName(state, infra.territoryId),
        status: infra.status,
        capacityLabel: infra.theoreticalCapacity > 0 ? `${infra.availableCapacity} / ${infra.theoreticalCapacity} ${infra.unit}` : "Non renseignée",
        capacityRatio: ratio,
        ageDays,
        stale: ageDays > STALE_AFTER_DAYS
      };
    })
    .sort((a, b) => statusRank[a.status] - statusRank[b.status] || (a.capacityRatio ?? 1) - (b.capacityRatio ?? 1));
}

export function infrastructureTotals(rows: InfrastructureRow[]) {
  const byType = new Map<string, { type: string; total: number; operationnelle: number; fragile: number; indisponible: number }>();
  for (const row of rows) {
    const entry = byType.get(row.typeKey) ?? { type: row.type, total: 0, operationnelle: 0, fragile: 0, indisponible: 0 };
    entry.total += 1;
    entry[row.status] += 1;
    byType.set(row.typeKey, entry);
  }
  return {
    total: rows.length,
    operationnelle: rows.filter((r) => r.status === "operationnelle").length,
    fragile: rows.filter((r) => r.status === "fragile").length,
    indisponible: rows.filter((r) => r.status === "indisponible").length,
    stale: rows.filter((r) => r.stale).length,
    byType: [...byType.values()].sort((a, b) => b.total - a.total)
  };
}

// ---------------------------------------------------------------------------
// Besoins : ce que le terrain demande, où, et combien de fois
// ---------------------------------------------------------------------------

export interface NeedGroup {
  key: string;
  label: string;
  open: number;
  covered: number;
  territories: Array<{ id: string; name: string; count: number }>;
  fromWhatsapp: number;
}

const TERRAIN_TO_INTENT: Record<string, ServiceRequestIntent> = {
  glace_froid: "conservation",
  transport: "transport",
  acheteur_debouche: "achat"
};

export function needGroups(state: ProductState): NeedGroup[] {
  const groups = new Map<string, NeedGroup & { territoryCounts: Map<string, number> }>();
  const get = (key: ServiceRequestIntent | string) => {
    let group = groups.get(key);
    if (!group) {
      group = { key, label: intentLabels[key as ServiceRequestIntent] ?? key, open: 0, covered: 0, territories: [], fromWhatsapp: 0, territoryCounts: new Map() };
      groups.set(key, group);
    }
    return group;
  };
  for (const request of state.serviceRequests) {
    const group = get(request.intent);
    if (request.status === "ouvert") {
      group.open += 1;
      group.territoryCounts.set(request.territoryId, (group.territoryCounts.get(request.territoryId) ?? 0) + 1);
    } else group.covered += 1;
  }
  for (const need of state.terrainNeeds) {
    const group = get(TERRAIN_TO_INTENT[need.category] ?? "autre");
    group.fromWhatsapp += 1;
    if (need.status === "active" || need.status === "en_coordination") {
      group.open += 1;
      group.territoryCounts.set(need.territoryId, (group.territoryCounts.get(need.territoryId) ?? 0) + 1);
    } else if (need.status === "satisfaite") group.covered += 1;
  }
  // Besoins exprimés sur WhatsApp que le moteur de mise en relation ne
  // couvre pas (carburant, bois de fumage, eau potable…) : ils restent des
  // besoins réels du terrain, regroupés par sujet.
  const promoted = new Set(state.terrainNeeds.map((n) => n.sourceInteractionId));
  for (const interaction of businessInteractions(state)) {
    if (interaction.intent !== "besoin" || promoted.has(interaction.id)) continue;
    const subject = interaction.interpretation?.subject;
    if (!subject) continue;
    const key = `wa:${subject}`;
    let group = groups.get(key);
    if (!group) {
      group = { key, label: subject.charAt(0).toUpperCase() + subject.slice(1), open: 0, covered: 0, territories: [], fromWhatsapp: 0, territoryCounts: new Map() };
      groups.set(key, group);
    }
    group.open += 1;
    group.fromWhatsapp += 1;
    const territoryId = interactionTerritory(interaction);
    if (territoryId) group.territoryCounts.set(territoryId, (group.territoryCounts.get(territoryId) ?? 0) + 1);
  }
  return [...groups.values()]
    .map(({ territoryCounts, ...group }) => ({
      ...group,
      territories: [...territoryCounts.entries()]
        .map(([id, count]) => ({ id, name: territoryName(state, id), count }))
        .sort((a, b) => b.count - a.count)
    }))
    .filter((g) => g.open + g.covered > 0)
    .sort((a, b) => b.open - a.open);
}

// ---------------------------------------------------------------------------
// Pistes économiques (note de présentation, octobre 2026) et leurs
// éléments de preuve dans les données. Statut toujours « à instruire » :
// aucune piste n'est engagée, aucun partenaire n'est revendiqué.
// ---------------------------------------------------------------------------

export interface OpportunityTrack {
  id: string;
  title: string;
  today: string;
  tomorrow: string;
  // structural : élément de contexte (ex. nombre de quais cartographiés),
  // pas une preuve venue du terrain.
  evidence: Array<{ label: string; value: number; structural?: boolean }>;
  territories: string[];
  strength: number;
  examples: string[];
}

export function opportunityTracks(state: ProductState): OpportunityTrack[] {
  const infra = state.infrastructures;
  const coldTypes = new Set(["fabrique_glace", "chambre_froide"]);
  const coldImpaired = infra.filter((i) => coldTypes.has(i.type) && i.status !== "operationnelle");
  const coldRequests = state.serviceRequests.filter((r) => r.intent === "conservation" && r.status === "ouvert");
  const coldWhatsapp = state.terrainNeeds.filter((n) => n.category === "glace_froid");
  const infraSignals = state.signals.filter((s) => s.category === "infrastructure");
  const transformRequests = state.serviceRequests.filter((r) => r.intent === "transformation");
  const transformers = state.actors.filter((a) => a.role === "transformateur");
  const lotsKg = state.lots.reduce((sum, lot) => sum + lot.quantityKg, 0);
  const safetySignals = state.signals.filter((s) => s.category === "securite");
  const atSea = state.trips.filter((t) => t.status === "en_mer" || t.status === "retour_annonce");
  const trainingRequests = state.serviceRequests.filter((r) => r.intent === "formation" || r.intent === "maintenance" || r.intent === "equipement");
  const complianceSignals = state.signals.filter((s) => s.category === "conformite" || s.category === "qualite");
  const quaisImpaired = infra.filter((i) => !coldTypes.has(i.type) && i.status !== "operationnelle");

  const terr = (ids: Array<string | undefined>) => [...new Set(ids.filter(Boolean) as string[])].map((id) => territoryName(state, id));
  const voices = businessInteractions(state);
  const about = (...subjects: string[]) => voices.filter((i) => subjects.includes(i.interpretation?.subject ?? ""));
  const waCold = about("glace", "froid", "équipement (machine à glace)");
  const waSmoke = about("bois de fumage", "transformation (fumage)");
  const waQuai = about("débarquement", "assainissement", "houle et érosion côtière", "pollution");
  const waSea = about("sécurité en mer", "moteur", "carburant");
  const waSkills = about("moteur", "filets");
  const trainingSignals = state.signals.filter((sg) => sg.category === "formation");
  const quote = (list: typeof voices) =>
    [...list].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)).map((i) => `« ${i.rawContent} » — ${territoryName(state, interactionTerritory(i))}`);
  const EXAMPLES_BY_TRACK: Record<string, string[]> = {
    froid: [...quote(waCold), ...infraSignals.map((s) => `${s.title} — ${territoryName(state, s.territoryId)}`)],
    coproduits: quote(waSmoke),
    quais: [...quote(waQuai), ...complianceSignals.map((s) => `${s.title} — ${territoryName(state, s.territoryId)}`)],
    mer: [...quote(waSea), ...safetySignals.map((s) => `${s.title} — ${territoryName(state, s.territoryId)}`)],
    formation: quote(waSkills)
  };

  const tracks: OpportunityTrack[] = [
    {
      id: "froid",
      title: "Chaîne du froid mutualisée",
      today: "Pannes de glace et manque de froid : du poisson perdu ou vendu moins cher.",
      tomorrow: "Fabriques de glace et chambres froides mutualisées, gérées localement.",
      evidence: [
        { label: "Équipements de froid fragiles ou à l'arrêt", value: coldImpaired.length },
        { label: "Demandes de conservation ouvertes", value: coldRequests.length },
        { label: "Messages sur la glace et le froid", value: waCold.length },
        { label: "Signaux d'infrastructure", value: infraSignals.length }
      ],
      examples: [],
      territories: terr([...coldImpaired.map((i) => i.territoryId), ...coldRequests.map((r) => r.territoryId), ...coldWhatsapp.map((n) => n.territoryId), ...waCold.map(interactionTerritory), ...infraSignals.map((s) => s.territoryId)]),
      strength: 0
    },
    {
      id: "coproduits",
      title: "Écailles et coproduits",
      today: "Écailles, peaux et arêtes souvent jetées ou peu valorisées.",
      tomorrow: "Des matières premières : collagène, matériaux, produits transformés. Une économie circulaire locale.",
      evidence: [
        { label: "Demandes de transformation", value: transformRequests.length },
        { label: "Messages sur le bois de fumage et les fumoirs", value: waSmoke.length },
        { label: "Transformatrices et transformateurs dans le réseau", value: transformers.length, structural: true },
        { label: "Tonnes de poisson en lots tracés", value: Math.round(lotsKg / 1000), structural: true }
      ],
      examples: [],
      territories: terr([...waSmoke.map(interactionTerritory), ...transformRequests.map((r) => r.territoryId)]),
      strength: 0
    },
    {
      id: "quais",
      title: "Quais modernes et équipés",
      today: "Des quais peu équipés : pesée, transport et accueil fragiles.",
      tomorrow: "Des quais organisés, équipés et suivis, avec des services partagés.",
      evidence: [
        { label: "Quais cartographiés", value: state.sites.filter((s) => s.type === "quai").length, structural: true },
        { label: "Équipements de quai fragiles ou à l'arrêt", value: quaisImpaired.length },
        { label: "Signaux de conformité ou de qualité", value: complianceSignals.length },
        { label: "Messages sur le débarquement, l'érosion et l'assainissement", value: waQuai.length }
      ],
      examples: [],
      territories: terr([...waQuai.map(interactionTerritory), ...quaisImpaired.map((i) => i.territoryId)]),
      strength: 0
    },
    {
      id: "mer",
      title: "Sécurité et information en mer",
      today: "Une communication difficile en mer, des retours non suivis.",
      tomorrow: "Des services de sécurité et d'information en mer, reliés aux quais.",
      evidence: [
        { label: "Signaux de sécurité", value: safetySignals.length },
        { label: "Messages sur la sécurité, les moteurs et le carburant", value: waSea.length },
        { label: "Sorties en mer ou retours annoncés", value: atSea.length, structural: true }
      ],
      examples: [],
      territories: terr([...waSea.map(interactionTerritory), ...safetySignals.map((s) => s.territoryId)]),
      strength: 0
    },
    {
      id: "formation",
      title: "Formation et métiers du littoral",
      today: "Des besoins d'entretien, d'équipement et de compétences non couverts.",
      tomorrow: "Des formations ciblées et de nouveaux métiers qui restent sur le littoral.",
      evidence: [
        { label: "Demandes d'équipement, de maintenance ou de formation", value: trainingRequests.length },
        { label: "Messages sur les moteurs et les filets", value: waSkills.length },
        { label: "Besoins de formation remontés des quais", value: trainingSignals.length }
      ],
      examples: [],
      territories: terr([...waSkills.map(interactionTerritory), ...trainingRequests.map((r) => r.territoryId), ...trainingSignals.map((sg) => sg.territoryId)]),
      strength: 0
    }
  ];
  return tracks
    .map((track) => ({
      ...track,
      strength: track.evidence.filter((e) => !e.structural).reduce((sum, e) => sum + e.value, 0),
      examples: (EXAMPLES_BY_TRACK[track.id] ?? []).slice(0, 3)
    }));
}

// ---------------------------------------------------------------------------
// Programmes
// ---------------------------------------------------------------------------

export interface ProgrammeView {
  id: string;
  title: string;
  objective: string;
  status: Initiative["status"];
  territories: string[];
  budgetFcfa: number | null;
  budgetStatus: Initiative["budgetStatus"];
  funding: { confirmed: number; instruction: number; toMobilize: number };
  indicators: Array<{ label: string; baseline: number; target: number; current: number; unit: string; progress: number | null }>;
  situations: number;
  results: number;
}

export function programmeViews(state: ProductState): ProgrammeView[] {
  return state.initiatives.map((initiative) => {
    const sum = (status: string) => initiative.funding.filter((f) => f.status === status).reduce((acc, f) => acc + f.amountFcfa, 0);
    return {
      id: initiative.id,
      title: initiative.title,
      objective: initiative.objective,
      status: initiative.status,
      territories: initiative.territoryIds.map((id) => territoryName(state, id)),
      budgetFcfa: initiative.budgetFcfa ?? null,
      budgetStatus: initiative.budgetStatus,
      funding: { confirmed: sum("confirme"), instruction: sum("en_instruction"), toMobilize: sum("a_mobiliser") },
      indicators: initiative.indicators.map((ind) => {
        const span = ind.target - ind.baseline;
        const progress = span !== 0 ? Math.max(0, Math.min(1, (ind.current - ind.baseline) / span)) : null;
        return { ...ind, progress };
      }),
      situations: initiative.situationIds.length,
      results: state.results.filter((r) => r.sourceRef?.objectType === "initiative" && r.sourceRef.objectId === initiative.id).length
    };
  });
}

// ---------------------------------------------------------------------------
// Décisions attendues et alertes
// ---------------------------------------------------------------------------

export interface DecisionItem {
  id: string;
  reference: string;
  title: string;
  territory: string;
  territoryId: string;
  priority: Priority;
  status: SituationStatus;
  nextStep: string;
  ageDays: number;
  hasDecision: boolean;
  // Transmise par la Coordination et en attente d'une décision de l'État.
  escalated: boolean;
}

export function decisionQueue(state: ProductState): DecisionItem[] {
  const ref = referenceDate(state).getTime();
  const decided = new Set(state.decisions.map((d) => d.situationId).filter(Boolean));
  const awaiting = new Set<SituationStatus>(["recue", "qualification", "priorisee", "attente"] as SituationStatus[]);
  const closed = new Set<SituationStatus>(["resultat", "reglee"] as SituationStatus[]);
  const escalatedIds = new Set(
    state.situations
      .filter((s) => !closed.has(s.status))
      .filter((s) => {
        const ds = state.decisions.filter((d) => d.situationId === s.id);
        return ds.some((d) => d.type === "escalader") && !ds.some((d) => d.rationale.startsWith("Décision de l'État : "));
      })
      .map((s) => s.id)
  );
  return state.situations
    .filter((s) => awaiting.has(s.status) || escalatedIds.has(s.id))
    .map((s) => {
      const created = s.history[0]?.at;
      return {
        id: s.id,
        reference: s.reference,
        title: s.title,
        territory: territoryName(state, s.territoryId),
        territoryId: s.territoryId,
        priority: s.priority,
        status: s.status,
        nextStep: s.nextStep,
        ageDays: created ? Math.max(0, Math.floor((ref - new Date(created).getTime()) / DAY_MS)) : 0,
        hasDecision: decided.has(s.id),
        escalated: escalatedIds.has(s.id)
      };
    })
    .sort((a, b) => Number(b.escalated) - Number(a.escalated) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.ageDays - a.ageDays);
}

// Un fait d'alerte en mots lisibles : dates en clair, durées en jours et
// heures, codes internes traduits.
// Libellés lisibles des étapes de l'historique d'une situation (certaines
// étapes sont enregistrées sous le nom technique de la commande).
const HISTORY_LABELS: Record<string, string> = {
  promote_signal_to_situation: "Situation ouverte",
  qualify: "Qualifiée",
  prioritize: "Priorité confirmée",
  coordinate: "Coordination engagée",
  start_intervention: "Intervention démarrée",
  record_result: "Résultat enregistré",
  close: "Situation clôturée",
  wait: "Mise en attente",
  resume: "Reprise",
  inform_actor: "Acteur prévenu de l'issue",
  create_decision: "Décision enregistrée"
};

export function historyLabel(label: string): string {
  return HISTORY_LABELS[label] ?? label;
}

export function formatAlertFact(fact: { label: string; value: string | number; unit?: string }): string {
  let value = String(fact.value);
  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    value = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(value));
  } else if (fact.unit === "min" && typeof fact.value === "number") {
    const days = Math.floor(fact.value / 1440);
    const hours = Math.round((fact.value % 1440) / 60);
    value = days ? `${days} j${hours ? ` ${hours} h` : ""}` : `${hours} h`;
    return `${fact.label} : ${value}`;
  } else if (situationStatusLabels[value as SituationStatus]) {
    value = situationStatusLabels[value as SituationStatus];
  } else if (["critique", "haute", "moyenne", "faible"].includes(value)) {
    value = value.charAt(0).toUpperCase() + value.slice(1);
  }
  return `${fact.label} : ${value}${fact.unit && fact.unit !== "min" ? ` ${fact.unit}` : ""}`;
}

export function alertsWithNames(state: ProductState): Array<SignalCrossingAlert & { territory: string }> {
  return computeSignalCrossingAlerts(state)
    .map((alert) => ({ ...alert, territory: territoryName(state, alert.territoryId) }))
    .sort((a, b) => (a.attentionLevel === b.attentionLevel ? 0 : a.attentionLevel === "critique" ? -1 : 1));
}

// ---------------------------------------------------------------------------
// Chaîne complète d'une situation : du signal au résultat
// ---------------------------------------------------------------------------

export interface TraceStep {
  kind: "signal" | "constat" | "situation" | "decision" | "coordination" | "programme" | "resultat" | "retour";
  label: string;
  title: string;
  detail: string;
  at?: string;
  trust?: string;
}

export function situationTrace(state: ProductState, situationId: string): { situation: Situation; steps: TraceStep[] } | null {
  const situation = state.situations.find((s) => s.id === situationId);
  if (!situation) return null;
  const steps: TraceStep[] = [];
  const finding = situation.findingId ? state.findings.find((f) => f.id === situation.findingId) : undefined;
  const signalIds = new Set<string>(situation.signalIds);
  finding?.sourceRefs?.forEach((ref) => ref.objectType === "signal" && signalIds.add(ref.objectId));
  for (const id of signalIds) {
    const signal = state.signals.find((s) => s.id === id);
    if (signal)
      steps.push({
        kind: "signal",
        label: `Signal · ${signalChannelLabels[signal.channel] ?? signal.channel}`,
        title: signal.title,
        detail: signal.source,
        at: signal.createdAt,
        trust: signal.trust
      });
  }
  if (finding) steps.push({ kind: "constat", label: "Constat", title: finding.title, detail: finding.statement, trust: undefined });
  steps.push({
    kind: "situation",
    label: `Situation · ${situationStatusLabels[situation.status] ?? situation.status}`,
    title: situation.title,
    detail: situation.description,
    at: situation.history.map((h) => h.at).filter(Boolean).sort()[0],
    trust: situation.trust
  });
  for (const decision of state.decisions.filter((d) => d.situationId === situation.id)) {
    steps.push({ kind: "decision", label: "Décision", title: decisionLabel(decision.type), detail: decision.rationale, at: decision.decidedAt });
  }
  const coordination = situation.coordinationId ? state.coordinationSpaces.find((c) => c.id === situation.coordinationId) : undefined;
  if (coordination) steps.push({ kind: "coordination", label: "Coordination", title: (coordination as { title?: string }).title ?? "Espace de coordination ouvert", detail: "Acteurs mobilisés autour de la situation." });
  const initiative = situation.initiativeId ? state.initiatives.find((i) => i.id === situation.initiativeId) : state.initiatives.find((i) => i.situationIds.includes(situation.id));
  if (initiative) steps.push({ kind: "programme", label: "Programme", title: initiative.title, detail: initiative.objective });
  if (situation.result) steps.push({ kind: "resultat", label: "Résultat", title: situation.result, detail: situation.confirmation ?? "Résultat à confirmer.", at: situation.history.find((h) => h.label === "record_result")?.at });
  const informed = situation.history.find((h) => h.label === "inform_actor");
  if (informed || situation.result) {
    steps.push({
      kind: "retour",
      label: "Retour au quai",
      title: informed ? "Celui qui a signalé est prévenu de l'issue" : "À faire : prévenir celui qui a signalé",
      detail: informed ? "Le relais revient vers l'acteur : la confiance se crée, et il signalera à nouveau." : "Le relais du quai revient vers l'acteur qui a donné l'alerte.",
      at: informed?.at
    });
  }
  return { situation, steps };
}

const DECISION_LABELS: Record<string, string> = {
  mobiliser_capacite: "Mobiliser une capacité",
  ouvrir_coordination: "Ouvrir une coordination",
  demander_verification: "Demander une vérification",
  informer: "Informer",
  escalader: "Escalader",
  lancer_intervention: "Lancer une intervention",
  constituer_programme: "Constituer un programme",
  cloturer_sans_action: "Clôturer sans action"
};

export function decisionLabel(type: string) {
  return DECISION_LABELS[type] ?? type;
}

// ---------------------------------------------------------------------------
// Économie et écosystème
// ---------------------------------------------------------------------------

export function economyOverview(state: ProductState) {
  const landed = state.landings.filter((l) => l.status !== "attendu");
  return {
    landedKg: landed.reduce((sum, l) => sum + (l.totalWeightKg ?? 0), 0),
    landings: landed.length,
    lotsAvailableKg: state.lots.reduce((sum, l) => sum + (l.availableKg ?? 0), 0),
    tracedLots: state.lots.filter((l) => (l.traceabilityCompleteness ?? 0) >= 80).length,
    lots: state.lots.length,
    tensions: state.scarcity.filter((s) => s.status === "sous_tension").length,
    flaggedPrices: state.priceObservations.filter((p) => p.flagged).length
  };
}

export function ecosystemOverview(state: ProductState) {
  const byRole = new Map<string, number>();
  for (const actor of state.actors) {
    if (actor.role === "administrateur") continue;
    byRole.set(actor.role, (byRole.get(actor.role) ?? 0) + 1);
  }
  return {
    actors: state.actors.filter((a) => a.role !== "administrateur").length,
    organizations: state.organizations.length,
    partnerServices: state.partnerServices.length,
    relays: byRole.get("operateur") ?? 0,
    byRole: [...byRole.entries()].map(([role, count]) => ({ role, count })).sort((a, b) => b.count - a.count),
    whatsappContacts: state.conversations.filter((c) => c.onboardingStage === "complet").length
  };
}

export const roleLabels: Record<string, string> = {
  administrateur: "Administration",
  operateur: "Relais terrain et postes de quai",
  capitaine: "Capitaines",
  mareyeur: "Mareyeurs et mareyeuses",
  transformateur: "Transformatrices et transformateurs",
  prestataire: "Prestataires de services",
  gestionnaire_organisation: "Responsables d'organisation",
  coordinateur: "Coordination",
  institution: "Institutions",
  partenaire: "Partenaires"
};

export function formatKg(kg: number) {
  if (kg >= 1000) return `${(kg / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} t`;
  return `${kg.toLocaleString("fr-FR")} kg`;
}

export function formatFcfa(amount: number) {
  if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} Md FCFA`;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} M FCFA`;
  return `${amount.toLocaleString("fr-FR")} FCFA`;
}

export function formatDate(value?: string) {
  if (!value) return "Date non renseignée";
  return new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

// ---------------------------------------------------------------------------
// Notre promesse à l'État (note de présentation, octobre 2026) : mieux voir,
// mieux agir, mieux développer. Chaque preuve est un compte réel.
// ---------------------------------------------------------------------------

export function promiseProof(state: ProductState) {
  const voices = businessInteractions(state);
  const covered = new Set<string>([
    ...state.signals.map((s) => s.territoryId).filter(Boolean) as string[],
    ...(voices.map(interactionTerritory).filter(Boolean) as string[])
  ]);
  const channels = new Set<string>([...state.signals.map((s) => s.channel), ...(voices.length ? ["whatsapp"] : [])]);
  const done = state.terrainCoordinations.filter((c) => c.status === "terminee" || c.status === "connectee").length;
  const satisfied = state.terrainNeeds.filter((n) => n.status === "satisfaite").length;
  const tracks = opportunityTracks(state).filter((t) => t.evidence.some((e) => !e.structural && e.value > 0)).length;
  return {
    voir: [
      { label: "Territoires où le terrain s'exprime", value: `${covered.size} / ${state.territories.length}` },
      { label: "Canaux de remontée actifs", value: `${channels.size}` },
      { label: "Messages qualifiés", value: `${voices.length}` }
    ],
    agir: [
      { label: "Besoins réglés par le réseau", value: `${done}` },
      { label: "Besoins satisfaits", value: `${satisfied}` },
      { label: "Alertes critiques à anticiper", value: `${computeSignalCrossingAlerts(state).filter((a) => a.attentionLevel === "critique").length}` }
    ],
    developper: [
      { label: "Pistes économiques étayées", value: `${tracks} / 5` },
      { label: "Programmes suivis", value: `${state.initiatives.length}` },
      { label: "Lots de poisson tracés", value: `${state.lots.filter((l) => (l.traceabilityCompleteness ?? 0) >= 80).length}` }
    ]
  };
}

// ---------------------------------------------------------------------------
// Portefeuille de projets finançables : chaque piste, avec son niveau de
// maturité et les partenaires qu'il serait pertinent d'approcher. Aucun
// contact ni engagement n'est revendiqué : ce sont des cibles.
// ---------------------------------------------------------------------------

export const PARTNERS_TO_APPROACH: Record<string, string[]> = {
  froid: ["JICA", "Union européenne", "AFD"],
  coproduits: ["GIZ", "ONUDI", "BAD"],
  quais: ["JICA", "Banque mondiale", "BAD"],
  mer: ["Union européenne", "FAO", "Banque mondiale"],
  formation: ["GIZ", "Enabel", "AFD"]
};

// Entreprises qu'il serait pertinent d'associer (RSE, sponsoring, marchés),
// décrites par type : aucune entreprise n'est nommée ni engagée.
export const COMPANIES_TO_ASSOCIATE: Record<string, string[]> = {
  froid: ["Équipementiers du froid", "Énergéticiens solaires"],
  coproduits: ["Industriels de la transformation", "Cosmétique et nutrition"],
  quais: ["Opérateurs portuaires et logistiques", "Constructeurs de pirogues"],
  mer: ["Opérateurs télécoms", "Assureurs"],
  formation: ["Entreprises labellisées RSE", "Centres de formation"]
};

export type Maturity = "a_documenter" | "etaye" | "pret";

export const maturityLabels: Record<Maturity, string> = {
  a_documenter: "À documenter",
  etaye: "Étayé par le terrain",
  pret: "Prêt à instruire avec l'État"
};

export function projectPortfolio(state: ProductState) {
  return opportunityTracks(state).map((track) => {
    const field = track.evidence.filter((e) => !e.structural).reduce((sum, e) => sum + e.value, 0);
    const maturity: Maturity = field >= 6 && track.territories.length >= 3 ? "pret" : field >= 2 ? "etaye" : "a_documenter";
    return { ...track, field, maturity, partners: PARTNERS_TO_APPROACH[track.id] ?? [], companies: COMPANIES_TO_ASSOCIATE[track.id] ?? [] };
  });
}
