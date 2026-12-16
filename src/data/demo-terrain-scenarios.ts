// Scénarios de démonstration du terrain : des acteurs de chaque quai qui
// écrivent sur WhatsApp, selon les réalités propres à leur territoire.
//
// Rien n'est injecté directement dans les tableaux de l'état : chaque
// message est REJOUÉ dans le même enchaînement que le pipeline WhatsApp réel
// (réception → interprétation par le moteur déterministe → promotion en
// besoin/offre → réponse), puis les mises en relation suivent les vraies
// règles du domaine. Les comptes, besoins, offres, correspondances et
// coordinations visibles dans la plateforme en découlent.
//
// Données de DÉMONSTRATION : personnes, numéros et messages sont fictifs.
// Les numéros utilisent la plage 2217750xxxx, réservée à ces scénarios.

import { applyCommand } from "@/domain/rules";
import { determineReplyIntent, matchConfirmationAnswer } from "@/domain/channel-interaction";
import { evaluatePromotion } from "@/domain/terrain-matching";
import { renderCoordinationProviderMessage, renderCoordinationRequesterMessage, renderReplyText } from "@/channels/message-templates";
import { interpretTerrainMessageSync } from "@/intelligence/fixture-adapter";
import { isValidInterpretation } from "@/intelligence/schemas";
import { terrainMatchCategoryLabels, type ProductState } from "@/domain/types";

interface ScenarioActor {
  key: string;
  name: string;
  role: "1" | "2" | "3" | "4" | "5";
  territory: string;
  messages: Array<{ text: string; daysAgo: number; confirm?: boolean }>;
}

// Rôles : 1 capitaine · 2 mareyeur · 3 transformateur · 4 prestataire · 5 autre acteur du quai
const ACTORS: ScenarioActor[] = [
  // Saint-Louis — la brèche, les longues sorties
  { key: "sl-abdou", name: "Abdou Sarr", role: "1", territory: "Saint-Louis", messages: [
    { text: "La pirogue Ndeye Fatou a chavire a la breche ce matin, l'equipage est sauf", daysAgo: 6, confirm: true },
    { text: "J'ai besoin de glace pour une sortie de 3 jours, 2 tonnes a Saint-Louis", daysAgo: 4 },
    { text: "Il nous faut des gilets de sauvetage pour les equipages a Saint-Louis", daysAgo: 2, confirm: true }
  ] },
  { key: "sl-coumba", name: "Coumba Diop", role: "2", territory: "Saint-Louis", messages: [
    { text: "Je cherche un camion frigorifique demain pour Dakar depuis Saint-Louis", daysAgo: 3 }
  ] },
  { key: "sl-ibou", name: "Ibou Fall", role: "4", territory: "Saint-Louis", messages: [
    { text: "Camion frigorifique disponible demain a Saint-Louis, 8 tonnes", daysAgo: 3 }
  ] },
  // Lompoul — isolement, moteurs
  { key: "lp-mamadou", name: "Mamadou Gueye", role: "1", territory: "Lompoul-sur-Mer", messages: [
    { text: "Moteur en panne depuis une semaine a Lompoul-sur-Mer, pas de mecanicien", daysAgo: 8, confirm: true },
    { text: "Je cherche un acheteur pour 300 kg de sardinelle a Lompoul-sur-Mer aujourd'hui", daysAgo: 1 }
  ] },
  // Fass Boye — carburant, suivi des pirogues
  { key: "fb-ousmane", name: "Ousmane Ndiaye", role: "1", territory: "Fass Boye", messages: [
    { text: "Besoin de carburant pour la sortie de demain a Fass Boye, 200 litres", daysAgo: 5, confirm: true },
    { text: "Une pirogue partie depuis 4 jours, pas de nouvelles à Fass Boye", daysAgo: 2, confirm: true }
  ] },
  { key: "fb-seynabou", name: "Seynabou Mbaye", role: "2", territory: "Fass Boye", messages: [
    { text: "Je cherche de la glace a Fass Boye pour demain", daysAgo: 1 }
  ] },
  // Kayar — thiof, haute saison
  { key: "ky-moussa", name: "Moussa Seck", role: "1", territory: "Kayar", messages: [
    { text: "Moteur en panne a Kayar, la pirogue ne peut pas sortir", daysAgo: 9, confirm: true },
    { text: "Je cherche un acheteur pour 400 kg de thiof a Kayar", daysAgo: 5 }
  ] },
  { key: "ky-khady", name: "Khady Thiam", role: "2", territory: "Kayar", messages: [
    { text: "Acheteur disponible a Kayar, je peux prendre 500 kg de thiof", daysAgo: 5 },
    { text: "Le prix du thiof a augmente a Kayar cette semaine", daysAgo: 2 }
  ] },
  { key: "ky-pape", name: "Pape Faye", role: "4", territory: "Kayar", messages: [
    { text: "Machine a glace en panne a Kayar depuis hier", daysAgo: 3, confirm: true }
  ] },
  // Yoff — quai urbain
  { key: "yf-babacar", name: "Babacar Samb", role: "1", territory: "Yoff", messages: [
    { text: "Il nous faut un espace de debarquement propre a Yoff, la plage est saturee", daysAgo: 7, confirm: true }
  ] },
  { key: "yf-fatou", name: "Fatou Sow", role: "4", territory: "Yoff", messages: [
    { text: "Glace disponible a Yoff ce matin, 1 tonne", daysAgo: 1 }
  ] },
  // Ouakam — houle, restaurants
  { key: "ok-lamine", name: "Lamine Diallo", role: "1", territory: "Ouakam", messages: [
    { text: "La houle a endommage trois pirogues a Ouakam cette nuit", daysAgo: 6, confirm: true },
    { text: "Je cherche un acheteur pour mes langoustes a Ouakam aujourd'hui", daysAgo: 2 }
  ] },
  { key: "ok-aminata", name: "Aminata Ba", role: "5", territory: "Ouakam", messages: [
    { text: "Client disponible : restaurant a Ouakam, je peux acheter 50 kg par jour", daysAgo: 2 }
  ] },
  // Soumbédioune — vente du soir
  { key: "sb-ndeye", name: "Ndeye Gaye", role: "2", territory: "Soumbédioune", messages: [
    { text: "J'ai besoin de glace ce soir a Soumbedioune pour la vente", daysAgo: 4 },
    { text: "Les eaux usees debordent pres du marche de Soumbedioune", daysAgo: 1, confirm: true }
  ] },
  { key: "sb-modou", name: "Modou Kane", role: "4", territory: "Soumbédioune", messages: [
    { text: "Glace disponible a Soumbedioune ce soir, 2 tonnes", daysAgo: 4 }
  ] },
  // Hann — pollution de la baie
  { key: "hn-assane", name: "Assane Mbengue", role: "1", territory: "Hann", messages: [
    { text: "Pollution dans la baie de Hann, beaucoup de poissons morts ce matin", daysAgo: 3 }
  ] },
  { key: "hn-rokhaya", name: "Rokhaya Diouf", role: "3", territory: "Hann", messages: [
    { text: "Je cherche un camion pour livrer du poisson transforme a Hann demain", daysAgo: 2 }
  ] },
  // Rufisque-Bargny — érosion, transformatrices
  { key: "rf-mariama", name: "Mariama Ndour", role: "3", territory: "Rufisque-Bargny", messages: [
    { text: "La mer avance sur le site de transformation de Bargny a Rufisque-Bargny", daysAgo: 10 },
    { text: "J'ai besoin de bois de fumage a Rufisque-Bargny", daysAgo: 5, confirm: true },
    { text: "Je cherche un camion demain a Rufisque-Bargny pour le marche", daysAgo: 3 }
  ] },
  { key: "rf-cheikh", name: "Cheikh Tine", role: "4", territory: "Rufisque-Bargny", messages: [
    { text: "Transport disponible a Rufisque-Bargny demain, camion de 5 tonnes", daysAgo: 3 }
  ] },
  // Popenguine — rochers, petits volumes
  { key: "pp-alioune", name: "Alioune Faye", role: "1", territory: "Popenguine", messages: [
    { text: "Filets abimes par les rochers a Popenguine", daysAgo: 6, confirm: true },
    { text: "Beaucoup de sardinelles sont rentrees a Popenguine ce matin", daysAgo: 1 }
  ] },
  // Mbour — saturation du froid
  { key: "mb-daouda", name: "Daouda Cisse", role: "2", territory: "Mbour", messages: [
    { text: "Chambre froide pleine a Mbour, je cherche du froid pour 2 tonnes demain", daysAgo: 2 },
    { text: "Le prix de la sardinelle a baisse a Mbour", daysAgo: 1 }
  ] },
  { key: "mb-thierno", name: "Thierno Ba", role: "4", territory: "Mbour", messages: [
    { text: "Chambre froide disponible a Mbour, place pour 3 tonnes", daysAgo: 2 }
  ] },
  // Joal-Fadiouth — transformatrices, surplus
  { key: "jl-aissatou", name: "Aissatou Faye", role: "3", territory: "Joal-Fadiouth", messages: [
    { text: "J'ai besoin de bois de fumage a Joal-Fadiouth, le stock est fini", daysAgo: 6, confirm: true },
    { text: "Cliente disponible a Joal-Fadiouth : je prends 2 tonnes de sardinelle pour le sechage", daysAgo: 3 }
  ] },
  { key: "jl-mbaye", name: "Mbaye Diouf", role: "1", territory: "Joal-Fadiouth", messages: [
    { text: "La machine a glace ne fonctionne pas a Joal-Fadiouth", daysAgo: 7, confirm: true },
    { text: "Je cherche un acheteur pour 3 tonnes de sardinelle a Joal-Fadiouth aujourd'hui", daysAgo: 3 }
  ] },
  // Djiffer — campements, érosion
  { key: "dj-samba", name: "Samba Sene", role: "1", territory: "Djiffer", messages: [
    { text: "Il nous faut de l'eau potable a Djiffer pour les campements", daysAgo: 8, confirm: true },
    { text: "L'erosion a detruit deux maisons a Djiffer cette nuit", daysAgo: 4, confirm: true }
  ] },
  { key: "dj-penda", name: "Penda Ndong", role: "2", territory: "Djiffer", messages: [
    { text: "Je cherche un camion pour Kaolack demain depuis Djiffer", daysAgo: 2 }
  ] },
  // Foundiougne — crevettes, bac
  { key: "fd-omar", name: "Omar Sarr", role: "2", territory: "Foundiougne", messages: [
    { text: "Crevettes disponibles a Foundiougne, 150 kg", daysAgo: 3 },
    { text: "Le bac ne marche pas a Foundiougne, le camion ne peut pas passer", daysAgo: 2, confirm: true }
  ] },
  // Missirah — huîtres, mangroves
  { key: "ms-khadija", name: "Khadija Mane", role: "3", territory: "Missirah", messages: [
    { text: "Je cherche un acheteur pour 80 kg d'huitres a Missirah", daysAgo: 4 },
    { text: "On manque de pirogues pour aller dans la mangrove a Missirah", daysAgo: 2, confirm: true }
  ] },
  // Kafountine — fumage, bois, transport
  { key: "kf-fatou", name: "Fatou Badji", role: "3", territory: "Kafountine", messages: [
    { text: "Besoin de bois de fumage a Kafountine, le prix a augmente", daysAgo: 7, confirm: true },
    { text: "Le fumoir collectif est casse a Kafountine", daysAgo: 5, confirm: true }
  ] },
  { key: "kf-ibrahima", name: "Ibrahima Sane", role: "2", territory: "Kafountine", messages: [
    { text: "Je cherche un camion pour Ziguinchor demain depuis Kafountine", daysAgo: 4 }
  ] },
  { key: "kf-lansana", name: "Lansana Coly", role: "4", territory: "Kafountine", messages: [
    { text: "Camion disponible a Kafountine demain pour Ziguinchor", daysAgo: 4 }
  ] },
  // Elinkine — glace rare
  { key: "el-jean", name: "Jean Diatta", role: "1", territory: "Elinkine", messages: [
    { text: "J'ai besoin de glace a Elinkine, aucune livraison depuis 3 jours", daysAgo: 3 },
    { text: "La pirogue de transport est en panne a Elinkine", daysAgo: 1, confirm: true }
  ] },
  // Cap Skirring — hôtels
  { key: "cs-marie", name: "Marie Sambou", role: "5", territory: "Cap Skirring", messages: [
    { text: "Client disponible : hotel a Cap Skirring, nous achetons 100 kg par jour", daysAgo: 5 }
  ] },
  { key: "cs-edouard", name: "Edouard Manga", role: "1", territory: "Cap Skirring", messages: [
    { text: "Je cherche un client pour 200 kg de capitaine a Cap Skirring demain", daysAgo: 5 }
  ] }
];

// Issue des mises en relation trouvées, par territoire du besoin : pour
// montrer chaque étape du cycle de vie (abouti, connecté, refusé, proposé,
// ou encore à traiter par la Coordination).
const OUTCOMES: Record<string, "terminee" | "connectee" | "refusee" | "proposee"> = {
  kayar: "terminee",
  soumbedioune: "terminee",
  joal: "terminee",
  kafountine: "terminee",
  "cap-skirring": "connectee",
  ouakam: "refusee",
  "saint-louis": "proposee",
  mbour: "terminee"
};

const COORDINATOR = "act-coordinateur";
const DAY = 86_400_000;

export function applyDemoTerrainScenarios(state: ProductState, now = Date.now()): ProductState {
  if (state.conversations.some((c) => c.channelAddress.startsWith("2217750"))) return state;
  let next = state;
  const knownTerritories = () => next.territories.map((t) => ({ id: t.id, name: t.name }));
  let seq = 0;
  const at = (daysAgo: number) => new Date(Math.min(now - 60_000, now - daysAgo * DAY + (seq += 1) * 60_000)).toISOString();

  const reply = (address: string, interactionId: string | undefined, sentAt: string) => {
    const conversation = next.conversations.find((c) => c.channelAddress === address)!;
    const interaction = interactionId ? next.terrainInteractions.find((i) => i.id === interactionId) : undefined;
    const body = renderReplyText(determineReplyIntent(conversation, interaction, next.territories), next.territories);
    next = applyCommand(next, { type: "send_channel_message", channel: "whatsapp", channelAddress: address, body, sentAt });
  };

  const receive = (address: string, text: string, when: string, key: string) => {
    const pending = next.conversations.find((c) => c.channelAddress === address)?.pendingConfirmationInteractionId;
    next = applyCommand(next, {
      type: "receive_channel_message",
      channel: "whatsapp",
      channelAddress: address,
      messageType: "texte",
      rawContent: text,
      receivedAt: when,
      externalMessageId: key
    });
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
    if (pending && matchConfirmationAnswer(text) === "oui") {
      next = applyCommand(next, { type: "send_channel_message", channel: "whatsapp", channelAddress: address, body: renderReplyText({ kind: "confirmed" }, next.territories), sentAt: when });
    } else {
      reply(address, interaction?.id, when);
    }
  };

  ACTORS.forEach((actor, index) => {
    const address = `2217750${String(index + 1).padStart(4, "0")}`;
    const start = Math.max(...actor.messages.map((m) => m.daysAgo)) + 2;
    receive(address, "Bonjour", at(start), `scn:${actor.key}:0`);
    receive(address, actor.name.split(" ")[0], at(start), `scn:${actor.key}:1`);
    receive(address, actor.role, at(start), `scn:${actor.key}:2`);
    receive(address, actor.territory, at(start), `scn:${actor.key}:3`);
    // Le nom complet sert seulement à rendre la démonstration lisible.
    const conversation = next.conversations.find((c) => c.channelAddress === address);
    if (conversation?.actorId) {
      next = { ...next, actors: next.actors.map((a) => (a.id === conversation.actorId ? { ...a, name: actor.name } : a)) };
    }
    actor.messages.forEach((message, m) => {
      const when = at(message.daysAgo);
      receive(address, message.text, when, `scn:${actor.key}:m${m}`);
      // L'acteur confirme ce que Mbàmbulaan a compris, seulement quand la
      // question lui a réellement été posée.
      const asked = next.conversations.find((c) => c.channelAddress === address)?.pendingConfirmationInteractionId;
      if (message.confirm && asked) receive(address, "Oui", when, `scn:${actor.key}:m${m}:ok`);
    });
  });

  // Correspondances, avec les vraies règles du moteur de mise en relation.
  for (const need of next.terrainNeeds.filter((n) => n.status === "active")) {
    next = applyCommand(next, { type: "refresh_terrain_matches", actorId: COORDINATOR, needId: need.id });
  }

  for (const match of [...next.terrainMatches]) {
    const need = next.terrainNeeds.find((n) => n.id === match.needId);
    if (!need) continue;
    const outcome = OUTCOMES[need.territoryId];
    if (!outcome || next.terrainCoordinations.some((c) => c.needId === need.id)) continue;
    const territory = next.territories.find((t) => t.id === need.territoryId)?.name ?? need.territoryId;
    const subject = need.subject ?? terrainMatchCategoryLabels[need.category];
    next = applyCommand(next, {
      type: "initiate_terrain_coordination",
      actorId: COORDINATOR,
      matchId: match.id,
      requesterMessage: renderCoordinationRequesterMessage(subject, territory),
      providerMessage: renderCoordinationProviderMessage(subject, territory)
    });
    const coordination = next.terrainCoordinations.find((c) => c.matchId === match.id);
    if (!coordination) continue;
    const when = new Date(Math.min(now - 60_000, new Date(need.createdAt).getTime() + 2 * 3_600_000)).toISOString();
    for (const notification of coordination.notifications) {
      const target = notification.target === "demandeur" ? coordination.requesterActorId : coordination.providerActorId;
      const conversation = next.conversations.find((c) => c.actorId === target);
      if (!conversation) continue;
      next = applyCommand(next, { type: "send_channel_message", channel: "whatsapp", channelAddress: conversation.channelAddress, body: notification.body, sentAt: when });
      next = applyCommand(next, { type: "record_coordination_notification_result", coordinationId: coordination.id, target: notification.target, status: "envoyee" });
    }
    if (outcome === "proposee") continue;
    const requesterConv = next.conversations.find((c) => c.actorId === coordination.requesterActorId)!;
    const providerConv = next.conversations.find((c) => c.actorId === coordination.providerActorId)!;
    const answer = (conv: typeof requesterConv, actorId: string, side: "demandeur" | "fournisseur", yes: boolean) => {
      next = applyCommand(next, { type: "receive_coordination_reply", channel: "whatsapp", channelAddress: conv.channelAddress, rawContent: yes ? "Oui" : "Non", receivedAt: when });
      next = applyCommand(next, { type: "record_terrain_coordination_response", actorId, coordinationId: coordination.id, side, response: yes ? "acceptee" : "refusee" });
    };
    answer(requesterConv, coordination.requesterActorId, "demandeur", true);
    if (outcome === "refusee") {
      answer(providerConv, coordination.providerActorId, "fournisseur", false);
      continue;
    }
    answer(providerConv, coordination.providerActorId, "fournisseur", true);
    const name = (id: string) => next.actors.find((a) => a.id === id)?.name ?? "l'autre acteur";
    next = applyCommand(next, { type: "send_channel_message", channel: "whatsapp", channelAddress: requesterConv.channelAddress, body: `C'est fait : vous êtes mis en relation avec ${name(coordination.providerActorId)}. Contact : +${providerConv.channelAddress}.`, sentAt: when });
    next = applyCommand(next, { type: "send_channel_message", channel: "whatsapp", channelAddress: providerConv.channelAddress, body: `C'est fait : vous êtes mis en relation avec ${name(coordination.requesterActorId)}. Contact : +${requesterConv.channelAddress}.`, sentAt: when });
    if (outcome === "terminee") {
      next = applyCommand(next, {
        type: "update_terrain_coordination_status",
        actorId: COORDINATOR,
        coordinationId: coordination.id,
        status: "terminee",
        outcome: { fulfilled: true, note: "Échange réalisé, confirmé par les deux acteurs (démonstration)." }
      });
    }
  }
  return next;
}
