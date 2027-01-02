// Le tableau de bord du Guichet : ce qu'un relais, un CLPA ou l'équipe voit
// d'un coup d'œil pour son quai. Cinq chiffres, une courbe, les sujets, les
// chiffres déclarés, et le bilan de la semaine envoyé sur WhatsApp.
// Tout est calculé à partir du Guichet, rien n'est saisi à la main.

import { guichetBoard, type GuichetItem } from "./guichet";
import { declarationText, quaiDeclarationBoard } from "./quai-declarations";
import type { ProductState } from "./types";

const DAY = 86400000;

export interface GuichetDashboard {
  days: number;
  received: number;
  settled: number;
  settledTotal: number; // réglées depuis le début
  pending: number;
  urgent: number;
  atState: number;
  handlingHours?: number; // délai moyen de prise en charge
  series: Array<{ day: string; received: number; settled: number }>;
  topics: Array<{ label: string; count: number }>;
  declared: Array<{ id: string; label: string; text: string; verified: boolean }>;
  quais: Array<{ id: string; name: string; received: number; settled: number; pending: number }>;
}

// Les sujets, en mots du quai, à partir de ce qui a été dit.
const TOPICS: Array<[string, RegExp]> = [
  ["Sécurité en mer", /pirogue.*(rentr|retard|nouvelles)|s[ée]curit[ée]|disparu|chavir|gilet|retour retard/i],
  ["Froid et glace", /glace|froid|chambre|frigo/i],
  ["Débarquements", /d[ée]barqu|cr[ée]neau|prise|lot/i],
  ["Prix et ventes", /prix|vente|d[ée]bouch|march[ée]|acheteur/i],
  ["Transport", /transport|camion|livraison/i],
  ["Pirogues et papiers", /immatricul|rattachement|permis|papier/i],
  ["Matériel et infrastructures", /machine|[ée]quipement|balance|infrastructure|panne|moteur|fumage/i],
  ["Demandes d'aide", /aide|appel/i]
];
export function topicOf(i: GuichetItem) {
  const text = `${i.type} ${i.title} ${i.said ?? ""}`;
  return TOPICS.find(([, re]) => re.test(text))?.[0] ?? "Autres sujets";
}

const settledAt = (i: GuichetItem) => (i.stage === "regle" ? i.history[i.history.length - 1]?.at ?? i.at : undefined);
const firstMove = (i: GuichetItem) => i.history.find((h, index) => index > 0 && h.at >= i.at)?.at;

export function guichetDashboard(state: ProductState, quai: string | undefined, days: number, now = Date.now()): GuichetDashboard {
  const board = guichetBoard(state);
  const mine = (i: GuichetItem) => !quai || i.territoryId === quai;
  const all = board.all.filter(mine);
  const since = now - days * DAY;
  const inPeriod = (at?: string) => Boolean(at) && new Date(at as string).getTime() >= since;

  const received = all.filter((i) => inPeriod(i.at));
  const settled = all.filter((i) => inPeriod(settledAt(i)));
  const pending = board.lists.afaire.filter(mine);
  const moves = received.map((i) => firstMove(i)).map((at, index) => (at ? new Date(at).getTime() - new Date(received[index].at).getTime() : undefined)).filter((ms): ms is number => ms !== undefined && ms >= 0);

  const spanDays = Math.min(days, 14);
  const series = Array.from({ length: spanDays }, (_, k) => {
    const start = new Date(now - (spanDays - 1 - k) * DAY);
    start.setHours(0, 0, 0, 0);
    const end = start.getTime() + DAY;
    const within = (at?: string) => Boolean(at) && new Date(at as string).getTime() >= start.getTime() && new Date(at as string).getTime() < end;
    return { day: start.toISOString().slice(0, 10), received: all.filter((i) => within(i.at)).length, settled: all.filter((i) => within(settledAt(i))).length };
  });

  const counts = new Map<string, number>();
  for (const i of received) counts.set(topicOf(i), (counts.get(topicOf(i)) ?? 0) + 1);
  const topics = [...counts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count).slice(0, 6);

  const decl = quaiDeclarationBoard(state).filter((r) => !quai || r.territoryId === quai);
  const declared = decl.flatMap((r) =>
    (["sorties", "debarquement", "prix", "sensibilisation"] as const)
      .filter((k) => r.row[k])
      .map((k) => ({ id: r.row[k]!.id, verified: r.row[k]!.trust === "verifiee_clpa", label: quai ? ({ sorties: "Sorties", debarquement: "Débarquement", prix: "Prix du jour", sensibilisation: "Sensibilisation" } as const)[k] : r.territory, text: declarationText(state, r.row[k]!) }))
  ).slice(0, 8);

  const quais = quai
    ? []
    : state.territories
        .map((t) => {
          const of = (i: GuichetItem) => i.territoryId === t.id;
          return { id: t.id, name: t.name, received: received.filter(of).length, settled: settled.filter(of).length, pending: pending.filter(of).length };
        })
        .filter((q) => q.received + q.settled + q.pending > 0)
        .sort((a, b) => b.pending - a.pending || b.received - a.received);

  return {
    days,
    received: received.length,
    settled: settled.length,
    settledTotal: all.filter((i) => i.stage === "regle").length,
    pending: pending.length,
    urgent: pending.filter((i) => i.urgent && i.stage !== "regle").length,
    atState: pending.filter((i) => i.transmitted && !i.decided).length,
    handlingHours: moves.length ? Math.round(moves.reduce((a, b) => a + b, 0) / moves.length / 3600000) : undefined,
    series,
    topics,
    declared,
    quais
  };
}

export function hoursLabel(hours?: number) {
  if (hours === undefined) return "—";
  if (hours < 1) return "moins d'1 h";
  if (hours < 48) return `${hours} h`;
  return `${Math.round(hours / 24)} jours`;
}

// Le bilan de la semaine, tel qu'il part sur WhatsApp au relais et au CLPA.
export function weeklySummary(d: GuichetDashboard, quaiName: string) {
  const lines = [
    `📊 *Bilan de la semaine · Guichet de ${quaiName}*`,
    "",
    `📥 ${d.received} remontée${d.received > 1 ? "s" : ""} reçue${d.received > 1 ? "s" : ""}, ✅ ${d.settled} réglée${d.settled > 1 ? "s" : ""}.`,
    `⏱️ Prise en charge en moyenne : ${hoursLabel(d.handlingHours)}.`,
    `📋 À faire : ${d.pending}${d.urgent ? `, dont ${d.urgent} urgente${d.urgent > 1 ? "s" : ""}` : ""}.`,
    d.atState ? `🏛️ Chez l'État : ${d.atState}.` : "",
    ...d.declared.slice(0, 2).map((x) => `🚤 ${x.label} : ${x.text}.`),
    "",
    "Merci pour votre travail 🙏"
  ];
  return lines.filter((l, i, arr) => l !== "" || (i > 0 && arr[i - 1] !== "")).join("\n");
}
