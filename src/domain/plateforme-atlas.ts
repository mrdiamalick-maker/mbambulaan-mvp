// Données de l'Atlas Pro (espace État) : chaque territoire placé par ses
// vraies coordonnées (projection Mercator de la géométrie Natural Earth),
// avec ses indicateurs calculés.

import { projectLonLat } from "@/domain/geo/mercator";
import { alertsWithNames, territorySummaries } from "@/domain/plateforme";
import { territoryActivity } from "@/domain/plateforme-analytics";
import { liveFeed } from "@/domain/plateforme-live";
import type { ProductState } from "@/domain/types";
import type { AtlasPoint } from "@/components/plateforme/AtlasPro";

export function atlasData(state: ProductState, now = Date.now()) {
  const summaries = new Map(territorySummaries(state, alertsWithNames(state)).map((t) => [t.id, t]));
  const recentSince = now - 48 * 3_600_000;
  const points: AtlasPoint[] = territoryActivity(state, now).map((t) => {
    const [x, y] = projectLonLat(t.longitude, t.latitude);
    const summary = summaries.get(t.id);
    return {
      id: t.id,
      name: t.name,
      region: t.region,
      x,
      y,
      health: summary?.health ?? "stable",
      quais: summary?.quais ?? 0,
      voices: t.voices,
      recent: state.terrainInteractions.filter((i) => i.territoryId === t.id && i.intent !== "non_classifie" && new Date(i.receivedAt).getTime() >= recentSince).length,
      openSituations: t.openSituations,
      critical: t.critical,
      settled: t.settled,
      needsOpen: t.needsOpen,
      relations: t.relations,
      infraTotal: t.infraTotal,
      infraDown: t.infraDown,
      infraFragile: t.infraFragile,
      trend: t.trend,
      themes: t.themes,
      latest: liveFeed(state, 3, t.id).map((f) => ({ id: f.id, at: f.at, kind: f.kind, title: f.title }))
    };
  });
  const totals = {
    voices: points.reduce((s, p) => s + p.voices, 0),
    recent: points.reduce((s, p) => s + p.recent, 0),
    open: points.reduce((s, p) => s + p.openSituations, 0),
    infraDown: points.reduce((s, p) => s + p.infraDown, 0)
  };
  return { points, totals };
}
