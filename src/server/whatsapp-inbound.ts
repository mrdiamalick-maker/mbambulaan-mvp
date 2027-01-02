import "server-only";

import type { Command, ProductState, Territory } from "@/domain/types";
import { dispatch, getState } from "@/server/repository";
import { determineReplyIntent, matchConfirmationAnswer } from "@/domain/channel-interaction";
import type { ReplyIntent } from "@/domain/channel-interaction";
import { renderReplyText } from "@/channels/message-templates";
import { getChannelAdapter } from "@/channels/registry";
import { downloadWhatsappMedia } from "@/channels/whatsapp";
import type { InboundChannelMessage } from "@/channels/types";
import { intelligenceAdapter } from "@/intelligence/adapter";
import { isValidInterpretation } from "@/intelligence/schemas";
import { evaluatePromotion } from "@/domain/terrain-matching";
import { MENU_SUBJECT, matchMenuKeyword, menuReply } from "@/domain/whatsapp-menu";
import { followItem } from "@/domain/suivi";
import { DISPOSITIFS } from "@/domain/dispositifs";
import { SERVICE_STATUS_LABELS, serviceDef } from "@/domain/services";
import { listServiceOrders } from "@/server/services-repository";

// whatsapp-inbound.ts — extrait du pont webhook (src/app/api/webhooks/
// whatsapp/route.ts) pour que le simulateur de démonstration
// (src/app/api/demo/whatsapp-simulate) exécute EXACTEMENT le même
// traitement métier qu'un vrai message WhatsApp — jamais une
// réimplémentation parallèle qui risquerait de diverger silencieusement.
// Le webhook réel reste le seul appelant qui passe transmit=true (mandat
// §3/§6) : seule la toute dernière étape (émettre réellement l'accusé via
// l'adaptateur de canal) diffère entre les deux appelants — tout le reste
// (réception, pipeline IA, interprétation, promotion auto, choix de la
// réponse) est strictement partagé.

type InterpretationOutcome = Omit<Extract<Command, { type: "apply_terrain_interpretation" }>, "type" | "interactionId">;

function territoryContext(territories: Territory[]) {
  return territories.map((t) => ({ id: t.id, name: t.name }));
}

async function runIntelligencePipeline(message: InboundChannelMessage, territories: Territory[]): Promise<InterpretationOutcome> {
  if (message.messageType === "texte") {
    const interpretation = await intelligenceAdapter.interpretTerrainMessage({ text: message.rawContent, knownTerritories: territoryContext(territories) });
    if (!isValidInterpretation(interpretation)) throw new Error("Sortie IA invalide (schéma d'interprétation non respecté).");
    return { outcome: "succes", interpretation };
  }

  if (message.messageType === "audio") {
    if (!message.mediaRef) throw new Error("Message audio sans référence média exploitable.");
    let downloaded: { data: Buffer; mimeType: string } | undefined;
    try {
      downloaded = await downloadWhatsappMedia(message.mediaRef.mediaId);
    } catch {
      downloaded = undefined;
    }
    const transcription = await intelligenceAdapter.transcribeAudio({
      mediaId: message.mediaRef.mediaId,
      mimeType: downloaded?.mimeType ?? message.mediaRef.mimeType,
      data: downloaded?.data
    });
    const interpretation = await intelligenceAdapter.interpretTerrainMessage({ text: transcription.text, knownTerritories: territoryContext(territories) });
    if (!isValidInterpretation(interpretation)) throw new Error("Sortie IA invalide (schéma d'interprétation non respecté).");
    return { outcome: "succes", transcription, interpretation };
  }

  if (message.messageType === "image") {
    if (!message.mediaRef) throw new Error("Message image sans référence média exploitable.");
    const caption = message.hasCaption ? message.rawContent : undefined;
    let downloaded: { data: Buffer; mimeType: string } | undefined;
    try {
      downloaded = await downloadWhatsappMedia(message.mediaRef.mediaId);
    } catch {
      downloaded = undefined;
    }
    const analysis = await intelligenceAdapter.analyseImage(
      { mediaId: message.mediaRef.mediaId, mimeType: downloaded?.mimeType ?? message.mediaRef.mimeType, data: downloaded?.data },
      caption
    );
    const combinedText = [caption, analysis.description].filter(Boolean).join(" — ");
    const interpretation = await intelligenceAdapter.interpretTerrainMessage({ text: combinedText, knownTerritories: territoryContext(territories) });
    if (!isValidInterpretation(interpretation)) throw new Error("Sortie IA invalide (schéma d'interprétation non respecté).");
    return { outcome: "succes", imageAnalysis: analysis, interpretation: { ...interpretation, needsHumanReview: interpretation.needsHumanReview || analysis.confidence === "faible" } };
  }

  throw new Error(`Type de message "${message.messageType}" non pris en charge par le pipeline d'interprétation T02.`);
}

function welcomeIntent(state: ProductState, conversation: { actorId?: string; pendingName?: string }): ReplyIntent {
  const actor = conversation.actorId ? state.actors.find((a) => a.id === conversation.actorId) : undefined;
  const territory = actor?.territoryIds?.[0] ? state.territories.find((t) => t.id === actor.territoryIds[0]) : undefined;
  const firstName = (actor?.name ?? conversation.pendingName ?? "").trim().split(/\s+/)[0] || undefined;
  return { kind: "welcome", firstName, territoryLabel: territory?.name };
}

async function findInteraction(state: ProductState, externalMessageId: string) {
  return state.terrainInteractions.find((item) => item.externalMessageId === externalMessageId);
}

export interface ProcessInboundResult {
  replyText?: string;
  transmitted: boolean;
}

// processInboundWhatsappMessage — coeur partagé. `transmit=true` (webhook
// réel, défaut) appelle le véritable adaptateur de canal et ne consigne
// send_channel_message qu'en cas de succès réel (comportement T04
// inchangé). `transmit=false` (simulateur de démonstration) ne tente
// JAMAIS un appel réseau réel vers Meta — il n'y a pas de ligne WhatsApp
// réelle à appeler — et consigne directement send_channel_message : dans
// le monde simulé, la remise est par construction immédiate, ce n'est pas
// une invention de succès réseau.
export async function processInboundWhatsappMessage(message: InboundChannelMessage, transmit = true): Promise<ProcessInboundResult> {
  const stateBefore = await getState();
  const conversationBefore = stateBefore.conversations.find(
    (item) => item.channel === message.channel && item.channelAddress === message.channelAddress
  );
  const pendingConfirmationBefore = conversationBefore?.pendingConfirmationInteractionId;
  const confirmationAnswer = pendingConfirmationBefore ? matchConfirmationAnswer(message.rawContent) : undefined;
  // Les mots du menu (MENU, SUIVI, SERVICES, ETAT) orientent l'acteur
  // inscrit ; ils ne deviennent jamais un signal.
  const menuKey = conversationBefore?.onboardingStage === "complet" && !confirmationAnswer && message.messageType === "texte" ? matchMenuKeyword(message.rawContent) : undefined;

  let state = await dispatch(
    {
      type: "receive_channel_message",
      channel: message.channel,
      channelAddress: message.channelAddress,
      messageType: message.messageType,
      rawContent: message.rawContent,
      receivedAt: message.occurredAt,
      externalMessageId: message.externalMessageId,
      rawProviderEvent: message.rawProviderEvent,
      mediaRef: message.mediaRef
    },
    `whatsapp:${message.externalMessageId}`
  );

  let interaction = await findInteraction(state, message.externalMessageId);

  if (menuKey && interaction && interaction.processingStatus === "en_attente_traitement") {
    state = await dispatch(
      { type: "apply_terrain_interpretation", interactionId: interaction.id, outcome: "succes", interpretation: { intent: "non_classifie", summary: "Mot du menu WhatsApp", subject: MENU_SUBJECT, confidence: "haute", needsHumanReview: false } },
      `whatsapp:${message.externalMessageId}:menu`
    );
    interaction = await findInteraction(state, message.externalMessageId);
  } else if (interaction && interaction.processingStatus === "en_attente_traitement") {
    let outcome: InterpretationOutcome;
    try {
      outcome = await runIntelligencePipeline(message, state.territories);
    } catch (pipelineError) {
      outcome = { outcome: "echec", failureReason: (pipelineError as Error).message };
    }
    state = await dispatch(
      { type: "apply_terrain_interpretation", interactionId: interaction.id, ...outcome },
      `whatsapp:${message.externalMessageId}:interpretation`
    );
    interaction = await findInteraction(state, message.externalMessageId);

    if (interaction && interaction.actorId && evaluatePromotion(interaction).eligible) {
      state = await dispatch(
        { type: "promote_terrain_interaction", actorId: interaction.actorId, interactionId: interaction.id },
        `whatsapp:${message.externalMessageId}:promotion`
      );
    }
  }

  const conversation = state.conversations.find(
    (item) => item.channel === message.channel && item.channelAddress === message.channelAddress
  );
  if (!conversation) return { transmitted: false };
  if (conversation.optedOut) return { transmitted: false };

  const intent: ReplyIntent =
    confirmationAnswer === "oui"
      ? { kind: "confirmed" }
      : confirmationAnswer === "non"
        ? { kind: "ask_clarification" }
        : conversationBefore?.onboardingStage === "site_demande" && conversation.onboardingStage === "complet"
          ? welcomeIntent(state, conversation)
          : determineReplyIntent(conversation, interaction, state.territories);
  // Un message vocal : on dit que le relais va l'écouter.
  const voiceReceipt = message.rawContent.startsWith("🎤 ") && (intent.kind === "ack" || intent.kind === "confirm_interpretation");
  const home = conversation.actorId ? state.actors.find((a) => a.id === conversation.actorId)?.territoryIds?.[0] : undefined;
  const homeName = home ? state.territories.find((t) => t.id === home)?.name : undefined;
  const territoryName = voiceReceipt ? ((intent.kind === "confirm_interpretation" && intent.territoryLabel) || homeName ? ` de ${(intent.kind === "confirm_interpretation" && intent.territoryLabel) || homeName}` : "") : "";
  // L'accusé de réception dit toujours de quel Guichet il s'agit.
  if (intent.kind === "confirm_interpretation" && !intent.territoryLabel) {
    const homeId = conversation.actorId ? state.actors.find((a) => a.id === conversation.actorId)?.territoryIds?.[0] : undefined;
    const homeLabel = homeId ? state.territories.find((t) => t.id === homeId)?.name : undefined;
    if (homeLabel) Object.assign(intent, { territoryLabel: homeLabel });
  }
  const replyText = menuKey
    ? await menuText(menuKey, state, conversation)
    : voiceReceipt
      ? `✅ Bien reçu. Votre message vocal est arrivé au Guichet${territoryName}.\nLe relais du quai l'écoute et vous répond ici.`
      : renderReplyText(intent, state.territories);

  if (!transmit) {
    await dispatch(
      {
        type: "send_channel_message",
        channel: message.channel,
        channelAddress: message.channelAddress,
        body: replyText,
        sentAt: new Date().toISOString()
      },
      `whatsapp:${message.externalMessageId}:reply`
    );
    return { replyText, transmitted: true };
  }

  const adapter = getChannelAdapter(message.channel);
  try {
    await adapter.sendText(message.channelAddress, replyText);
    await dispatch(
      {
        type: "send_channel_message",
        channel: message.channel,
        channelAddress: message.channelAddress,
        body: replyText,
        sentAt: new Date().toISOString()
      },
      `whatsapp:${message.externalMessageId}:reply`
    );
    return { replyText, transmitted: true };
  } catch (sendError) {
    console.error(`[webhook whatsapp] envoi de réponse échoué : ${(sendError as Error).message}`);
    await dispatch(
      { type: "record_operational_failure", channel: message.channel, channelAddress: message.channelAddress, reason: (sendError as Error).message },
      `whatsapp:${message.externalMessageId}:reply-failure`
    );
    return { replyText, transmitted: false };
  }
}

async function menuText(key: ReturnType<typeof matchMenuKeyword> & string, state: ProductState, conversation: ProductState["conversations"][number]) {
  const actor = conversation.actorId ? state.actors.find((a) => a.id === conversation.actorId) : undefined;
  const mine = state.terrainInteractions.filter((i) => i.conversationId === conversation.id && i.interpretation?.subject !== MENU_SUBJECT);
  const last = [...mine].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)).find((i) => ["signal", "observation", "besoin"].includes(i.intent));
  const follow = last ? followItem(state, { type: "interaction", id: last.id }) : null;
  const step = follow ? (follow.terrain.label.startsWith("Réglé") ? follow.terrain.label : follow.etat.done ? follow.etat.label : follow.coordination.label) : "";
  let services: Array<{ title: string; statusLabel: string; reference: string }> = [];
  try {
    const digits = conversation.channelAddress.slice(-9);
    services = (await listServiceOrders({ includeReal: true }))
      .filter((o) => o.phone.replace(/\D/g, "").endsWith(digits))
      .map((o) => ({ title: serviceDef(o.service)?.title ?? o.service, statusLabel: SERVICE_STATUS_LABELS[o.status], reference: o.reference }));
  } catch {
    services = [];
  }
  return menuReply(key, { name: actor?.name, report: follow ? { title: follow.title.replace(/\.$/, ""), step } : null, services, dispositifs: DISPOSITIFS.map((d) => d.title) });
}
