import "server-only";

import { dispatch, getState } from "@/server/repository";
import { canRole } from "@/server/permissions";
import { processInboundWhatsappMessage } from "@/server/whatsapp-inbound";
import type { Session } from "@/server/session";
import type { Command, DecisionType, Priority, Signal } from "@/domain/types";

// Actions du Hub, opéré par l'équipe Mbàmbulaan. Chaque action passe par
// une commande du domaine (dispatch) et par le même contrôle de rôle que le
// reste du produit (canRole) : aucune écriture directe dans l'état.

export class ActionError extends Error {}

async function run(session: Session, command: Command, key = crypto.randomUUID()) {
  if (session.role !== "administrateur" && !canRole(session.role, command.type)) {
    throw new ActionError("Votre rôle ne permet pas cette action.");
  }
  return dispatch(command, `pf-action:${command.type}:${key}`);
}

const ROLE_CHOICE: Record<string, string> = { capitaine: "1", mareyeur: "2", transformateur: "3", prestataire: "4", autre: "5" };

// Message WhatsApp reçu par l'équipe (sur son téléphone, lors d'un appel
// retranscrit, etc.) et saisi au nom de l'acteur : il entre dans le même
// pipeline que la ligne WhatsApp. Si le numéro n'est pas encore inscrit,
// l'inscription se fait avec les informations saisies.
export async function captureWhatsapp(
  session: Session,
  input: { phone: string; name: string; role: string; territoryId: string; message: string }
) {
  if (session.role !== "administrateur" && session.role !== "coordinateur" && session.role !== "operateur") {
    throw new ActionError("Votre rôle ne permet pas cette action.");
  }
  const phone = input.phone.replace(/[^\d]/g, "");
  if (!/^\d{9,15}$/.test(phone)) throw new ActionError("Numéro de téléphone invalide.");
  const state = await getState();
  const territory = state.territories.find((t) => t.id === input.territoryId);
  if (!territory) throw new ActionError("Choisissez un territoire.");
  if (!input.message.trim()) throw new ActionError("Le message est vide.");

  const send = (text: string) =>
    processInboundWhatsappMessage(
      { channel: "whatsapp", channelAddress: phone, messageType: "texte", rawContent: text, externalMessageId: `pf-capture:${crypto.randomUUID()}`, occurredAt: new Date().toISOString() },
      false
    );

  const stageOf = async () => (await getState()).conversations.find((c) => c.channel === "whatsapp" && c.channelAddress === phone)?.onboardingStage;
  let stage = await stageOf();
  let guard = 0;
  while (stage !== "complet" && guard < 5) {
    if (!input.name.trim()) throw new ActionError("Ce numéro n'est pas encore inscrit : indiquez le prénom de l'acteur.");
    const answer =
      !stage || stage === "non_demarre" ? "Bonjour" :
      stage === "prenom_demande" ? input.name.trim() :
      stage === "role_demande" ? ROLE_CHOICE[input.role] ?? "5" :
      territory.name;
    await send(answer);
    stage = await stageOf();
    guard += 1;
  }
  await send(input.message.trim());
}

export async function captureSignal(
  session: Session,
  input: { channel: Signal["channel"]; territoryId: string; category: Signal["category"]; title: string; description: string; source: string; openSituation: boolean; priority?: Priority; sourceRef?: Signal["sourceRef"] }
) {
  const title = input.title.trim();
  if (!title) throw new ActionError("Donnez un titre au signal.");
  const before = await getState();
  if (!before.territories.some((t) => t.id === input.territoryId)) throw new ActionError("Choisissez un territoire.");
  const known = new Set(before.signals.map((s) => s.id));
  const after = await run(session, {
    type: "create_signal",
    actorId: session.actorId,
    territoryId: input.territoryId,
    title,
    description: input.description.trim() || title,
    channel: input.channel,
    category: input.category,
    sourceRef: input.sourceRef
  });
  const created = after.signals.find((s) => !known.has(s.id));
  if (created && input.openSituation) await openSituationFromSignal(session, created.id, input.priority ?? "moyenne");
  return created?.id;
}

export async function openSituationFromSignal(session: Session, signalId: string, priority: Priority) {
  await run(session, { type: "promote_signal_to_situation", actorId: session.actorId, signalId, priority }, signalId);
}

const SUBJECT_CATEGORY: Array<[string, Signal["category"]]> = [
  ["sécurité", "securite"],
  ["houle", "infrastructure"],
  ["érosion", "infrastructure"],
  ["machine", "infrastructure"],
  ["froid", "infrastructure"],
  ["glace", "infrastructure"],
  ["moteur", "production"],
  ["filets", "production"],
  ["carburant", "production"],
  ["pollution", "qualite"],
  ["assainissement", "qualite"],
  ["prix", "marche"],
  ["acheteur", "marche"],
  ["transport", "marche"]
];

// Un message WhatsApp qui signale un problème devient un signal structuré
// puis une situation suivie : la trace garde le message d'origine.
export async function openSituationFromInteraction(session: Session, interactionId: string, priority: Priority) {
  const state = await getState();
  const interaction = state.terrainInteractions.find((i) => i.id === interactionId);
  if (!interaction) throw new ActionError("Message introuvable.");
  if (state.signals.some((s) => s.sourceRef?.objectType === "terrain_interaction" && s.sourceRef.objectId === interactionId)) {
    throw new ActionError("Une situation est déjà ouverte pour ce message.");
  }
  const territoryId = interaction.territoryId ?? interaction.interpretation?.territoryId;
  if (!territoryId) throw new ActionError("Le territoire de ce message n'est pas connu.");
  const subject = interaction.interpretation?.subject ?? "";
  const category = SUBJECT_CATEGORY.find(([key]) => subject.includes(key))?.[1] ?? "autre";
  const summary = interaction.interpretation?.summary ?? interaction.rawContent;
  const actor = state.actors.find((a) => a.id === interaction.actorId);
  await captureSignal(session, {
    channel: "whatsapp_structure",
    territoryId,
    category,
    title: summary.charAt(0).toUpperCase() + summary.slice(1).replace(/\.$/, ""),
    description: `Message WhatsApp${actor ? ` de ${actor.name}` : ""} : « ${interaction.rawContent} »`,
    source: "WhatsApp",
    openSituation: true,
    priority,
    sourceRef: { objectType: "terrain_interaction", objectId: interaction.id }
  });
}

const STEPS = new Set(["qualify", "prioritize", "coordinate", "start_intervention", "resume", "close"]);

export async function situationStep(session: Session, situationId: string, action: string) {
  if (!STEPS.has(action)) throw new ActionError("Étape inconnue.");
  await run(session, { type: action, situationId, actorId: session.actorId } as Command, `${situationId}:${action}:${Date.now()}`);
}

export async function situationWait(session: Session, situationId: string, reason: string) {
  if (!reason.trim()) throw new ActionError("Indiquez ce qui est attendu.");
  await run(session, { type: "wait", situationId, actorId: session.actorId, reason: reason.trim() });
}

export async function situationResult(session: Session, situationId: string, result: string, confirmation: string) {
  if (!result.trim()) throw new ActionError("Décrivez le résultat obtenu.");
  await run(session, { type: "record_result", situationId, actorId: session.actorId, result: result.trim(), confirmation: confirmation.trim() || "Confirmation à recueillir" });
}

export async function recordDecision(session: Session, situationId: string, decisionType: DecisionType, rationale: string) {
  if (!rationale.trim()) throw new ActionError("Expliquez la décision en une phrase.");
  await run(session, { type: "create_decision", situationId, actorId: session.actorId, decisionType, rationale: rationale.trim() });
}
