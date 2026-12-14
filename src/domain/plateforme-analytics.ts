// Séries temporelles et indicateurs de l'espace État (tableaux de bord,
// Atlas). Tout est CALCULÉ à partir de l'état du produit : interactions
// WhatsApp, signaux, situations (leur historique daté), mises en relation.
// Aucune valeur saisie à la main, aucune extrapolation.

import type { ProductState, Situation, TerrainInteraction } from "@/domain/types";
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

  for (const i of state.terrainInteractions) {
    if (!isVoice(i) || !inScope(i.territoryId)) continue;
    const b = bucket(starts, i.receivedAt);
    if (b < 0) continue;
    rows[b].remontees += 1;
    if (i.intent === "besoin") rows[b].besoins += 1;
    if (i.intent === "signal") rows[b].signaux += 1;
    if (i.actorId) actorsPerWeek[b].add(i.actorId);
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
  const voices = weekly.map((w) => w.remontees);
  const actors = weekly.map((w) => w.acteurs);
  const solved = weekly.map((w) => w.reglees);
  const relations = weekly.map((w) => w.relations);
  const delays = resolutionDelays(state);
  const talking = new Set(state.terrainInteractions.filter(isVoice).map((i) => i.actorId).filter(Boolean)).size;
  return [
    { key: "remontees", label: "Remontées du terrain", value: voices.reduce((a, b) => a + b, 0), detail: "Messages compris, 12 dernières semaines", trend: voices, delta: delta(voices) },
    { key: "acteurs", label: "Acteurs qui écrivent", value: talking, detail: `${actors[actors.length - 1] ?? 0} actifs cette semaine`, trend: actors, delta: delta(actors) },
    { key: "reglees", label: "Situations réglées", value: solved.reduce((a, b) => a + b, 0), detail: delays.median !== undefined ? `Délai médian ${delays.median.toFixed(1).replace(".", ",")} jours` : "Délai non mesuré", trend: solved, delta: delta(solved) },
    { key: "relations", label: "Mises en relation", value: relations.reduce((a, b) => a + b, 0), detail: `${state.terrainCoordinations.filter((c) => c.status === "terminee").length} échanges aboutis`, trend: relations, delta: delta(relations) }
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
  for (const i of state.terrainInteractions) {
    if (!isVoice(i) || (territoryId && i.territoryId !== territoryId)) continue;
    const label = themeOf(i.rawContent);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

export function matchingFunnel(state: ProductState) {
  const coords = state.terrainCoordinations;
  return [
    { label: "Besoins exprimés", value: state.terrainNeeds.length },
    { label: "Correspondances trouvées", value: new Set(state.terrainMatches.map((m) => m.needId)).size },
    { label: "Mises en relation", value: coords.length },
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
      voices: state.terrainInteractions.filter((i) => isVoice(i) && i.territoryId === t.id).length,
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
