// Données de l'Atlas Pro (espace État) : chaque territoire placé par ses
// vraies coordonnées (projection Mercator de la géométrie Natural Earth),
// avec ses indicateurs calculés.

import { projectLonLat } from "@/domain/geo/mercator";
import { alertsWithNames, territorySummaries } from "@/domain/plateforme";
import { territoryActivity, voices } from "@/domain/plateforme-analytics";
import { liveFeed } from "@/domain/plateforme-live";
import type { ProductState } from "@/domain/types";
import { declarationText, quaiDeclarationBoard } from "@/domain/quai-declarations";
import type { AtlasPoint } from "@/components/plateforme/AtlasPro";

export function atlasData(state: ProductState, now = Date.now()) {
  const summaries = new Map(territorySummaries(state, alertsWithNames(state)).map((t) => [t.id, t]));
  const recentSince = now - 48 * 3_600_000;
  const allVoices = voices(state);
  const declared = new Map(quaiDeclarationBoard(state).map((r) => [r.territoryId, r]));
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
      recent: allVoices.filter((v) => v.territoryId === t.id && new Date(v.at).getTime() >= recentSince).length,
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
      latest: liveFeed(state, 3, t.id).map((f) => ({ id: f.id, at: f.at, kind: f.kind, title: f.title })),
      declared: (() => {
        const d = declared.get(t.id);
        if (!d) return undefined;
        const { sorties, debarquement, prix, sensibilisation } = d.row;
        return {
          sorties: sorties?.pirogues,
          rentrees: debarquement?.pirogues,
          catch: debarquement ? declarationText(state, debarquement) : undefined,
          price: prix ? declarationText(state, prix) : undefined,
          sensitization: sensibilisation ? declarationText(state, sensibilisation) : undefined,
          verified: Object.values(d.row).every((x) => !x || x.trust === "verifiee_clpa"),
          at: d.last
        };
      })()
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
