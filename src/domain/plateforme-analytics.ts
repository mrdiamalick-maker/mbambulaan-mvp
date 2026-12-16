// Séries temporelles et indicateurs de l'espace État (tableaux de bord,
// Atlas). Tout est CALCULÉ à partir de l'état du produit : interactions
// WhatsApp, signaux, situations (leur historique daté), mises en relation.
// Aucune valeur saisie à la main, aucune extrapolation.

import type { ProductState, Signal, Situation, TerrainInteraction } from "@/domain/types";
import { terrainMatchCategoryLabels } from "@/domain/types";
import { isOpenSituation } from "@/domain/plateforme";

const DAY = 86_400_000;
const WEEK = 7 * DAY;

export interface WeekPoint {
  week: string; // libellé court "12 oct."
  start: number;
}

const fmtWeek = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

function weekStarts(weeks: number, now: number): number[] {
  // Semaines glissantes : la dernière couvre les 7 derniers jours.
  return Array.from({ length: weeks }, (_, i) => now - (weeks - i) * WEEK);
}

function bucket(starts: number[], at: string | undefined): number {
  if (!at) return -1;
  const t = new Date(at).getTime();
  if (!Number.isFinite(t) || t < starts[0] || t > starts[starts.length - 1] + WEEK) return -1;
  return Math.min(starts.length - 1, Math.floor((t - starts[0]) / WEEK));
}

export function situationOpenedAt(s: Situation): string | undefined {
  return s.history[s.history.length - 1]?.at;
}

export function situationResolvedAt(s: Situation): string | undefined {
  if (s.status !== "resultat" && s.status !== "reglee") return undefined;
  return s.history.find((h) => h.label === "record_result")?.at ?? s.history[0]?.at;
}

const isVoice = (i: TerrainInteraction) => i.intent !== "non_classifie";

// Une remontée du terrain, quel que soit son canal : un message compris
// (WhatsApp), ou un signal saisi depuis un appel, un relais, un poste de
// quai ou l'espace public. Un signal tiré d'un message n'est pas compté deux
// fois.
export interface Voice {
  at: string;
  territoryId?: string;
  actorId?: string;
  channel: string;
  text: string;
}

export function voices(state: ProductState): Voice[] {
  const fromMessages: Voice[] = state.terrainInteractions.filter(isVoice).map((i) => ({ at: i.receivedAt, territoryId: i.territoryId, actorId: i.actorId, channel: "whatsapp", text: i.rawContent }));
  const fromSignals: Voice[] = state.signals
    .filter((sg) => sg.sourceRef?.objectType !== "terrain_interaction")
    .map((sg) => ({ at: sg.createdAt, territoryId: sg.territoryId, actorId: sg.reportedByActorId, channel: sg.channel === "whatsapp_structure" ? "whatsapp" : sg.channel, text: `${sg.title} ${sg.description}` }));
  return [...fromMessages, ...fromSignals];
}

export const CHANNELS: Array<{ key: string; label: string }> = [
  { key: "telephone", label: "Appel à la Coordination" },
  { key: "terrain", label: "Relais terrain" },
  { key: "poste_quai", label: "Poste de quai" },
  { key: "whatsapp", label: "Message (WhatsApp)" },
  { key: "espace_public", label: "Site public" }
];

export function channelBreakdown(state: ProductState, territoryId?: string) {
  const all = voices(state).filter((v) => !territoryId || v.territoryId === territoryId);
  return CHANNELS.map((c) => ({ key: c.key, label: c.label, value: all.filter((v) => v.channel === c.key).length })).filter((c) => c.value > 0 || c.key !== "espace_public");
}

export interface WeeklyRow extends WeekPoint {
  remontees: number;
  besoins: number;
  signaux: number;
  ouvertes: number;
  reglees: number;
  relations: number;
  acteurs: number; // acteurs distincts qui ont écrit dans la semaine
}

export function weeklySeries(state: ProductState, weeks = 12, now = Date.now(), territoryId?: string): WeeklyRow[] {
  const starts = weekStarts(weeks, now);
  const rows: WeeklyRow[] = starts.map((start) => ({ week: fmtWeek.format(new Date(start)), start, remontees: 0, besoins: 0, signaux: 0, ouvertes: 0, reglees: 0, relations: 0, acteurs: 0 }));
  const actorsPerWeek = starts.map(() => new Set<string>());
  const inScope = (t?: string) => !territoryId || t === territoryId;

  for (const v of voices(state)) {
    if (!inScope(v.territoryId)) continue;
    const b = bucket(starts, v.at);
    if (b < 0) continue;
    rows[b].remontees += 1;
    if (v.actorId) actorsPerWeek[b].add(v.actorId);
  }
  for (const i of state.terrainInteractions) {
    if (!isVoice(i) || !inScope(i.territoryId)) continue;
    const b = bucket(starts, i.receivedAt);
    if (b < 0) continue;
    if (i.intent === "besoin") rows[b].besoins += 1;
    if (i.intent === "signal") rows[b].signaux += 1;
  }
  for (const s of state.situations) {
    if (!inScope(s.territoryId)) continue;
    const o = bucket(starts, situationOpenedAt(s));
    if (o >= 0) rows[o].ouvertes += 1;
    const r = bucket(starts, situationResolvedAt(s));
    if (r >= 0) rows[r].reglees += 1;
  }
  for (const c of state.terrainCoordinations) {
    if (!inScope(c.territoryId)) continue;
    const b = bucket(starts, c.createdAt);
    if (b >= 0) rows[b].relations += 1;
  }
  actorsPerWeek.forEach((set, i) => (rows[i].acteurs = set.size));
  return rows;
}

export interface Kpi {
  key: string;
  label: string;
  value: number;
  unit?: string;
  detail: string;
  trend: number[]; // 12 semaines
  delta?: number; // variation en % des 4 dernières semaines vs les 4 précédentes
}

function delta(series: number[]): number | undefined {
  const last = series.slice(-4).reduce((a, b) => a + b, 0);
  const prev = series.slice(-8, -4).reduce((a, b) => a + b, 0);
  if (!prev) return undefined;
  return Math.round(((last - prev) / prev) * 100);
}

export function resolutionDelays(state: ProductState) {
  const days = state.situations
    .map((s) => {
      const o = situationOpenedAt(s);
      const r = situationResolvedAt(s);
      if (!o || !r) return undefined;
      return (new Date(r).getTime() - new Date(o).getTime()) / DAY;
    })
    .filter((d): d is number => d !== undefined && d >= 0);
  days.sort((a, b) => a - b);
  const median = days.length ? days[Math.floor(days.length / 2)] : undefined;
  const bins = [
    { label: "< 2 j", max: 2 },
    { label: "2–7 j", max: 7 },
    { label: "1–2 sem.", max: 14 },
    { label: "2–3 sem.", max: 21 },
    { label: "> 3 sem.", max: Infinity }
  ].map((bin, i, all) => ({ label: bin.label, value: days.filter((d) => d >= (i ? all[i - 1].max : 0) && d < bin.max).length }));
  return { count: days.length, median, bins };
}

export function kpis(state: ProductState, now = Date.now()): Kpi[] {
  const weekly = weeklySeries(state, 12, now);
  const voiceTrend = weekly.map((w) => w.remontees);
  const actors = weekly.map((w) => w.acteurs);
  const solved = weekly.map((w) => w.reglees);
  const relations = weekly.map((w) => w.relations);
  const delays = resolutionDelays(state);
  const settledAll = state.situations.filter((sit) => sit.status === "resultat" || sit.status === "reglee");
  const informedShare = settledAll.length ? Math.round((settledAll.filter((sit) => sit.history.some((h) => h.label === "inform_actor")).length / settledAll.length) * 100) : undefined;
  const talking = new Set(state.terrainInteractions.filter(isVoice).map((i) => i.actorId).filter(Boolean)).size;
  return [
    { key: "remontees", label: "Remontées du terrain", value: voiceTrend.reduce((a, b) => a + b, 0), detail: "Tous canaux, 12 dernières semaines", trend: voiceTrend, delta: delta(voiceTrend) },
    { key: "acteurs", label: "Acteurs identifiés", value: talking, detail: `${actors[actors.length - 1] ?? 0} actifs cette semaine`, trend: actors, delta: delta(actors) },
    { key: "reglees", label: "Situations réglées", value: solved.reduce((a, b) => a + b, 0), detail: `${delays.median !== undefined ? `Délai médian ${delays.median.toFixed(1).replace(".", ",")} j` : "Délai non mesuré"}${informedShare !== undefined ? ` · ${informedShare} % des acteurs prévenus` : ""}`, trend: solved, delta: delta(solved) },
    { key: "relations", label: "Besoins pris en charge", value: relations.reduce((a, b) => a + b, 0), detail: `${state.terrainCoordinations.filter((c) => c.status === "terminee").length} échanges aboutis`, trend: relations, delta: delta(relations) }
  ];
}

export const situationStatusOrder: Array<{ key: Situation["status"][]; label: string }> = [
  { key: ["recue", "qualification"], label: "À qualifier" },
  { key: ["priorisee"], label: "Priorisées" },
  { key: ["coordination", "attente"], label: "En coordination" },
  { key: ["intervention"], label: "En intervention" },
  { key: ["resultat"], label: "Résultat à valider" },
  { key: ["reglee"], label: "Réglées" }
];

export function situationFunnel(state: ProductState) {
  return situationStatusOrder.map((step) => ({ label: step.label, value: state.situations.filter((s) => step.key.includes(s.status)).length }));
}

export function priorityMix(state: ProductState) {
  const open = state.situations.filter(isOpenSituation);
  return (["critique", "haute", "moyenne", "faible"] as const).map((p) => ({ key: p, label: p[0].toUpperCase() + p.slice(1), value: open.filter((s) => s.priority === p).length }));
}

const THEME_RULES: Array<{ label: string; test: RegExp }> = [
  { label: "Glace et froid", test: /glace|froid|frigo/i },
  { label: "Débouchés et acheteurs", test: /acheteur|client|vend|debouch|débouch/i },
  { label: "Transport", test: /camion|transport/i },
  { label: "Sécurité en mer", test: /pirogue.*(chavir|nouvelles)|chavir|disparu|sécurité|securite/i },
  { label: "Moteurs et matériel", test: /moteur|filet|mécanicien|mecanicien/i },
  { label: "Carburant", test: /carburant|essence|gasoil/i },
  { label: "Transformation et fumage", test: /fum|bois|transform/i },
  { label: "Érosion et houle", test: /érosion|erosion|houle|mer avance/i },
  { label: "Hygiène et assainissement", test: /eaux usées|eaux usees|assainissement|pollution|déborde|deborde/i },
  { label: "Prix et marché", test: /prix|marché|marche/i },
  { label: "Débarquements", test: /rentré|rentre|débarqu|debarqu/i }
];

export function themeOf(text: string): string {
  return THEME_RULES.find((r) => r.test.test(text))?.label ?? "Autres sujets";
}

export function themeBreakdown(state: ProductState, territoryId?: string) {
  const counts = new Map<string, number>();
  for (const v of voices(state)) {
    if (territoryId && v.territoryId !== territoryId) continue;
    const label = themeOf(v.text);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

export function matchingFunnel(state: ProductState) {
  const coords = state.terrainCoordinations;
  return [
    { label: "Besoins exprimés", value: state.terrainNeeds.length },
    { label: "Correspondances trouvées", value: new Set(state.terrainMatches.map((m) => m.needId)).size },
    { label: "Capacités proposées", value: coords.length },
    { label: "Acceptées des deux côtés", value: coords.filter((c) => c.requesterResponse === "acceptee" && c.providerResponse === "acceptee").length },
    { label: "Échanges aboutis", value: coords.filter((c) => c.status === "terminee").length }
  ];
}

export function needsByCategory(state: ProductState) {
  return (Object.keys(terrainMatchCategoryLabels) as Array<keyof typeof terrainMatchCategoryLabels>).map((key) => ({
    label: terrainMatchCategoryLabels[key],
    value: state.terrainNeeds.filter((n) => n.category === key).length,
    open: state.terrainNeeds.filter((n) => n.category === key && n.status === "active").length
  }));
}

export interface TerritoryActivity {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  voices: number;
  openSituations: number;
  critical: number;
  settled: number;
  needsOpen: number;
  relations: number;
  infraTotal: number;
  infraDown: number;
  infraFragile: number;
  trend: number[]; // remontées par semaine, 12 semaines
  topTheme?: string;
  themes: Array<{ label: string; value: number }>;
}

export function territoryActivity(state: ProductState, now = Date.now()): TerritoryActivity[] {
  const allVoices = voices(state);
  return state.territories.map((t) => {
    const situations = state.situations.filter((s) => s.territoryId === t.id);
    const open = situations.filter(isOpenSituation);
    const infra = state.infrastructures.filter((i) => i.territoryId === t.id);
    const themes = themeBreakdown(state, t.id);
    return {
      id: t.id,
      name: t.name,
      region: t.region,
      latitude: t.latitude,
      longitude: t.longitude,
      voices: allVoices.filter((v) => v.territoryId === t.id).length,
      openSituations: open.length,
      critical: open.filter((s) => s.priority === "critique" || s.priority === "haute").length,
      settled: situations.length - open.length,
      needsOpen: state.terrainNeeds.filter((n) => n.territoryId === t.id && n.status === "active").length,
      relations: state.terrainCoordinations.filter((c) => c.territoryId === t.id).length,
      infraTotal: infra.length,
      infraDown: infra.filter((i) => i.status === "indisponible").length,
      infraFragile: infra.filter((i) => i.status === "fragile").length,
      trend: weeklySeries(state, 12, now, t.id).map((w) => w.remontees),
      topTheme: themes[0]?.label,
      themes: themes.slice(0, 4)
    };
  });
}

// ---------- Priorités nationales ----------
// Les priorités publiquement affichées par l'État pour la pêche (Conseils
// des ministres de novembre 2025 et janvier 2026, Lettre de politique
// sectorielle 2025-2029, budget 2027 du ministère), et les remontées du
// terrain qui s'y rattachent. Le rattachement se fait par le sujet des
// remontées et la catégorie des situations : il est calculé, jamais saisi.

export interface PriorityView {
  key: string;
  title: string;
  stateAsk: string; // ce que l'État a demandé ou affiché
  answer: string; // ce que Mbàmbulaan apporte
  voices: number;
  trend: number[];
  open: number;
  urgent: number;
  settled: number;
  territories: Array<{ id: string; name: string; value: number }>;
  latest: Array<{ at: string; text: string; territory: string }>;
  extra?: Array<{ label: string; value: string }>;
}

const PRIORITY_DEFS: Array<{ key: string; title: string; stateAsk: string; answer: string; themes: string[]; categories: Signal["category"][] }> = [
  {
    key: "securite",
    title: "Sécurité en mer",
    stateAsk: "Renforcer la prévention des risques en mer, après les naufrages de novembre 2026.",
    answer: "Une alerte qui part du quai — pirogue sans nouvelles, chavirement — ouvre une situation suivie jusqu'au retour.",
    themes: ["Sécurité en mer"],
    categories: ["securite"]
  },
  {
    key: "infrastructures",
    title: "Infrastructures de débarquement, de froid et de transformation",
    stateAsk: "Établir la carte des infrastructures de débarquement, de conservation, de transformation et de commercialisation.",
    answer: "L'état réel de chaque équipement, signalé par ceux qui l'utilisent, et les pannes suivies jusqu'à la réparation.",
    themes: ["Glace et froid", "Érosion et houle"],
    categories: ["infrastructure"]
  },
  {
    key: "transformation",
    title: "Transformatrices et transformation artisanale",
    stateAsk: "Moderniser la pêche artisanale et ses aires de transformation ; centres de fumage prévus à Kafountine, Kayar, Diogué, Niodior.",
    answer: "Les besoins des sites de transformation — bois, fumoirs, poisson — rendus visibles et portés en projets.",
    themes: ["Transformation et fumage"],
    categories: []
  },
  {
    key: "marche",
    title: "Approvisionnement du marché et souveraineté alimentaire",
    stateAsk: "Améliorer l'approvisionnement du marché national en produits accessibles.",
    answer: "Débarquements, prix et débouchés observés quai par quai, pour voir les tensions avant qu'elles ne s'installent.",
    themes: ["Prix et marché", "Débarquements", "Débouchés et acheteurs", "Transport"],
    categories: ["marche"]
  },
  {
    key: "production",
    title: "Moyens de production des pêcheurs",
    stateAsk: "Redynamiser la pêche artisanale : équipement, modernisation des embarcations, carburant.",
    answer: "Moteurs en panne, carburant, filets : les blocages qui empêchent de sortir, et leur règlement.",
    themes: ["Moteurs et matériel", "Carburant"],
    categories: ["production"]
  },
  {
    key: "environnement",
    title: "Climat, littoral et environnement",
    stateAsk: "S'adapter au changement climatique, protéger le littoral et assainir les sites de débarquement ; faire de l'économie bleue un levier durable.",
    answer: "Érosion, houle, eaux usées, déchets : ce que vivent les quais, daté et localisé, pour orienter les investissements d'adaptation.",
    themes: ["Hygiène et assainissement", "Érosion et houle"],
    categories: ["qualite"]
  }
];

export function priorityViews(state: ProductState, now = Date.now()): PriorityView[] {
  const starts = weekStarts(12, now);
  const all = voices(state).map((v) => ({ ...v, theme: themeOf(v.text) }));
  const names = new Map(state.territories.map((t) => [t.id, t.name]));
  const signalCategory = new Map(state.signals.map((sg) => [sg.id, sg.category]));
  const categoryOf = (s: Situation) => signalCategory.get(s.signalIds[0] ?? "");
  return PRIORITY_DEFS.map((def) => {
    const mine = all.filter((v) => def.themes.includes(v.theme));
    const trend = starts.map(() => 0);
    for (const v of mine) {
      const b = bucket(starts, v.at);
      if (b >= 0) trend[b] += 1;
    }
    const situations = state.situations.filter((s) => {
      const theme = themeOf(`${s.title} ${s.description}`);
      if (theme !== "Autres sujets") return def.themes.includes(theme);
      const category = categoryOf(s);
      return category !== undefined && def.categories.includes(category);
    });
    const open = situations.filter(isOpenSituation);
    const byTerritory = new Map<string, number>();
    for (const v of mine) if (v.territoryId) byTerritory.set(v.territoryId, (byTerritory.get(v.territoryId) ?? 0) + 1);
    const view: PriorityView = {
      key: def.key,
      title: def.title,
      stateAsk: def.stateAsk,
      answer: def.answer,
      voices: trend.reduce((a, b) => a + b, 0),
      trend,
      open: open.length,
      urgent: open.filter((s) => s.priority === "critique" || s.priority === "haute").length,
      settled: situations.filter((s) => s.status === "reglee" || s.status === "resultat").length,
      territories: [...byTerritory.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, value]) => ({ id, name: names.get(id) ?? id, value })),
      latest: [...mine].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 2).map((v) => ({ at: v.at, text: v.text.replace(/^.*?« (.*) »$/, "$1"), territory: names.get(v.territoryId ?? "") ?? "" }))
    };
    if (def.key === "infrastructures") {
      const infra = state.infrastructures;
      view.extra = [
        { label: "Équipements suivis", value: String(infra.length) },
        { label: "À l'arrêt", value: String(infra.filter((i) => i.status === "indisponible").length) },
        { label: "Fragiles", value: String(infra.filter((i) => i.status === "fragile").length) }
      ];
    }
    return view;
  });
}


// --- Impacts et financements -------------------------------------------
// Six domaines d'impact que finance la coopération (emploi, sécurité,
// climat, économie bleue, inclusion, gouvernance). Chaque indicateur est
// calculé sur l'état ; aucun n'est saisi à la main.
export interface ImpactIndicator { label: string; value: string }
export interface ImpactView {
  key: string;
  title: string;
  why: string;
  source: string;
  indicators: ImpactIndicator[];
  levers: string;
}

export function impactViews(state: ProductState, now = Date.now()): ImpactView[] {
  const pv = new Map(priorityViews(state, now).map((v) => [v.key, v]));
  const get = (k: string) => pv.get(k)!;
  const all = voices(state);
  const covered = new Set(all.map((v) => v.territoryId).filter(Boolean)).size;
  const infra = state.infrastructures;
  const cold = infra.filter((i) => i.type === "fabrique_glace" || i.type === "chambre_froide");
  const coldOk = cold.filter((i) => i.status === "operationnelle").length;
  const transformatrices = state.actors.filter((a) => a.role === "transformateur").length;
  const settled = state.situations.filter((s) => s.status === "reglee" || s.status === "resultat");
  const informed = settled.filter((s) => s.history.some((h) => h.label === "inform_actor")).length;
  const delays = resolutionDelays(state);
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "—");
  const env = get("environnement");
  const envQuays = env.territories.length;
  const n = (x: number) => new Intl.NumberFormat("fr-FR").format(x);
  return [
    {
      key: "emploi",
      title: "Emploi des jeunes du littoral",
      why: "Le programme crée des métiers sur place : un relais de confiance par quai, des opérateurs formés à la Coordination. Une perspective locale pour les jeunes des zones de départ.",
      source: "Modèle du pilote Mbàmbulaan",
      indicators: [
        { label: "Quais couverts", value: n(covered) },
        { label: "Postes de relais terrain (un par quai)", value: n(covered) },
        { label: "Remontées traitées par la Coordination", value: n(all.length) }
      ],
      levers: "Emploi des jeunes et formation (UE, GIZ, OIT, AFD)"
    },
    {
      key: "securite",
      title: "Sécurité en mer et prévention",
      why: "Les pêcheurs dénoncent le manque de moyens pour localiser une pirogue en détresse. Une alerte donnée tôt depuis le quai, suivie jusqu'au retour, sauve des vies.",
      source: "RFI, février 2026",
      indicators: [
        { label: "Alertes de sécurité reçues", value: n(get("securite").voices) },
        { label: "Situations réglées", value: n(get("securite").settled) },
        { label: "Délai médian de règlement (toutes situations)", value: delays.median !== undefined ? `${delays.median.toFixed(1).replace(".", ",")} j` : "—" }
      ],
      levers: "Prévention des risques en mer, protection civile, coopération maritime"
    },
    {
      key: "climat",
      title: "Climat et protection du littoral",
      why: "Le Sénégal compte 718 km de côtes. D'ici 2080, jusqu'à 75 % du littoral pourrait être exposé à un risque élevé. Savoir où l'érosion frappe les quais oriente l'adaptation.",
      source: "Ministère des Pêches, 2025 ; Fondation Heinrich Böll, 2026",
      indicators: [
        { label: "Remontées climat et littoral", value: n(env.voices) },
        { label: "Quais les plus exposés suivis", value: n(envQuays) },
        { label: "Situations ouvertes", value: n(env.open) }
      ],
      levers: "Adaptation et résilience côtière (Banque mondiale WACA, AFD, Fonds bleu, FEM)"
    },
    {
      key: "economie_bleue",
      title: "Économie bleue et souveraineté alimentaire",
      why: "Les pertes après capture de la pêche artisanale sont estimées entre 15 et 50 %. Chaque machine à glace remise en service, c'est du poisson sauvé, des revenus et moins d'émissions évitables.",
      source: "FAO",
      indicators: [
        { label: "Équipements de froid suivis", value: n(cold.length) },
        { label: "En service", value: `${n(coldOk)} · ${pct(coldOk, cold.length)}` },
        { label: "Remontées marché et débarquements", value: n(get("marche").voices) }
      ],
      levers: "Chaîne du froid, infrastructures de quai, financement de l'économie bleue (JICA, AFD, Banque mondiale)"
    },
    {
      key: "femmes",
      title: "Inclusion des femmes transformatrices",
      why: "Le Président appelle à renforcer la place des femmes dans les chaînes de valeur de l'économie bleue. Leurs sites et leurs besoins deviennent visibles et finançables.",
      source: "Présidence de la République, juillet 2026",
      indicators: [
        { label: "Transformatrices identifiées", value: n(transformatrices) },
        { label: "Remontées transformation", value: n(get("transformation").voices) },
        { label: "Situations réglées", value: n(get("transformation").settled) }
      ],
      levers: "Autonomisation économique des femmes, aires de transformation (UE, AFD, ONU Femmes)"
    },
    {
      key: "gouvernance",
      title: "Transparence et redevabilité",
      why: "Chaque signal est daté, sourcé et suivi ; chaque décision laisse une trace. Les partenaires voient où va leur argent et ce qui a changé sur le terrain.",
      source: "Journée mondiale de la pêche 2026 : transparence et redevabilité",
      indicators: [
        { label: "Situations réglées et tracées", value: n(settled.length) },
        { label: "Auteurs prévenus de l'issue", value: pct(informed, settled.length) },
        { label: "Situations avec délai mesuré", value: n(delays.count) }
      ],
      levers: "Gouvernance des pêches, suivi-évaluation des projets (tous partenaires)"
    }
  ];
}
