import "server-only";

import { dispatch, getState } from "@/server/repository";
import { canRole } from "@/server/permissions";
import { processInboundWhatsappMessage } from "@/server/whatsapp-inbound";
import type { Session } from "@/server/session";
import type { Infrastructure, Command, DecisionType, Priority, QuaiDeclarationKind, QuaiQuantityBand, Signal } from "@/domain/types";

// Actions de la Coordination, opéré par l'équipe Mbàmbulaan. Chaque action passe par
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
  ["formation", "formation"],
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
export async function openSituationFromInteraction(session: Session, interactionId: string, priority: Priority, territoryOverride?: string) {
  const state = await getState();
  const interaction = state.terrainInteractions.find((i) => i.id === interactionId);
  if (!interaction) throw new ActionError("Message introuvable.");
  if (state.signals.some((s) => s.sourceRef?.objectType === "terrain_interaction" && s.sourceRef.objectId === interactionId)) {
    throw new ActionError("Une situation est déjà ouverte pour ce message.");
  }
  const territoryId = interaction.territoryId ?? interaction.interpretation?.territoryId ?? (state.territories.some((tr) => tr.id === territoryOverride) ? territoryOverride : undefined);
  if (!territoryId) throw new ActionError("Choisissez le quai concerné.");
  const subject = interaction.interpretation?.subject ?? "";
  const category = SUBJECT_CATEGORY.find(([key]) => subject.includes(key))?.[1] ?? "autre";
  // Quand le message n'a pas été compris, on garde les mots de la personne
  // plutôt qu'un libellé technique : c'est ce titre qu'elle recevra.
  const understood = interaction.interpretation?.summary;
  const technical = !understood || /conversationnel|ambigu|aucune intention|non class/i.test(understood);
  const raw = interaction.rawContent.trim();
  const summary = technical ? (raw.length > 90 ? `${raw.slice(0, 87).trimEnd()}…` : raw) : understood;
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
  await informMessageAuthors(session, situationId, result.trim());
}

// La boucle est fermée : quand le signal est venu d'un message, l'acteur
// reçoit l'issue sur le même canal. Les autres canaux (appel, relais, poste
// de quai, site) apparaissent dans la Coordination, à prévenir par l'équipe.
async function informMessageAuthors(session: Session, situationId: string, result: string) {
  const state = await getState();
  const situation = state.situations.find((x) => x.id === situationId);
  if (!situation) return;
  const addresses = new Set<string>();
  for (const signalId of situation.signalIds) {
    const signal = state.signals.find((sg) => sg.id === signalId);
    const ref = signal?.sourceRef;
    if (!ref || ref.objectType !== "terrain_interaction") continue;
    const interaction = state.terrainInteractions.find((i) => i.id === ref.objectId);
    const conversation = state.conversations.find((c) => c.id === interaction?.conversationId) ?? (interaction?.actorId ? state.conversations.find((c) => c.actorId === interaction.actorId) : undefined);
    if (conversation) addresses.add(conversation.channelAddress);
  }
  for (const address of addresses) {
    await dispatch(
      {
        type: "send_channel_message",
        channel: "whatsapp",
        channelAddress: address,
        body: `✅ C'est réglé : ${situation.title}.\n${result}\n\nMerci de nous avoir écrit. Le Guichet reste ouvert si besoin.`,
        sentAt: new Date().toISOString()
      },
      `pf-action:inform:${situationId}:${address}`
    );
  }
  if (addresses.size) {
    await dispatch({ type: "inform_actor", actorId: session.actorId, situationId, channel: "message" }, `pf-action:inform_actor:${situationId}:message`);
  }
}

// Prévient par message les personnes à l'origine d'une situation (quand le
// signal est venu d'un message) : une étape importante, comme une décision
// de l'État, redescend jusqu'au quai.
export async function notifyMessageAuthors(situationId: string, body: string, key: string) {
  const state = await getState();
  const situation = state.situations.find((x) => x.id === situationId);
  if (!situation) return 0;
  const addresses = new Set<string>();
  for (const signalId of situation.signalIds) {
    const ref = state.signals.find((sg) => sg.id === signalId)?.sourceRef;
    if (!ref || ref.objectType !== "terrain_interaction") continue;
    const interaction = state.terrainInteractions.find((i) => i.id === ref.objectId);
    const conversation = state.conversations.find((c) => c.id === interaction?.conversationId) ?? (interaction?.actorId ? state.conversations.find((c) => c.actorId === interaction.actorId) : undefined);
    if (conversation) addresses.add(conversation.channelAddress);
  }
  for (const address of addresses) {
    await dispatch({ type: "send_channel_message", channel: "whatsapp", channelAddress: address, body, sentAt: new Date().toISOString() }, `pf-action:notify:${key}:${address}`);
  }
  return addresses.size;
}

export async function markActorInformed(session: Session, situationId: string, channel: string) {
  if (!HUB_ROLES.has(session.role)) throw new ActionError("Votre rôle ne permet pas cette action.");
  await dispatch({ type: "inform_actor", actorId: session.actorId, situationId, channel: channel || "appel" }, `pf-action:inform_actor:${situationId}:${crypto.randomUUID()}`);
}

export async function recordDecision(session: Session, situationId: string, decisionType: DecisionType, rationale: string) {
  if (!rationale.trim()) throw new ActionError("Expliquez la décision en une phrase.");
  await run(session, { type: "create_decision", situationId, actorId: session.actorId, decisionType, rationale: rationale.trim() });
}

// ---------- Déclarations du relais (chiffres du jour, par quai) ----------
export async function recordQuaiDeclaration(
  session: Session,
  territoryId: string,
  declaration: { kind: QuaiDeclarationKind; pirogues?: number; speciesIds?: string[]; quantityBand?: QuaiQuantityBand; priceFcfaKg?: number; people?: number; topic?: string },
  channel: "whatsapp" | "guichet"
) {
  await run(session, { type: "record_quai_declaration", actorId: session.actorId, territoryId, channel, ...declaration });
}

export async function verifyQuaiDeclaration(session: Session, declarationId: string) {
  await run(session, { type: "verify_quai_declaration", actorId: session.actorId, declarationId });
}

// ---------- Registre des infrastructures (réel) ----------
const HUB_ROLES = new Set(["administrateur", "coordinateur", "operateur"]);
const INFRA_KINDS = new Set(["fabrique_glace", "chambre_froide", "quai", "marche", "balance", "transport", "transformation"]);
const INFRA_STATUSES = new Set(["operationnelle", "fragile", "indisponible"]);

export async function registerInfrastructure(
  session: Session,
  input: { territoryId: string; name: string; kind: string; status: string; theoreticalCapacity?: number; availableCapacity?: number; unit?: string }
) {
  if (!HUB_ROLES.has(session.role)) throw new ActionError("Votre rôle ne permet pas cette action.");
  if (!INFRA_KINDS.has(input.kind)) throw new ActionError("Choisissez un type d'équipement.");
  if (!INFRA_STATUSES.has(input.status)) throw new ActionError("Choisissez un état.");
  if (!input.name.trim()) throw new ActionError("Donnez un nom à l'équipement.");
  const id = `infra-${crypto.randomUUID().slice(0, 8)}`;
  await dispatch(
    {
      type: "register_infrastructure",
      actorId: session.actorId,
      infrastructureId: id,
      territoryId: input.territoryId,
      name: input.name,
      kind: input.kind as Infrastructure["type"],
      status: input.status as Infrastructure["status"],
      theoreticalCapacity: input.theoreticalCapacity,
      availableCapacity: input.availableCapacity,
      unit: input.unit
    },
    `pf-action:register_infrastructure:${id}`
  );
  return id;
}

export async function updateInfrastructure(session: Session, input: { infrastructureId: string; status: string; availableCapacity?: number; note?: string }) {
  if (!HUB_ROLES.has(session.role)) throw new ActionError("Votre rôle ne permet pas cette action.");
  if (!INFRA_STATUSES.has(input.status)) throw new ActionError("Choisissez un état.");
  await dispatch(
    { type: "update_infrastructure_status", actorId: session.actorId, infrastructureId: input.infrastructureId, status: input.status as Infrastructure["status"], availableCapacity: input.availableCapacity, note: input.note },
    `pf-action:update_infrastructure_status:${crypto.randomUUID()}`
  );
}

// ---------- Du projet au programme ----------
export async function launchProgrammeFromProject(session: Session, projectId: string) {
  if (session.role !== "administrateur" && session.role !== "institution") throw new ActionError("Seuls l'État et l'administration lancent un programme.");
  const state = await getState();
  const { projectPortfolio } = await import("@/domain/plateforme");
  const project = projectPortfolio(state).find((p) => p.id === projectId);
  if (!project) throw new ActionError("Projet introuvable.");
  const territoryIds = state.territories.filter((t) => project.territories.includes(t.name)).map((t) => t.id);
  await dispatch(
    {
      type: "launch_programme_from_project",
      actorId: session.actorId,
      projectId,
      title: project.title,
      objective: `${project.tomorrow} Point de départ : ${project.today}`,
      territoryIds
    },
    `pf-action:launch_programme:${projectId}`
  );
}

// ---------- Le Guichet : trois gestes simples ----------
// Chaque geste s'appuie sur les commandes du domaine déjà en place : rien
// n'est écrit directement, et chaque étape reste tracée dans l'historique.

type GuichetTarget = { kind: "message" | "signal" | "situation"; id: string };

export function parseGuichetKey(key: string): GuichetTarget {
  const [kind, ...rest] = key.split(":");
  const id = rest.join(":");
  if ((kind !== "message" && kind !== "signal" && kind !== "situation") || !id) throw new ActionError("Élément inconnu.");
  return { kind, id };
}

// Une remontée sans situation en reçoit une, pour être suivie.
async function ensureSituation(session: Session, target: GuichetTarget, territoryId?: string): Promise<string> {
  if (target.kind === "situation") return target.id;
  const before = await getState();
  const existing = target.kind === "message"
    ? before.signals.find((s) => s.sourceRef?.objectType === "terrain_interaction" && s.sourceRef.objectId === target.id)
    : before.signals.find((s) => s.id === target.id);
  const already = existing ? before.situations.find((sit) => sit.signalIds.includes(existing.id)) : undefined;
  if (already) return already.id;
  if (target.kind === "message") await openSituationFromInteraction(session, target.id, "moyenne", territoryId);
  else await openSituationFromSignal(session, target.id, "moyenne");
  const after = await getState();
  const signal = target.kind === "message"
    ? after.signals.find((s) => s.sourceRef?.objectType === "terrain_interaction" && s.sourceRef.objectId === target.id)
    : after.signals.find((s) => s.id === target.id);
  const situation = signal ? after.situations.find((sit) => sit.signalIds.includes(signal.id)) : undefined;
  if (!situation) throw new ActionError("La situation n'a pas pu être ouverte.");
  return situation.id;
}

// Répondre : un message à la personne, sur le canal par lequel elle a écrit.
export async function guichetReply(session: Session, key: string, message: string) {
  if (!HUB_ROLES.has(session.role)) throw new ActionError("Votre rôle ne permet pas cette action.");
  const text = message.trim();
  if (!text) throw new ActionError("Écrivez la réponse.");
  if (text.length > 1000) throw new ActionError("La réponse est trop longue (1 000 caractères au plus).");
  const target = parseGuichetKey(key);
  // Un vocal, une photo ou un fichier du relais arrivent tels quels ; un texte
  // dit qui répond.
  const body = /^(🎤|📷|📎) /u.test(text) ? text : `💬 Le relais du quai vous répond :\n« ${text} »`;
  if (target.kind === "situation") {
    const sent = await notifyMessageAuthors(target.id, body, `reply:${crypto.randomUUID()}`);
    if (!sent) throw new ActionError("Cette personne n'a pas écrit par WhatsApp : répondez-lui par appel.");
    return sent;
  }
  if (target.kind !== "message") throw new ActionError("Cette remontée n'a pas de numéro WhatsApp : répondez par appel.");
  const state = await getState();
  const interaction = state.terrainInteractions.find((i) => i.id === target.id);
  const conversation = interaction ? state.conversations.find((c) => c.id === interaction.conversationId) : undefined;
  if (!conversation) throw new ActionError("Conversation introuvable.");
  await dispatch({ type: "send_channel_message", channel: "whatsapp", channelAddress: conversation.channelAddress, body, sentAt: new Date().toISOString() }, `pf-action:reply:${target.id}:${crypto.randomUUID()}`);
  return 1;
}

// Transmettre : à l'État, qui la voit en tête de ses décisions.
export async function guichetTransmit(session: Session, key: string, rationale: string, territoryId?: string) {
  if (!rationale.trim()) throw new ActionError("Dites en une phrase pourquoi l'État doit décider.");
  const situationId = await ensureSituation(session, parseGuichetKey(key), territoryId);
  await recordDecision(session, situationId, "escalader", rationale);
  // La personne sait où en est son message : rien ne se perd.
  await notifyMessageAuthors(situationId, "🏛️ Votre message est transmis aux services de l'État. Le relais du quai vous tient au courant ici.", `transmit:${situationId}`);
  return situationId;
}

// Régler : on note le résultat. Les étapes intermédiaires sont franchies
// d'un coup (et tracées) ; la personne est prévenue sur WhatsApp si elle a
// écrit ainsi, sinon on note comment elle l'a été.
const SETTLE_PATH: Record<string, string> = { recue: "qualify", qualification: "prioritize", priorisee: "coordinate", coordination: "start_intervention", attente: "resume" };

export async function guichetSettle(session: Session, key: string, result: string, informedBy: string, territoryId?: string) {
  if (!HUB_ROLES.has(session.role)) throw new ActionError("Votre rôle ne permet pas cette action.");
  if (!result.trim()) throw new ActionError("Décrivez le résultat en une phrase.");
  const situationId = await ensureSituation(session, parseGuichetKey(key), territoryId);
  for (let i = 0; i < 6; i += 1) {
    const situation = (await getState()).situations.find((s) => s.id === situationId);
    if (!situation) throw new ActionError("Situation introuvable.");
    if (situation.status === "intervention") break;
    if (situation.status === "resultat" || situation.status === "reglee") throw new ActionError("Cette situation est déjà réglée.");
    const step = SETTLE_PATH[situation.status];
    if (!step) throw new ActionError("Cette situation ne peut pas être réglée ici : ouvrez sa fiche.");
    await situationStep(session, situationId, step);
  }
  await situationResult(session, situationId, result, "");
  const after = (await getState()).situations.find((s) => s.id === situationId);
  const informed = after?.history.some((h) => h.label === "inform_actor") ?? false;
  if (!informed && (informedBy === "appel" || informedBy === "visite" || informedBy === "relais")) {
    await markActorInformed(session, situationId, informedBy);
  }
  return situationId;
}

// Le bouton « Aide » du Guichet : la personne qui n'y arrive pas prévient
// l'équipe Mbàmbulaan, qui la rappelle. La demande arrive en tête du Guichet.
export async function guichetHelp(session: Session, territoryId: string, message: string) {
  const state = await getState();
  const territory = state.territories.find((t) => t.id === territoryId);
  if (!territory) throw new ActionError("Choisissez d'abord votre quai.");
  const actor = state.actors.find((a) => a.id === session.actorId);
  await captureSignal(session, {
    channel: "terrain",
    territoryId,
    category: "autre",
    title: `Demande d'aide au Guichet de ${territory.name}`,
    description: `${actor?.name ?? "Une personne du Guichet"} demande de l'aide à l'équipe Mbàmbulaan.${message.trim() ? ` Message : « ${message.trim().slice(0, 300)} »` : ""} À rappeler.`,
    source: "Bouton Aide du Guichet",
    openSituation: false,
    priority: "haute"
  });
}
