import { terrainNeedStatusLabels, type ProductState } from "./types";
import { situationStatusLabels } from "./plateforme";
import { receivedHref } from "./plateforme-live";

// « Mon suivi » : retrouver où en est ce que l'on a saisi, niveau par
// niveau (Terrain → Coordination → État). Purement en lecture : aucune
// donnée n'est créée, on suit seulement les liens existants
// (message → signal via sourceRef, signal → situation via signalIds,
// situation → décisions).

export type FollowRef = { type: "interaction" | "signal"; id: string };

export interface FollowStep {
  done: boolean;
  label: string;
  href?: string;
}

export interface FollowItem {
  ref: FollowRef;
  found: boolean;
  title: string;
  terrain: FollowStep;
  coordination: FollowStep;
  etat: FollowStep;
}

// Les décisions prises depuis l'espace État portent ce préfixe.
export const STATE_DECISION_PREFIX = "Décision de l'État : ";

const TRAINING: Pick<FollowItem, "coordination" | "etat"> = {
  coordination: { done: true, label: "Besoin de formation regroupé par thème", href: "/espace/hub/formation" },
  etat: { done: true, label: "Compté dans les capacités à renforcer", href: "/espace/etat/capacites" }
};

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function fromSignal(state: ProductState, signalId: string, terrain: FollowStep, fallbackTitle: string, fiche: string): Omit<FollowItem, "ref"> {
  const signal = state.signals.find((s) => s.id === signalId);
  const situation = state.situations.find((s) => s.signalIds.includes(signalId));
  const title = situation?.title ?? signal?.title ?? fallbackTitle;
  if (!situation && signal?.category === "formation") return { found: true, title, terrain, ...TRAINING };
  if (!situation) {
    return {
      found: true,
      title,
      terrain,
      coordination: { done: false, label: "Reçu par la Coordination · à traiter", href: fiche },
      etat: { done: false, label: "Visible par l'État une fois la situation ouverte" }
    };
  }
  const status = situationStatusLabels[situation.status] ?? situation.status;
  const decisions = state.decisions.filter((d) => d.situationId === situation.id);
  const escalated = decisions.some((d) => d.type === "escalader");
  const stateDecided = decisions.some((d) => d.rationale.startsWith(STATE_DECISION_PREFIX));
  const informed = situation.history.some((h) => h.label === "inform_actor");
  const solved = situation.status === "resultat" || situation.status === "reglee";
  return {
    found: true,
    title,
    terrain: solved ? { done: true, label: informed ? "Réglé · la personne a été prévenue" : "Réglé · la personne va être prévenue" } : terrain,
    coordination: { done: true, label: `Situation suivie · ${lowerFirst(status)}`, href: `/espace/hub/situations/${situation.id}` },
    etat: {
      done: escalated || stateDecided,
      label: stateDecided ? "Décision de l'État prise" : escalated ? "Transmise à l'État · décision attendue" : "Visible par l'État · aucune décision requise pour l'instant",
      href: `/espace/etat/chaine/${situation.id}`
    }
  };
}

export function followItem(state: ProductState, ref: FollowRef): FollowItem {
  if (ref.type === "signal") {
    const signal = state.signals.find((s) => s.id === ref.id);
    if (!signal) return notFound(ref);
    return { ref, ...fromSignal(state, signal.id, { done: true, label: "Signal saisi sur le terrain" }, signal.title, receivedHref("signal", signal.id)) };
  }

  const interaction = state.terrainInteractions.find((i) => i.id === ref.id);
  if (!interaction) return notFound(ref);
  const title = interaction.interpretation?.summary ?? interaction.rawContent;
  const terrain: FollowStep = { done: true, label: "Message reçu et compris" };

  const signal = state.signals.find((s) => s.sourceRef?.objectType === "terrain_interaction" && s.sourceRef.objectId === interaction.id);
  if (signal) return { ref, ...fromSignal(state, signal.id, terrain, title, receivedHref("interaction", interaction.id)) };

  if (interaction.interpretation?.subject === "formation") return { ref, found: true, title, terrain, ...TRAINING };

  const need = state.terrainNeeds.find((n) => n.sourceInteractionId === interaction.id);
  if (need) {
    const status = terrainNeedStatusLabels[need.status] ?? need.status;
    return {
      ref,
      found: true,
      title,
      terrain,
      coordination: { done: true, label: `Besoin enregistré · ${lowerFirst(status)}`, href: "/espace/hub/relations" },
      etat: { done: false, label: "Compté dans les besoins du quai, sans décision requise" }
    };
  }
  const capacity = state.terrainCapacities.find((c) => c.sourceInteractionId === interaction.id);
  if (capacity) {
    return {
      ref,
      found: true,
      title,
      terrain,
      coordination: { done: true, label: "Offre enregistrée, proposée aux besoins proches", href: "/espace/hub/relations" },
      etat: { done: false, label: "Comptée dans les capacités du quai" }
    };
  }
  return {
    ref,
    found: true,
    title,
    terrain,
    coordination: { done: false, label: "Reçu par la Coordination · à traiter", href: receivedHref("interaction", interaction.id) },
    etat: { done: false, label: "Visible par l'État une fois la situation ouverte" }
  };
}

function notFound(ref: FollowRef): FollowItem {
  return {
    ref,
    found: false,
    title: "Saisie introuvable",
    terrain: { done: false, label: "Les données de démonstration ont été réinitialisées" },
    coordination: { done: false, label: "" },
    etat: { done: false, label: "" }
  };
}

export function followItems(state: ProductState, refs: FollowRef[]): FollowItem[] {
  return refs.slice(0, 12).map((ref) => followItem(state, ref));
}
