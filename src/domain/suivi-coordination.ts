// Le Suivi de la Coordination : un seul écran de travail. Tout ce qui
// arrive du terrain y passe, rangé à une seule étape de la chaîne :
// À traiter (signalé) → En cours (traité, décidé) → À prévenir (réglé) →
// Terminé (prévenu). Chaque élément n'apparaît qu'une fois, avec une seule
// action possible. Fonction pure : tout vient de l'état réel.

import { liveFeed, relationViews } from "./plateforme-live";
import { situationStatusLabels, territoryName } from "./plateforme";
import type { ProductState } from "./types";

export type SuiviStage = "traiter" | "cours" | "prevenir" | "termine";

export const SUIVI_STAGES: Array<{ key: SuiviStage; label: string; chain: string; help: string }> = [
  { key: "traiter", label: "À traiter", chain: "Signalé", help: "Ce qui vient d'arriver. Lisez, puis traitez." },
  { key: "cours", label: "En cours", chain: "Traité · décidé", help: "Ce qui est suivi jusqu'au résultat." },
  { key: "prevenir", label: "À prévenir", chain: "Réglé", help: "C'est réglé : prévenez la personne qui a signalé." },
  { key: "termine", label: "Terminé", chain: "Prévenu", help: "La boucle est fermée." }
];

export type SuiviAction =
  | { kind: "link"; label: string; href: string }
  | { kind: "connect"; label: string; matchId: string }
  | { kind: "inform"; label: string; situationId: string; channel: string };

export interface SuiviItem {
  id: string;
  stage: SuiviStage;
  type: string; // Nouveau message, Situation, Mise en relation
  title: string;
  meta: string;
  at: string;
  urgent: boolean;
  // Message de plus de sept jours jamais ouvert : rangé à part, pour que
  // « À traiter » reste la liste du jour.
  old?: boolean;
  action?: SuiviAction;
}

const CHANNEL_WORD: Record<string, string> = { telephone: "appel", terrain: "relais", poste_quai: "poste de quai", espace_public: "site public", whatsapp_structure: "message", whatsapp: "message" };
const INFORM_WINDOW_DAYS = 21;
const OLD_DAYS = 7;

export function suiviBoard(state: ProductState, now = Date.now()) {
  const items: SuiviItem[] = [];
  const informed = (id: string) => state.situations.find((s) => s.id === id)?.history.some((h) => h.label === "inform_actor") ?? false;

  // 1. Nouveaux messages et signaux qui n'ont pas encore de situation.
  // Les besoins et les offres sont enregistrés automatiquement par le
  // pipeline, puis proposés en mise en relation : ils ne demandent pas de
  // traitement à la main. Un signal déjà orienté ne revient pas non plus.
  for (const f of liveFeed(state, 400)) {
    if (f.situationId || !f.openable) continue;
    if (f.live && (f.kind === "Besoin" || f.kind === "Offre") && f.status === "traitee") continue;
    if (!f.live && f.status && f.status !== "nouveau") continue;
    items.push({
      id: `msg-${f.id}`,
      stage: "traiter",
      type: "Nouveau message",
      title: f.title,
      meta: [f.territory, f.channel, f.actor].filter(Boolean).join(" · "),
      at: f.at,
      urgent: false,
      old: now - new Date(f.at).getTime() > OLD_DAYS * 86_400_000,
      action: { kind: "link", label: "Traiter", href: f.href }
    });
  }

  // 2. Les situations, chacune à son étape.
  for (const s of state.situations) {
    const last = s.history[s.history.length - 1]?.at ?? s.history[0]?.at ?? "";
    const where = territoryName(state, s.territoryId);
    const base = { id: `sit-${s.id}`, type: "Situation", title: s.title, at: last, urgent: s.priority === "critique" || s.priority === "haute" };
    const open = { kind: "link" as const, label: "Ouvrir", href: `/espace/hub/situations/${s.id}` };
    if (s.status === "recue" || s.status === "qualification") {
      items.push({ ...base, stage: "traiter", meta: `${where} · ${s.nextStep || situationStatusLabels[s.status]}`, action: { ...open, label: "Traiter" } });
    } else if (s.status === "resultat" || s.status === "reglee") {
      const resultAt = s.history.find((h) => h.label === "record_result")?.at ?? last;
      const recent = now - new Date(resultAt).getTime() < INFORM_WINDOW_DAYS * 86_400_000;
      if (!informed(s.id) && recent) {
        const signal = state.signals.find((sg) => s.signalIds.includes(sg.id));
        const channel = CHANNEL_WORD[signal?.channel ?? ""] ?? "appel";
        items.push({ ...base, at: resultAt, stage: "prevenir", meta: `${where} · signalé par ${channel}${s.result ? ` · ${s.result}` : ""}`, action: { kind: "inform", label: "Prévenu", situationId: s.id, channel } });
      } else {
        items.push({ ...base, at: resultAt, stage: "termine", urgent: false, meta: `${where}${s.result ? ` · ${s.result}` : ""}`, action: open });
      }
    } else {
      items.push({ ...base, stage: "cours", meta: `${where} · ${situationStatusLabels[s.status]} · ${s.nextStep}`, action: open });
    }
  }

  // 3. Les mises en relation proposées par le moteur, à valider.
  const seen = new Set<string>();
  for (const r of relationViews(state)) {
    if (r.status !== "propose" || r.coordination) continue;
    const pair = `${r.need.actor}|${r.need.subject}|${r.offer.actor}|${r.offer.subject}`;
    if (seen.has(pair)) continue;
    seen.add(pair);
    items.push({
      id: `rel-${r.id}`,
      stage: "traiter",
      type: "Mise en relation",
      title: `${r.need.actor} cherche ${r.need.subject} · ${r.offer.actor} propose ${r.offer.subject}`,
      meta: `${r.territory} · ${r.reasons[0] ?? r.category}`,
      at: r.createdAt,
      urgent: r.priority === "critique" || r.priority === "haute",
      action: { kind: "connect", label: "Mettre en relation", matchId: r.id }
    });
  }

  const byStage = (stage: SuiviStage) =>
    items
      .filter((i) => i.stage === stage)
      .sort((a, b) => (stage === "termine" ? 0 : Number(b.urgent) - Number(a.urgent)) || b.at.localeCompare(a.at));

  const all = Object.fromEntries(SUIVI_STAGES.map((st) => [st.key, byStage(st.key)])) as Record<SuiviStage, SuiviItem[]>;
  const older = all.traiter.filter((i) => i.old);
  const stages = { ...all, traiter: all.traiter.filter((i) => !i.old) };
  return { stages, older, counts: Object.fromEntries(SUIVI_STAGES.map((st) => [st.key, stages[st.key].length])) as Record<SuiviStage, number> };
}

