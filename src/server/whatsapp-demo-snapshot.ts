import "server-only";

import { requireSession } from "@/server/session";
import type { getState } from "@/server/repository";
import { followItem } from "@/domain/suivi";

// Partagé entre les deux routes du simulateur de démonstration
// (src/app/api/demo/whatsapp-simulate) : la garde d'accès et la
// projection de lecture doivent rester identiques entre l'envoi d'un
// message simulé et le rafraîchissement des candidats de mise en
// relation, sinon les deux endpoints pourraient silencieusement diverger.
export async function requireAdmin() {
  const session = await requireSession();
  if (session.role !== "administrateur") throw new Error("Accès réservé à l'administration.");
  return session;
}

export function snapshotForAddress(state: Awaited<ReturnType<typeof getState>>, channelAddress: string) {
  const conversation = state.conversations.find((item) => item.channel === "whatsapp" && item.channelAddress === channelAddress);
  const actor = conversation?.actorId ? state.actors.find((item) => item.id === conversation.actorId) : undefined;
  const interactions = conversation
    ? state.terrainInteractions.filter((item) => item.conversationId === conversation.id)
    : [];
  const interactionIds = new Set(interactions.map((item) => item.id));
  const needs = state.terrainNeeds.filter((item) => interactionIds.has(item.sourceInteractionId));
  const capacities = state.terrainCapacities.filter((item) => interactionIds.has(item.sourceInteractionId));
  const needIds = new Set(needs.map((item) => item.id));
  const capacityIds = new Set(capacities.map((item) => item.id));
  const matches = state.terrainMatches.filter((item) => needIds.has(item.needId) || capacityIds.has(item.capacityId));
  const matchIds = new Set(matches.map((item) => item.id));
  const coordinations = state.terrainCoordinations.filter((item) => matchIds.has(item.matchId));

  // La suite du dernier signalement envoyé depuis ce téléphone, niveau par
  // niveau (Coordination, État, retour au quai).
  const lastReport = [...interactions].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)).find((item) => ["signal", "observation", "non_classifie"].includes(item.intent));
  const report = lastReport ? followItem(state, { type: "interaction", id: lastReport.id }) : null;

  return {
    report: report ? { title: report.title, terrain: report.terrain, coordination: report.coordination, etat: report.etat } : null,
    conversation: conversation
      ? {
          id: conversation.id,
          onboardingStage: conversation.onboardingStage,
          optedOut: conversation.optedOut ?? false,
          messages: conversation.messages
        }
      : null,
    actor: actor ? { id: actor.id, name: actor.name, role: actor.role } : null,
    interactions: interactions
      .sort((a, b) => a.receivedAt.localeCompare(b.receivedAt))
      .map((item) => ({
        id: item.id,
        rawContent: item.rawContent,
        processingStatus: item.processingStatus,
        intent: item.intent,
        summary: item.interpretation?.summary,
        subject: item.interpretation?.subject,
        confidence: item.interpretation?.confidence,
        needsHumanReview: item.interpretation?.needsHumanReview ?? false
      })),
    needs: needs.map((item) => ({ id: item.id, category: item.category, subject: item.subject, status: item.status })),
    capacities: capacities.map((item) => ({ id: item.id, category: item.category, subject: item.subject, status: item.status })),
    matches: matches.map((item) => ({ id: item.id, status: item.status, priority: item.priority, reasons: item.reasons, warnings: item.warnings })),
    coordinations: coordinations.map((item) => ({
      id: item.id,
      status: item.status,
      requesterResponse: item.requesterResponse,
      providerResponse: item.providerResponse
    }))
  };
}
