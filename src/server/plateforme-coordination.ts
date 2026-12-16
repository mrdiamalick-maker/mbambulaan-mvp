import "server-only";

import { dispatch, getState } from "@/server/repository";
import { matchConfirmationAnswer } from "@/domain/channel-interaction";
import { renderCoordinationProviderMessage, renderCoordinationRequesterMessage } from "@/channels/message-templates";
import { terrainMatchCategoryLabels } from "@/domain/types";
import { territoryName } from "@/domain/plateforme";

// Orchestration de la mise en relation pour la plateforme, en mode
// DÉMONSTRATION (aucune ligne WhatsApp Business réelle n'existe) :
//
// - l'envoi des messages de coordination est SIMULÉ : le message est
//   ajouté à la conversation et la notification est marquée « envoyée »,
//   exactement ce que ferait l'adaptateur WhatsApp réel une fois branché
//   (src/server/coordination-notifications.ts reste le chemin réel) ;
// - la réponse « oui » / « non » d'un acteur à une proposition de mise en
//   relation est enregistrée comme SA réponse (même discipline que
//   promote_terrain_interaction : attribuée à l'auteur réel du message).
//
// Aucune autre commande n'est inventée : tout passe par dispatch() et les
// règles du domaine (terrain-matching.ts) décident de l'état résultant.

export async function refreshAllMatches(actorId: string) {
  const state = await getState();
  for (const need of state.terrainNeeds.filter((n) => n.status === "active")) {
    await dispatch({ type: "refresh_terrain_matches", actorId, needId: need.id }, `pf-refresh:${need.id}:${crypto.randomUUID()}`);
  }
}

export async function rejectMatch(actorId: string, matchId: string) {
  await dispatch({ type: "reject_terrain_match", actorId, matchId, note: "Écartée depuis la Coordination" }, `pf-reject:${matchId}:${crypto.randomUUID()}`);
}

export async function connectMatch(actorId: string, matchId: string) {
  const state = await getState();
  const match = state.terrainMatches.find((m) => m.id === matchId);
  const need = match ? state.terrainNeeds.find((n) => n.id === match.needId) : undefined;
  if (!match || !need) throw new Error("Mise en relation introuvable.");
  const subject = need.subject ?? terrainMatchCategoryLabels[need.category];
  const territory = territoryName(state, need.territoryId);
  await dispatch(
    {
      type: "initiate_terrain_coordination",
      actorId,
      matchId,
      requesterMessage: renderCoordinationRequesterMessage(subject, territory),
      providerMessage: renderCoordinationProviderMessage(subject, territory)
    },
    `pf-connect:${matchId}`
  );
  const after = await getState();
  const coordination = after.terrainCoordinations.find((c) => c.matchId === matchId);
  if (coordination) await deliverNotificationsDemo(coordination.id);
}

async function deliverNotificationsDemo(coordinationId: string) {
  const state = await getState();
  const coordination = state.terrainCoordinations.find((c) => c.id === coordinationId);
  if (!coordination) return;
  for (const notification of coordination.notifications) {
    if (notification.status !== "a_envoyer") continue;
    const target = notification.target === "demandeur" ? coordination.requesterActorId : coordination.providerActorId;
    const conversation = state.conversations.find((c) => c.actorId === target);
    if (!conversation) {
      await dispatch(
        { type: "record_coordination_notification_result", coordinationId, target: notification.target, status: "echec", failureReason: "Aucun canal connu pour cet acteur." },
        `pf-notif-fail:${coordinationId}:${notification.target}`
      );
      continue;
    }
    await dispatch(
      { type: "send_channel_message", channel: conversation.channel, channelAddress: conversation.channelAddress, body: notification.body, sentAt: new Date().toISOString() },
      `pf-notif-send:${coordinationId}:${notification.target}`
    );
    await dispatch(
      { type: "record_coordination_notification_result", coordinationId, target: notification.target, status: "envoyee" },
      `pf-notif-ok:${coordinationId}:${notification.target}`
    );
  }
}

// Un « oui » / « non » répond-il à une proposition de mise en relation en
// attente pour cet acteur ? (et pas à une demande de confirmation du
// pipeline, qui reste prioritaire)
export async function isCoordinationAnswer(channelAddress: string, rawContent: string) {
  if (!matchConfirmationAnswer(rawContent)) return false;
  const state = await getState();
  const conversation = state.conversations.find((c) => c.channel === "whatsapp" && c.channelAddress === channelAddress);
  if (!conversation?.actorId || conversation.pendingConfirmationInteractionId) return false;
  return Boolean(findAwaiting(state, conversation.actorId));
}

function findAwaiting(state: Awaited<ReturnType<typeof getState>>, actorId: string) {
  return [...state.terrainCoordinations]
    .reverse()
    .find(
      (c) =>
        c.status === "proposee" &&
        ((c.requesterActorId === actorId && !c.requesterResponse) || (c.providerActorId === actorId && !c.providerResponse))
    );
}

// Enregistre la réponse (message entrant + réponse de l'acteur) puis
// répond sur le canal. À n'appeler que si isCoordinationAnswer() est vrai.
export async function answerCoordination(channelAddress: string, rawContent: string) {
  const answer = matchConfirmationAnswer(rawContent);
  const state = await getState();
  const conversation = state.conversations.find((c) => c.channel === "whatsapp" && c.channelAddress === channelAddress);
  const actorId = conversation?.actorId;
  const coordination = actorId ? findAwaiting(state, actorId) : undefined;
  if (!answer || !conversation || !actorId || !coordination) return;

  await dispatch(
    { type: "receive_coordination_reply", channel: "whatsapp", channelAddress, rawContent, receivedAt: new Date().toISOString() },
    `pf-reply:${coordination.id}:${actorId}`
  );
  const side = coordination.requesterActorId === actorId && !coordination.requesterResponse ? "demandeur" : "fournisseur";
  await dispatch(
    { type: "record_terrain_coordination_response", actorId, coordinationId: coordination.id, side, response: answer === "oui" ? "acceptee" : "refusee" },
    `pf-answer:${coordination.id}:${side}`
  );

  const after = await getState();
  const updated = after.terrainCoordinations.find((c) => c.id === coordination.id);
  if (!updated) return;
  const say = (address: string, body: string, key: string) =>
    dispatch({ type: "send_channel_message", channel: "whatsapp", channelAddress: address, body, sentAt: new Date().toISOString() }, key);

  if (updated.status === "connectee") {
    const requesterConv = after.conversations.find((c) => c.actorId === updated.requesterActorId);
    const providerConv = after.conversations.find((c) => c.actorId === updated.providerActorId);
    const name = (id: string) => after.actors.find((a) => a.id === id)?.name ?? "l'autre acteur";
    if (requesterConv && providerConv) {
      await say(requesterConv.channelAddress, `C'est fait : vous êtes mis en relation avec ${name(updated.providerActorId)}. Contact : +${providerConv.channelAddress}.`, `pf-connected:${updated.id}:req`);
      await say(providerConv.channelAddress, `C'est fait : vous êtes mis en relation avec ${name(updated.requesterActorId)}. Contact : +${requesterConv.channelAddress}.`, `pf-connected:${updated.id}:prov`);
    }
  } else if (updated.status === "echouee") {
    await say(channelAddress, "Bien noté, la proposition est annulée. Nous vous écrirons si une autre possibilité se présente.", `pf-declined:${updated.id}:${side}`);
  } else {
    await say(channelAddress, "Merci, votre accord est enregistré. Nous attendons la réponse de l'autre acteur.", `pf-waiting:${updated.id}:${side}`);
  }
}
