// Douze semaines d'activité terrain de DÉMONSTRATION, pour que la vue
// nationale, l'Atlas et les tableaux de bord montrent une dynamique.
//
// Même principe que demo-terrain-scenarios.ts : rien n'est écrit à la main
// dans l'état. Chaque message est rejoué dans l'enchaînement du pipeline
// WhatsApp, chaque situation suit les vraies commandes du domaine (signal,
// situation, qualification, décision, intervention, résultat), à la date du
// scénario grâce à l'horloge de rejeu du domaine. Les thèmes de chaque quai
// suivent son profil (territory-profiles.ts). Personnes, numéros et
// messages sont fictifs ; numéros dans la plage 2217751xxxx.

import { applyCommand } from "@/domain/rules";
import { determineReplyIntent } from "@/domain/channel-interaction";
import { evaluatePromotion } from "@/domain/terrain-matching";
import { renderCoordinationProviderMessage, renderCoordinationRequesterMessage, renderReplyText } from "@/channels/message-templates";
import { interpretTerrainMessageSync } from "@/intelligence/fixture-adapter";
import { isValidInterpretation } from "@/intelligence/schemas";
import { terrainMatchCategoryLabels, type DecisionType, type Priority, type ProductState, type Signal } from "@/domain/types";

const DAY = 86_400_000;
const WEEKS = 12;
const COORDINATOR = "act-coordinateur";

type Role = "1" | "2" | "3" | "4" | "5";

interface Theme {
  key: string;
  role: Role;
  texts: string[];
  // Un signal qui devient une situation suivie
  situation?: { category: Signal["category"]; priority: Priority; decision: DecisionType; result: string; confirmation: string };
}

const THEMES: Record<string, Theme> = {
  glace_besoin: { key: "glace_besoin", role: "2", texts: ["J'ai besoin de glace demain à {T}", "Je cherche de la glace à {T} pour ce soir", "Besoin de glace aujourd'hui à {T}, {n} caisses"] },
  glace_offre: { key: "glace_offre", role: "4", texts: ["Glace disponible à {T} ce matin, {n} tonnes", "J'ai de la glace disponible demain à {T}"] },
  acheteur_besoin: { key: "acheteur_besoin", role: "1", texts: ["Je cherche un acheteur pour {n} kg de sardinelle à {T}", "Je cherche un client pour {n} kg de poisson à {T} demain"] },
  acheteur_offre: { key: "acheteur_offre", role: "2", texts: ["Acheteur disponible à {T}, je peux prendre {n} kg", "Client disponible à {T} pour {n} kg demain"] },
  transport_besoin: { key: "transport_besoin", role: "2", texts: ["Je cherche un camion demain depuis {T}", "Je cherche un camion frigorifique ce soir à {T}"] },
  transport_offre: { key: "transport_offre", role: "4", texts: ["Camion disponible demain à {T}", "Transport disponible à {T} ce soir, {n} tonnes"] },
  machine: {
    key: "machine", role: "4", texts: ["La machine à glace est en panne à {T}", "La machine à glace ne fonctionne pas à {T} depuis hier"],
    situation: { category: "infrastructure", priority: "haute", decision: "mobiliser_capacite", result: "Machine à glace réparée, production reprise.", confirmation: "Confirmé par le poste de quai." }
  },
  froid: {
    key: "froid", role: "2", texts: ["La chambre froide ne marche pas à {T}", "Chambre froide en panne à {T}, le poisson risque de se perdre"],
    situation: { category: "infrastructure", priority: "haute", decision: "lancer_intervention", result: "Chambre froide remise en service par le frigoriste.", confirmation: "Confirmé par le responsable du quai." }
  },
  moteur: {
    key: "moteur", role: "1", texts: ["Moteur en panne à {T}, la pirogue ne peut pas sortir", "Mon moteur est cassé à {T}, je cherche un mécanicien"],
    situation: { category: "production", priority: "moyenne", decision: "mobiliser_capacite", result: "Moteur réparé par un mécanicien du réseau.", confirmation: "Confirmé par le capitaine." }
  },
  carburant: { key: "carburant", role: "1", texts: ["Besoin de carburant à {T} pour la sortie de demain", "On manque de carburant à {T}"] },
  securite: {
    key: "securite", role: "1", texts: ["Une pirogue partie depuis 3 jours, pas de nouvelles à {T}", "Pirogue a chaviré près de {T}, l'équipage est sauf"],
    situation: { category: "securite", priority: "critique", decision: "escalader", result: "Pirogue et équipage retrouvés, retour au quai.", confirmation: "Confirmé par le relais et les familles." }
  },
  prix: { key: "prix", role: "2", texts: ["Le prix du poisson a augmenté à {T} cette semaine", "Le prix de la sardinelle a baissé à {T}"] },
  debarquement: { key: "debarquement", role: "5", texts: ["Beaucoup de sardinelles sont rentrées à {T} ce matin", "Beaucoup de pirogues sont rentrées à {T} aujourd'hui"] },
  bois: { key: "bois", role: "3", texts: ["J'ai besoin de bois de fumage à {T}", "On manque de bois de fumage à {T}, le prix monte"] },
  fumoir: {
    key: "fumoir", role: "3", texts: ["Le fumoir collectif est cassé à {T}"],
    situation: { category: "infrastructure", priority: "haute", decision: "ouvrir_coordination", result: "Fumoir réparé avec le GIE des transformatrices.", confirmation: "Confirmé par la présidente du GIE." }
  },
  erosion: {
    key: "erosion", role: "5", texts: ["L'érosion a détruit une partie du quai à {T}", "La houle a endommagé des pirogues à {T} cette nuit"],
    situation: { category: "infrastructure", priority: "haute", decision: "escalader", result: "Signalement transmis aux services compétents, protection provisoire installée.", confirmation: "Constaté par le relais." }
  },
  assainissement: {
    key: "assainissement", role: "2", texts: ["Les eaux usées débordent près du marché de {T}"],
    situation: { category: "qualite", priority: "moyenne", decision: "informer", result: "Curage réalisé par la commune.", confirmation: "Constaté par les mareyeuses." }
  },
  filets: {
    key: "filets", role: "1", texts: ["Filets abîmés par les rochers à {T}"],
    situation: { category: "production", priority: "faible", decision: "informer", result: "Filets réparés lors d'un atelier collectif.", confirmation: "Confirmé par les pêcheurs." }
  }
};

// Thèmes dominants de chaque quai, d'après son profil.
const TERRITORY_THEMES: Record<string, string[]> = {
  "saint-louis": ["securite", "securite", "glace_besoin", "transport_besoin", "transport_offre", "erosion", "debarquement", "acheteur_besoin"],
  lompoul: ["moteur", "acheteur_besoin", "moteur", "carburant", "securite"],
  "fass-boye": ["carburant", "securite", "glace_besoin", "moteur", "carburant"],
  kayar: ["acheteur_besoin", "acheteur_offre", "prix", "machine", "moteur", "glace_besoin", "glace_offre", "debarquement"],
  yoff: ["acheteur_besoin", "acheteur_offre", "assainissement", "debarquement"],
  ouakam: ["erosion", "acheteur_besoin", "acheteur_offre", "filets"],
  soumbedioune: ["glace_besoin", "glace_offre", "assainissement", "prix"],
  hann: ["assainissement", "transport_besoin", "transport_offre", "prix"],
  rufisque: ["erosion", "bois", "fumoir", "transport_besoin", "transport_offre"],
  popenguine: ["filets", "debarquement", "acheteur_besoin"],
  mbour: ["froid", "transport_besoin", "transport_offre", "prix", "debarquement", "acheteur_besoin", "acheteur_offre"],
  joal: ["machine", "bois", "fumoir", "debarquement", "acheteur_besoin", "acheteur_offre", "glace_besoin", "glace_offre"],
  djiffer: ["erosion", "transport_besoin", "carburant", "debarquement"],
  foundiougne: ["transport_besoin", "transport_offre", "froid", "prix"],
  missirah: ["acheteur_besoin", "acheteur_offre", "erosion"],
  kafountine: ["bois", "fumoir", "transport_besoin", "transport_offre", "bois", "acheteur_besoin", "acheteur_offre"],
  elinkine: ["glace_besoin", "glace_offre", "moteur", "transport_besoin"],
  "cap-skirring": ["acheteur_besoin", "acheteur_offre", "glace_besoin", "glace_offre"]
};

const CHANNEL_PREFIX: Record<string, string> = {
  whatsapp_structure: "Message WhatsApp",
  telephone: "Appel reçu à la Coordination",
  terrain: "Rapporté par le relais terrain",
  poste_quai: "Déclaré au poste de quai"
};

const CHANNEL_SHORT: Record<string, string> = { telephone: "appel", terrain: "relais", poste_quai: "poste de quai" };

const THEME_CATEGORY: Record<string, Signal["category"]> = {
  glace_besoin: "production",
  glace_offre: "production",
  acheteur_besoin: "marche",
  acheteur_offre: "marche",
  transport_besoin: "marche",
  transport_offre: "marche",
  carburant: "production",
  prix: "marche",
  debarquement: "production",
  bois: "production"
};

const FIRST = ["Abdou", "Aminata", "Babacar", "Coumba", "Daouda", "Fatou", "Ibrahima", "Khady", "Lamine", "Mame", "Modou", "Ndeye", "Ousmane", "Penda", "Saliou", "Seynabou", "Souleymane", "Yacine", "Alioune", "Astou", "Cheikh", "Dieynaba", "El Hadji", "Maimouna", "Pape", "Rokhaya", "Serigne", "Awa", "Mamadou", "Bineta"];
const LAST = ["Diop", "Ndiaye", "Fall", "Sarr", "Gueye", "Faye", "Diouf", "Seck", "Ba", "Sow", "Cisse", "Thiam", "Mbaye", "Kane", "Diallo", "Sene", "Ndour", "Badji", "Coly", "Diatta", "Sambou", "Manga", "Mane", "Tine"];

// Générateur pseudo-aléatoire déterministe : la démonstration est la même
// à chaque redémarrage.
function rng(seed: number) {
  let x = seed >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

export function applyDemoHistory(state: ProductState, now = Date.now()): ProductState {
  if (state.conversations.some((c) => c.channelAddress.startsWith("2217751"))) return state;
  const rand = rng(20261214);
  let next = state;
  const knownTerritories = () => next.territories.map((t) => ({ id: t.id, name: t.name }));
  const iso = (ms: number) => new Date(ms).toISOString();
  let clock = now;
  const previous = globalThis.mbambulaanReplayClock;
  globalThis.mbambulaanReplayClock = () => iso(clock);

  try {
    let phoneIndex = 0;
    const actorsByKey = new Map<string, string>(); // territoire:rôle -> numéro

    const receive = (address: string, text: string, at: number, key: string) => {
      clock = at;
      next = applyCommand(next, { type: "receive_channel_message", channel: "whatsapp", channelAddress: address, messageType: "texte", rawContent: text, receivedAt: iso(at), externalMessageId: key });
      let interaction = next.terrainInteractions.find((i) => i.externalMessageId === key);
      if (interaction && interaction.processingStatus === "en_attente_traitement") {
        const interpretation = interpretTerrainMessageSync({ text, knownTerritories: knownTerritories() });
        if (isValidInterpretation(interpretation)) {
          next = applyCommand(next, { type: "apply_terrain_interpretation", interactionId: interaction.id, outcome: "succes", interpretation });
          interaction = next.terrainInteractions.find((i) => i.id === interaction!.id);
          if (interaction?.actorId && evaluatePromotion(interaction).eligible) {
            next = applyCommand(next, { type: "promote_terrain_interaction", actorId: interaction.actorId, interactionId: interaction.id });
          }
        }
      }
      const conversation = next.conversations.find((c) => c.channelAddress === address)!;
      const latest = interaction ? next.terrainInteractions.find((i) => i.id === interaction!.id) : undefined;
      const body = renderReplyText(determineReplyIntent(conversation, latest, next.territories), next.territories);
      next = applyCommand(next, { type: "send_channel_message", channel: "whatsapp", channelAddress: address, body, sentAt: iso(at + 30_000) });
      return latest;
    };

    const ensureActor = (territoryId: string, territoryName: string, role: Role, at: number) => {
      const mapKey = `${territoryId}:${role}`;
      const existing = actorsByKey.get(mapKey);
      if (existing) return existing;
      phoneIndex += 1;
      const address = `2217751${String(phoneIndex).padStart(4, "0")}`;
      const first = FIRST[Math.floor(rand() * FIRST.length)];
      const last = LAST[Math.floor(rand() * LAST.length)];
      const start = at - 2 * DAY;
      receive(address, "Bonjour", start, `hist:${address}:0`);
      receive(address, first, start + 60_000, `hist:${address}:1`);
      receive(address, role, start + 120_000, `hist:${address}:2`);
      receive(address, territoryName, start + 180_000, `hist:${address}:3`);
      const conversation = next.conversations.find((c) => c.channelAddress === address);
      if (conversation?.actorId) {
        next = { ...next, actors: next.actors.map((a) => (a.id === conversation.actorId ? { ...a, name: `${first} ${last}` } : a)) };
      }
      actorsByKey.set(mapKey, address);
      return address;
    };

    // 1. Les messages, semaine après semaine, avec une adoption croissante.
    const events: Array<{ territoryId: string; theme: Theme; at: number }> = [];
    for (const territory of next.territories) {
      const themes = TERRITORY_THEMES[territory.id] ?? [];
      for (let week = 0; week < WEEKS; week += 1) {
        const adoption = 0.35 + (week / WEEKS) * 0.65; // de 35 % à 100 % d'activité
        for (const themeKey of themes) {
          if (rand() > adoption * 0.55) continue;
          const daysAgo = (WEEKS - week) * 7 - Math.floor(rand() * 7) - 1;
          if (daysAgo < 1) continue;
          events.push({ territoryId: territory.id, theme: THEMES[themeKey], at: now - daysAgo * DAY + Math.floor(rand() * 10) * 3_600_000 });
        }
      }
    }
    events.sort((a, b) => a.at - b.at);

    let messageIndex = 0;
    for (const event of events) {
      const territory = next.territories.find((t) => t.id === event.territoryId)!;
      const template = event.theme.texts[Math.floor(rand() * event.theme.texts.length)];
      const scale = template.includes("kg") ? [150, 200, 300, 500] : template.includes("caisses") ? [20, 40, 60] : [2, 3, 5];
      const quantity = scale[Math.floor(rand() * scale.length)];
      const text = template.replace("{T}", territory.name).replace("{n}", String(quantity));
      messageIndex += 1;
      const plan = event.theme.situation;
      // Tous les canaux du terrain : le message n'en est qu'un. Les appels,
      // les relais et les postes de quai sont saisis par la Coordination comme
      // signaux, avec la parole de l'acteur en description.
      const draw = rand();
      const channel: Signal["channel"] = draw < 0.42 ? "whatsapp_structure" : draw < 0.68 ? "telephone" : draw < 0.86 ? "terrain" : "poste_quai";
      const understood = interpretTerrainMessageSync({ text, knownTerritories: knownTerritories() });
      const title = (isValidInterpretation(understood) ? understood.summary : text).replace(/^./, (c) => c.toUpperCase()).replace(/\.$/, "");
      let sourceRef: Signal["sourceRef"] | undefined;

      if (channel === "whatsapp_structure") {
        const address = ensureActor(territory.id, territory.name, event.theme.role, event.at);
        const interaction = receive(address, text, event.at, `hist:m${messageIndex}`);
        // L'acteur confirme ce que Mbàmbulaan a compris quand on le lui demande.
        if (next.conversations.find((c) => c.channelAddress === address)?.pendingConfirmationInteractionId) {
          receive(address, "Oui", event.at + 5 * 60_000, `hist:m${messageIndex}:ok`);
        }
        if (!plan || !interaction) continue;
        sourceRef = { objectType: "terrain_interaction", objectId: interaction.id };
      }

      // 2. Le signal est enregistré ; s'il demande une suite, il devient une
      // situation suivie.
      {
        const age = (now - event.at) / DAY;
        clock = channel === "whatsapp_structure" ? event.at + 3_600_000 : event.at;
        const before = new Set(next.signals.map((s) => s.id));
        next = applyCommand(next, {
          type: "create_signal",
          actorId: COORDINATOR,
          territoryId: territory.id,
          title,
          description: `${CHANNEL_PREFIX[channel]} : « ${text} »`,
          channel,
          category: plan?.category ?? THEME_CATEGORY[event.theme.key] ?? "autre",
          sourceRef
        });
        const signal = next.signals.find((s) => !before.has(s.id));
        if (!signal || !plan) continue;
        const beforeSituations = new Set(next.situations.map((s) => s.id));
        next = applyCommand(next, { type: "promote_signal_to_situation", actorId: COORDINATOR, signalId: signal.id, priority: plan.priority });
        const situation = next.situations.find((s) => !beforeSituations.has(s.id));
        if (!situation) continue;
        const step = (days: number, command: Parameters<typeof applyCommand>[1]) => {
          clock = event.at + days * DAY;
          if (clock > now) return false;
          next = applyCommand(next, command);
          return true;
        };
        // Plus la situation est ancienne, plus elle a avancé.
        const stages = age > 12 ? 6 : age > 7 ? 4 : age > 4 ? 2 : age > 2 ? 1 : 0;
        const id = situation.id;
        if (stages >= 1 && !step(0.3, { type: "qualify", situationId: id, actorId: COORDINATOR })) continue;
        if (stages >= 2 && !step(0.8, { type: "prioritize", situationId: id, actorId: COORDINATOR })) continue;
        // La commande « prioritize » du domaine porte toujours la situation en
        // critique ; ici, la Coordination garde l'urgence fixée à l'ouverture.
        if (stages >= 2) next = { ...next, situations: next.situations.map((x) => (x.id === id ? { ...x, priority: plan.priority } : x)) };
        if (stages >= 2) step(1, { type: "create_decision", situationId: id, actorId: COORDINATOR, decisionType: plan.decision, rationale: "Décision prise après recoupement avec le relais du quai." });
        if (stages >= 4 && !step(1.2, { type: "coordinate", situationId: id, actorId: COORDINATOR })) continue;
        if (stages >= 4 && !step(1.6, { type: "start_intervention", situationId: id, actorId: COORDINATOR })) continue;
        if (stages >= 6 && !step(2 + rand() * 8, { type: "record_result", situationId: id, actorId: COORDINATOR, result: plan.result, confirmation: plan.confirmation })) continue;
        // L'acteur est prévenu de l'issue, le plus souvent dans la journée.
        if (stages >= 6 && rand() < 0.85) step(10.5, { type: "inform_actor", situationId: id, actorId: COORDINATOR, channel: channel === "whatsapp_structure" ? "message" : CHANNEL_SHORT[channel] });
        if (stages >= 6) step(11, { type: "close", situationId: id, actorId: COORDINATOR });
      }
    }

    // 3. Mises en relation : la Coordination cherche des correspondances au fil de
    // l'eau, et la plupart des échanges anciens ont abouti.
    const needs = [...next.terrainNeeds].filter((n) => next.conversations.some((c) => c.actorId === n.actorId && c.channelAddress.startsWith("2217751")));
    for (const need of needs.sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      const createdAt = new Date(need.createdAt).getTime();
      clock = createdAt + 2 * 3_600_000;
      if (next.terrainNeeds.find((n) => n.id === need.id)?.status !== "active") continue;
      next = applyCommand(next, { type: "refresh_terrain_matches", actorId: COORDINATOR, needId: need.id });
      const match = next.terrainMatches.find((m) => m.needId === need.id && m.status === "propose");
      if (!match) continue;
      const age = (now - createdAt) / DAY;
      if (age < 4 && rand() < 0.6) continue; // reste à traiter par la Coordination
      const territoryName = next.territories.find((t) => t.id === need.territoryId)?.name ?? need.territoryId;
      const subject = need.subject ?? terrainMatchCategoryLabels[need.category];
      try {
        next = applyCommand(next, { type: "initiate_terrain_coordination", actorId: COORDINATOR, matchId: match.id, requesterMessage: renderCoordinationRequesterMessage(subject, territoryName), providerMessage: renderCoordinationProviderMessage(subject, territoryName) });
      } catch {
        continue;
      }
      const coordination = next.terrainCoordinations.find((c) => c.matchId === match.id);
      if (!coordination) continue;
      for (const notification of coordination.notifications) {
        const target = notification.target === "demandeur" ? coordination.requesterActorId : coordination.providerActorId;
        const conversation = next.conversations.find((c) => c.actorId === target);
        if (!conversation) continue;
        next = applyCommand(next, { type: "send_channel_message", channel: "whatsapp", channelAddress: conversation.channelAddress, body: notification.body, sentAt: iso(clock) });
        next = applyCommand(next, { type: "record_coordination_notification_result", coordinationId: coordination.id, target: notification.target, status: "envoyee" });
      }
      if (age < 2) continue;
      const requester = next.conversations.find((c) => c.actorId === coordination.requesterActorId);
      const provider = next.conversations.find((c) => c.actorId === coordination.providerActorId);
      if (!requester || !provider) continue;
      clock = createdAt + 5 * 3_600_000;
      const refused = rand() < 0.12;
      next = applyCommand(next, { type: "receive_coordination_reply", channel: "whatsapp", channelAddress: requester.channelAddress, rawContent: "Oui", receivedAt: iso(clock) });
      next = applyCommand(next, { type: "record_terrain_coordination_response", actorId: coordination.requesterActorId, coordinationId: coordination.id, side: "demandeur", response: "acceptee" });
      next = applyCommand(next, { type: "receive_coordination_reply", channel: "whatsapp", channelAddress: provider.channelAddress, rawContent: refused ? "Non" : "Oui", receivedAt: iso(clock + 600_000) });
      next = applyCommand(next, { type: "record_terrain_coordination_response", actorId: coordination.providerActorId, coordinationId: coordination.id, side: "fournisseur", response: refused ? "refusee" : "acceptee" });
      if (refused || age < 5) continue;
      clock = createdAt + 2 * DAY;
      next = applyCommand(next, { type: "update_terrain_coordination_status", actorId: COORDINATOR, coordinationId: coordination.id, status: "terminee", outcome: { fulfilled: rand() > 0.1, note: "Échange réalisé (démonstration)." } });
    }
  } finally {
    globalThis.mbambulaanReplayClock = previous;
  }
  return next;
}

// Recale toutes les dates du jeu de démonstration historique (juillet-août
// 2026) pour que sa dernière activité tombe la veille d'aujourd'hui :
// l'écart entre les événements est conservé.
export function shiftDemoDates(state: ProductState, now = Date.now()): ProductState {
  let max = 0;
  const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
  for (const signal of state.signals) max = Math.max(max, new Date(signal.createdAt).getTime());
  for (const situation of state.situations) for (const h of situation.history) max = Math.max(max, new Date(h.at).getTime());
  if (!max) return state;
  const offset = now - DAY - max;
  const walk = (value: unknown): unknown => {
    if (typeof value === "string") {
      if (!ISO.test(value)) return value;
      const t = new Date(value).getTime();
      // Ce qui a été créé pendant l'amorçage (déjà daté d'aujourd'hui) ne
      // bouge pas : seul l'historique de juillet-août est recalé.
      if (t > max + 30 * DAY) return value;
      return new Date(t + offset).toISOString();
    }
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v)]));
    return value;
  };
  const shifted = walk(state) as ProductState;
  // Le jeu historique datait la plupart de ses situations du même instant :
  // on les échelonne sur dix semaines (ouverture, étapes et signaux d'origine
  // reculent ensemble, l'ordre interne de chaque dossier est conservé).
  const back = new Map<string, number>();
  const situations = shifted.situations.map((situation, index) => {
    const days = (index * 11) % 70;
    const ms = days * DAY + (index % 5) * 3_600_000;
    situation.signalIds.forEach((sid) => back.set(sid, ms));
    const move = (at: string) => new Date(new Date(at).getTime() - ms).toISOString();
    return { ...situation, dueAt: situation.dueAt ? move(situation.dueAt) : situation.dueAt, history: situation.history.map((h) => ({ ...h, at: move(h.at) })) };
  });
  const signals = shifted.signals.map((signal) => (back.has(signal.id) ? { ...signal, createdAt: new Date(new Date(signal.createdAt).getTime() - back.get(signal.id)!).toISOString() } : signal));
  return { ...shifted, situations, signals };
}
