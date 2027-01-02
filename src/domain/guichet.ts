// Le Guichet : là où arrive tout ce que le terrain fait remonter, et où on
// le traite. Le même écran sert au relais d'un quai, au CLPA et à la
// Coordination ; seul le périmètre change (un quai ou tout le littoral).
// Trois étapes : Nouveau → En cours → Réglé. Trois gestes : Répondre,
// Transmettre (à l'État), Régler. Fonction pure : tout vient de l'état réel.

import { matchPirogue, type PirogueMatch } from "./pirogues";
import { liveFeed, relationViews } from "./plateforme-live";
import { historyLabel, situationStatusLabels, territoryName } from "./plateforme";
import type { ProductState } from "./types";

export type GuichetStage = "nouveau" | "cours" | "regle";
export type GuichetKind = "message" | "signal" | "situation" | "relation";

export const GUICHET_STAGES: Array<{ key: GuichetStage; label: string; help: string }> = [
  { key: "nouveau", label: "Nouveau", help: "Vient d'arriver." },
  { key: "cours", label: "En cours", help: "Suivi jusqu'au résultat." },
  { key: "regle", label: "Réglé", help: "Le résultat est noté." }
];

// Pour la personne au guichet, deux listes seulement : ce qui reste à faire,
// et ce qui est fini. L'étape précise reste affichée sur chaque carte.
export type GuichetList = "afaire" | "fini";
export const GUICHET_LISTS: Array<{ key: GuichetList; label: string }> = [
  { key: "afaire", label: "À faire" },
  { key: "fini", label: "Fini" }
];
// Ce qu'est le Guichet, en mots simples : la même phrase partout dans le produit.
export const GUICHET_DEFINITION = "Le Guichet, c'est l'endroit où arrivent tous les messages des gens du quai. Comme le guichet d'une administration, mais sur WhatsApp et sur un écran. Quelqu'un lit chaque message, répond, l'envoie à l'État si c'est nécessaire, et prévient la personne quand c'est réglé. Rien ne se perd.";

// Phrases toutes prêtes : on touche, on n'écrit pas. Les mêmes sur le site et sur WhatsApp.
export const GUICHET_REPLIES = [
  "Bien reçu. On s'en occupe.",
  "Merci. On vous rappelle aujourd'hui.",
  "Pouvez-vous nous envoyer une photo ?",
  "Nous avons prévenu les services de l'État."
];
export const GUICHET_RESULTS = ["C'est réparé.", "C'est livré.", "Une personne a été trouvée pour aider.", "Le problème est résolu."];
// Pour un besoin ou une offre, « réparé » n'a pas de sens : on dit ce qui a été trouvé.
export const GUICHET_RESULTS_NEED = ["C'est trouvé.", "La mise en relation est faite.", "C'est livré.", "La demande est close."];
export function resultsFor(item: Pick<GuichetItem, "type" | "kind">) {
  return item.kind === "relation" || /Besoin|Offre/.test(item.type) ? GUICHET_RESULTS_NEED : GUICHET_RESULTS;
}
export const GUICHET_STATE_REASONS = ["Il faut une décision ou un financement de l'État.", "C'est une urgence pour la sécurité en mer.", "Le problème revient souvent sur ce quai."];

export const listOf = (item: Pick<GuichetItem, "stage" | "toInform">): GuichetList => (item.stage === "regle" && !item.toInform ? "fini" : "afaire");

export interface GuichetItem {
  key: string; // "situation:<id>", "message:<id>", "signal:<id>", "relation:<id>"
  kind: GuichetKind;
  id: string;
  stage: GuichetStage;
  type: string;
  title: string;
  territory: string;
  territoryId?: string;
  channel: string;
  actor: string;
  at: string;
  urgent: boolean;
  said?: string; // ce que la personne a dit, tel quel
  status?: string; // en mots
  history: Array<{ label: string; at: string; note?: string }>;
  // Ce qu'on peut faire
  replyTo?: string; // adresse WhatsApp connue : on peut répondre
  canTransmit: boolean;
  canSettle: boolean;
  transmitted: boolean; // déjà envoyé à l'État
  decided?: string; // décision de l'État, si elle est prise
  informed: boolean; // la personne a été prévenue de l'issue
  toInform?: boolean; // réglé récemment, personne pas encore prévenue : reste « À faire »
  result?: string;
  situationId?: string;
  // Sécurité en mer : la pirogue reconnue, ou celles du quai encore en mer.
  pirogues?: PirogueMatch;
}

const CHANNEL_WORD: Record<string, string> = {
  whatsapp: "WhatsApp", whatsapp_structure: "WhatsApp", telephone: "appel", terrain: "relais", poste_quai: "poste de quai", espace_public: "site", sms: "SMS"
};
const OLD_DAYS = 7;
// La pirogue seule ne suffit pas (« le moteur de ma pirogue ») : il faut un danger.
const SAFETY = /sans nouvelles|pas de nouvelles|disparu|chavir|naufrage|homme a la mer|homme à la mer|s[ée]curit[ée] en mer|pas rentr/i;
const TECHNICAL = /conversationnel|ambigu|aucune intention|non class/i;
// Un message que Mbàmbulaan n'a pas compris garde les mots de la personne.
// Un vocal sans transcription s'appelle simplement « Message vocal ».
const cleanVoice = (text: string) => text.replace(/^🎤 \[v:[a-z0-9]+\] ?/u, "🎤 ").trim();

function readable(title: string, said?: string) {
  const t = cleanVoice(title);
  if (!TECHNICAL.test(t) || !said) return t;
  const raw = cleanVoice(said);
  return raw.length > 90 ? `${raw.slice(0, 87).trimEnd()}…` : raw;
}

function conversationAddress(state: ProductState, interactionId: string) {
  const interaction = state.terrainInteractions.find((i) => i.id === interactionId);
  if (!interaction) return undefined;
  const conversation = state.conversations.find((c) => c.id === interaction.conversationId) ?? (interaction.actorId ? state.conversations.find((c) => c.actorId === interaction.actorId) : undefined);
  return conversation?.channelAddress;
}

export function guichetBoard(state: ProductState, now = Date.now()) {
  const items: GuichetItem[] = [];
  const old: GuichetItem[] = [];
  const feed = liveFeed(state, 400);

  // 1. Messages et remontées qui n'ont pas encore de situation. Les besoins
  // et les offres déjà enregistrés passent par les mises en relation.
  for (const f of feed) {
    if (f.situationId || !f.openable) continue;
    // Un besoin ou une offre qui vient d'arriver reste une carte pour le
    // relais (il répond à la personne) ; passé 48 h, il vit dans les mises en relation.
    if (f.live && (f.kind === "Besoin" || f.kind === "Offre") && f.status === "traitee" && now - new Date(f.at).getTime() > 48 * 3600 * 1000) continue;
    if (!f.live && f.status && f.status !== "nouveau") continue;
    const isMessage = f.openable.kind === "interaction";
    const interaction = isMessage ? state.terrainInteractions.find((i) => i.id === f.openable!.id) : undefined;
    const signal = !isMessage ? state.signals.find((s) => s.id === f.openable!.id) : undefined;
    const item: GuichetItem = {
      key: `${isMessage ? "message" : "signal"}:${f.openable.id}`,
      kind: isMessage ? "message" : "signal",
      id: f.openable.id,
      stage: "nouveau",
      type: isMessage ? (TECHNICAL.test(f.title) ? "Message · à préciser" : `Message · ${f.kind}`) : /^Demande d'aide/.test(f.title) ? "Demande d'aide" : "Remontée",
      title: readable(f.title, interaction?.rawContent ?? signal?.description),
      territory: f.territory,
      territoryId: f.territoryId ?? interaction?.territoryId ?? signal?.territoryId,
      channel: f.channel,
      actor: f.actor,
      at: f.at,
      urgent: signal?.category === "securite" || /^Demande d'aide/.test(f.title) || /pirogue|sans nouvelles|disparu|chavir/i.test(`${f.title} ${f.detail}`),
      said: interaction?.rawContent ?? signal?.description ?? f.detail,
      status: "Nouveau",
      history: [{ label: "Reçu", at: f.at }],
      replyTo: isMessage ? conversationAddress(state, f.openable.id) : undefined,
      canTransmit: true,
      canSettle: true,
      transmitted: false,
      informed: false
    };
    if (now - new Date(f.at).getTime() > OLD_DAYS * 86_400_000) old.push(item);
    else items.push(item);
  }

  // 2. Les situations suivies, chacune à son étape.
  for (const s of state.situations) {
    const decisions = state.decisions.filter((d) => d.situationId === s.id);
    const transmitted = decisions.some((d) => d.type === "escalader");
    const stateDecision = decisions.find((d) => d.rationale.startsWith("Décision de l'État : "));
    const informed = s.history.some((h) => h.label === "inform_actor");
    const signal = state.signals.find((sg) => s.signalIds.includes(sg.id));
    const ref = signal?.sourceRef?.objectType === "terrain_interaction" ? signal.sourceRef.objectId : undefined;
    const interaction = ref ? state.terrainInteractions.find((i) => i.id === ref) : undefined;
    const actor = state.actors.find((a) => a.id === (interaction?.actorId ?? signal?.actorId));
    const regle = s.status === "resultat" || s.status === "reglee";
    const last = s.history[s.history.length - 1]?.at ?? s.history[0]?.at ?? "";
    items.push({
      key: `situation:${s.id}`,
      kind: "situation",
      id: s.id,
      stage: regle ? "regle" : s.status === "recue" ? "nouveau" : "cours",
      type: transmitted && !stateDecision && !regle ? "Situation · attend l'État" : "Situation",
      title: readable(s.title, interaction?.rawContent),
      territory: territoryName(state, s.territoryId),
      territoryId: s.territoryId,
      channel: CHANNEL_WORD[signal?.channel ?? ""] ?? (interaction ? "WhatsApp" : "relais"),
      actor: actor?.name ?? "",
      at: last,
      urgent: !regle && (s.priority === "critique"),
      said: interaction?.rawContent ?? signal?.description,
      status: regle ? (informed ? "Réglé · personne prévenue" : "Réglé · personne à prévenir") : situationStatusLabels[s.status],
      history: s.history.map((h) => ({ label: historyLabel(h.label), at: h.at })),
      replyTo: ref ? conversationAddress(state, ref) : undefined,
      canTransmit: !regle && !transmitted,
      canSettle: !regle,
      transmitted,
      decided: stateDecision?.rationale.replace("Décision de l'État : ", ""),
      informed,
      toInform: regle && !informed && now - new Date(s.history.find((h) => h.label === "record_result")?.at ?? last).getTime() < 21 * 86_400_000,
      result: s.result,
      situationId: s.id
    });
  }

  // 3. Les mises en relation proposées par le moteur, à valider.
  const seen = new Set<string>();
  for (const r of relationViews(state)) {
    if (r.status !== "propose" || r.coordination) continue;
    const pair = `${r.need.actor}|${r.need.subject}|${r.offer.actor}|${r.offer.subject}`;
    if (seen.has(pair)) continue;
    seen.add(pair);
    items.push({
      key: `relation:${r.id}`,
      kind: "relation",
      id: r.id,
      stage: "nouveau",
      type: "Mise en relation",
      title: `${r.need.actor} cherche ${r.need.subject} ; ${r.offer.actor} propose ${r.offer.subject}`,
      territory: r.territory,
      channel: "moteur Mbàmbulaan",
      actor: `${r.need.actor} et ${r.offer.actor}`,
      at: r.createdAt,
      urgent: r.priority === "critique",
      said: r.reasons.join(" · "),
      status: "À valider",
      history: [{ label: "Proposée par Mbàmbulaan", at: r.createdAt }],
      canTransmit: false,
      canSettle: false,
      transmitted: false,
      informed: false
    });
  }

  // Sécurité en mer : on essaie de reconnaître la pirogue (nom ou numéro cité),
  // sinon on montre celles du quai encore en mer.
  for (const item of items) {
    if (item.stage === "regle" || !SAFETY.test(`${item.title} ${item.said ?? ""}`)) continue;
    const match = matchPirogue(state, item.territoryId, `${item.title} ${item.said ?? ""}`, now);
    if (match && (match.recognized || match.list.length > 0 || item.urgent)) item.pirogues = match;
  }

  const order = (list: GuichetItem[], stage: GuichetStage) =>
    list.sort((a, b) => (stage === "regle" ? 0 : Number(b.urgent) - Number(a.urgent)) || b.at.localeCompare(a.at));
  const stages = Object.fromEntries(GUICHET_STAGES.map((st) => [st.key, order(items.filter((i) => i.stage === st.key), st.key)])) as Record<GuichetStage, GuichetItem[]>;
  // À faire : l'urgent d'abord, puis le nouveau avant ce qui est en cours.
  // Une personne à prévenir est encore une chose à faire.
  const afaire = items
    .filter((i) => i.stage !== "regle" || i.toInform)
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || Number(b.stage === "nouveau") - Number(a.stage === "nouveau") || b.at.localeCompare(a.at));
  const fini = stages.regle.filter((i) => !i.toInform);
  return { stages, lists: { afaire, fini } as Record<GuichetList, GuichetItem[]>, old: order(old, "nouveau"), all: [...items, ...old] };
}

// Les quais qui ont quelque chose au Guichet, pour choisir son périmètre.
export function guichetQuais(state: ProductState) {
  return state.territories.map((t) => ({ id: t.id, name: t.name })).sort((a, b) => a.name.localeCompare(b.name, "fr"));
}
