// Données « en direct » de la Coordination : flux entrant, besoins/offres terrain,
// mises en relation et coordinations. Fonctions pures, sans données
// inventées : tout vient des messages réellement traités par le pipeline
// WhatsApp et des signaux enregistrés.

import { businessInteractions, signalChannelLabels, signalCategoryLabels, territoryName } from "./plateforme";
import { terrainMatchCategoryLabels, type ProductState } from "./types";

export interface FeedItem {
  id: string;
  at: string;
  channel: string;
  kind: string;
  title: string;
  detail: string;
  territory: string;
  territoryId?: string;
  actor: string;
  live: boolean;
  status: string;
  // Ce que la Coordination peut en faire : ouvrir une situation suivie (si ce n'est
  // pas déjà fait), ou la retrouver.
  openable?: { kind: "signal" | "interaction"; id: string };
  situationId?: string;
  // La fiche « à traiter » de la Coordination pour cet élément (toujours
  // présente) : c'est là que se prennent les décisions sur ce qui arrive.
  href: string;
}

// Adresse de la fiche « à traiter » d'un message (i) ou d'un signal (s).
export function receivedHref(kind: "interaction" | "signal", id: string) {
  return `/espace/hub/recu/${kind === "interaction" ? "i" : "s"}~${encodeURIComponent(id)}`;
}

const INTENT_LABELS: Record<string, string> = {
  besoin: "Besoin",
  capacite: "Offre",
  signal: "Signalement",
  observation: "Observation",
  non_classifie: "À préciser"
};

export function liveFeed(state: ProductState, limit = 25, territoryId?: string): FeedItem[] {
  const actorName = (id?: string) => (id ? state.actors.find((a) => a.id === id)?.name : undefined) ?? "Contact non identifié";
  const signalFromInteraction = new Map(
    state.signals
      .filter((sig) => sig.sourceRef?.objectType === "terrain_interaction")
      .map((sig) => [(sig.sourceRef as { objectId: string }).objectId, sig.id])
  );
  const situationOfSignal = (signalId?: string) => (signalId ? state.situations.find((sit) => sit.signalIds.includes(signalId))?.id : undefined);
  const fromWhatsapp: FeedItem[] = businessInteractions(state).map((item) => ({
    id: item.id,
    at: item.receivedAt,
    channel: signalChannelLabels[item.channel] ?? item.channel,
    kind: INTENT_LABELS[item.intent] ?? item.intent,
    title: item.interpretation?.summary ? capitalize(item.interpretation.summary).replace(/\.$/, "") : item.rawContent,
    detail: `« ${item.rawContent} »`,
    territory: territoryName(state, item.territoryId ?? item.interpretation?.territoryId),
    territoryId: item.territoryId ?? item.interpretation?.territoryId,
    actor: actorName(item.actorId),
    live: true,
    status: item.processingStatus,
    situationId: situationOfSignal(signalFromInteraction.get(item.id)),
    // Tout message sans situation peut en ouvrir une : par lui-même, ou par
    // le signal que le pipeline en a déjà tiré.
    openable: situationOfSignal(signalFromInteraction.get(item.id))
      ? undefined
      : signalFromInteraction.has(item.id)
        ? { kind: "signal" as const, id: signalFromInteraction.get(item.id) as string }
        : { kind: "interaction" as const, id: item.id },
    href: receivedHref("interaction", item.id)
  }));
  const shownInteractions = new Set(fromWhatsapp.map((item) => item.id));
  const fromSignals: FeedItem[] = state.signals.map((signal) => ({
    id: signal.id,
    at: signal.createdAt,
    channel: signalChannelLabels[signal.channel] ?? signal.channel,
    kind: signalCategoryLabels[signal.category] ?? signal.category,
    title: signal.title,
    detail: signal.source,
    territory: territoryName(state, signal.territoryId),
    territoryId: signal.territoryId,
    actor: actorName(signal.actorId),
    live: false,
    status: signal.disposition ?? "",
    situationId: situationOfSignal(signal.id),
    openable: !situationOfSignal(signal.id) ? { kind: "signal" as const, id: signal.id } : undefined,
    href: receivedHref("signal", signal.id)
  }))
    // Un signal tiré d'un message déjà listé ne s'affiche pas deux fois.
    .filter((item) => {
      const ref = state.signals.find((sg) => sg.id === item.id)?.sourceRef;
      return !(ref?.objectType === "terrain_interaction" && shownInteractions.has(ref.objectId));
    });
  return [...fromWhatsapp, ...fromSignals]
    .filter((item) => !territoryId || item.territoryId === territoryId)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit);
}

export interface RelationView {
  id: string;
  status: string;
  priority: string;
  category: string;
  territory: string;
  need: { actor: string; subject: string; window?: string; quantity?: string };
  offer: { actor: string; subject: string; window?: string; quantity?: string };
  reasons: string[];
  warnings: string[];
  coordination?: { status: string; requester?: string; provider?: string };
  createdAt: string;
}

export function relationViews(state: ProductState): RelationView[] {
  const actorName = (id?: string) => (id ? state.actors.find((a) => a.id === id)?.name : undefined) ?? "Acteur";
  return state.terrainMatches
    .map((match): RelationView | null => {
      const need = state.terrainNeeds.find((n) => n.id === match.needId);
      const offer = state.terrainCapacities.find((c) => c.id === match.capacityId);
      const coordination = state.terrainCoordinations.find((c) => c.matchId === match.id);
      if (!need || !offer) return null;
      // Une proposition dont le besoin ou l'offre a déjà été servi ailleurs
      // n'est plus actionnable : on ne la montre pas (sinon « Mettre en
      // relation » échouerait avec « Ce besoin n'est plus actif »).
      if (match.status === "propose" && !coordination && (need.status !== "active" || offer.status !== "active")) return null;
      const qty = (q?: number, unit?: string) => (q !== undefined ? `${q} ${unit ?? ""}`.trim() : undefined);
      return {
        id: match.id,
        status: match.status,
        priority: match.priority,
        category: terrainMatchCategoryLabels[need.category],
        territory: territoryName(state, need.territoryId),
        need: { actor: actorName(need.actorId), subject: need.subject ?? terrainMatchCategoryLabels[need.category], window: need.requiredTimeWindow, quantity: qty(need.quantity, need.unit) },
        offer: { actor: actorName(offer.actorId), subject: offer.subject ?? terrainMatchCategoryLabels[offer.category], window: offer.availabilityWindow, quantity: qty(offer.quantity, offer.unit) },
        reasons: match.reasons,
        warnings: match.warnings,
        coordination: coordination
          ? { status: coordination.status, requester: coordination.requesterResponse, provider: coordination.providerResponse }
          : undefined,
        createdAt: match.createdAt
      };
    })
    .filter((x): x is RelationView => x !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function hubCounts(state: ProductState) {
  return {
    messages: state.terrainInteractions.length,
    voices: state.terrainInteractions.filter((i) => i.intent !== "non_classifie").length + state.signals.filter((sg) => sg.sourceRef?.objectType !== "terrain_interaction").length,
    openSituations: state.situations.filter((sit) => sit.status !== "reglee" && sit.status !== "resultat").length,
    contacts: state.conversations.filter((c) => c.onboardingStage === "complet").length,
    needs: state.terrainNeeds.filter((n) => n.status === "active").length,
    offers: state.terrainCapacities.filter((c) => c.status === "active").length,
    toProcess: state.terrainMatches.filter((m) => m.status === "propose" && !state.terrainCoordinations.some((c) => c.matchId === m.id)
      && state.terrainNeeds.some((n) => n.id === m.needId && n.status === "active")
      && state.terrainCapacities.some((c) => c.id === m.capacityId && c.status === "active")).length,
    coordinations: state.terrainCoordinations.length,
    toReview: state.terrainInteractions.filter((i) => i.interpretation?.needsHumanReview).length
  };
}

export function hubLive(state: ProductState) {
  return {
    feed: liveFeed(state),
    relations: relationViews(state),
    counts: hubCounts(state),
    needs: state.terrainNeeds
      .filter((n) => n.status === "active")
      .map((n) => ({ id: n.id, subject: n.subject ?? terrainMatchCategoryLabels[n.category], territory: territoryName(state, n.territoryId), actor: state.actors.find((a) => a.id === n.actorId)?.name ?? "Acteur", createdAt: n.createdAt })),
    offers: state.terrainCapacities
      .filter((c) => c.status === "active")
      .map((c) => ({ id: c.id, subject: c.subject ?? terrainMatchCategoryLabels[c.category], territory: territoryName(state, c.territoryId), actor: state.actors.find((a) => a.id === c.actorId)?.name ?? "Acteur", createdAt: c.createdAt }))
  };
}

export type HubLive = ReturnType<typeof hubLive>;

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
