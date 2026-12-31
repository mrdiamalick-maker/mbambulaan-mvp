import { NextRequest, NextResponse } from "next/server";
import { SpaceAccessError, sessionForSpace } from "@/server/plateforme-access";
import {
  ActionError,
  captureSignal,
  captureWhatsapp,
  openSituationFromInteraction,
  openSituationFromSignal,
  markActorInformed,
  guichetHelp,
  guichetReply,
  guichetSettle,
  guichetTransmit,
  recordDecision,
  registerInfrastructure,
  updateInfrastructure,
  situationResult,
  situationStep,
  situationWait
} from "@/server/plateforme-actions";
import type { DecisionType, Priority, Signal } from "@/domain/types";
import { markPublicRequestInStudy } from "@/server/public-repository";
import { getState } from "@/server/repository";

export const dynamic = "force-dynamic";

const PRIORITIES = new Set(["critique", "haute", "moyenne", "faible"]);
const CHANNELS = new Set(["telephone", "terrain", "poste_quai"]);
const CATEGORIES = new Set(["infrastructure", "production", "marche", "qualite", "securite", "conformite", "formation", "autre"]);

export async function POST(request: NextRequest) {
  try {
    const session = await sessionForSpace("hub");
    const body = (await request.json()) as Record<string, string | boolean | undefined>;
    const str = (key: string) => (typeof body[key] === "string" ? (body[key] as string) : "");
    const priority = (PRIORITIES.has(str("priority")) ? str("priority") : "moyenne") as Priority;

    let createdId: string | undefined;
    switch (body.kind) {
      case "capture_whatsapp":
        await captureWhatsapp(session, { phone: str("phone"), name: str("name"), role: str("role"), territoryId: str("territoryId"), message: str("message") });
        break;
      case "capture_signal":
        if (!CHANNELS.has(str("channel")) || !CATEGORIES.has(str("category"))) throw new ActionError("Canal ou catégorie inconnus.");
        createdId = await captureSignal(session, {
          channel: str("channel") as Signal["channel"],
          territoryId: str("territoryId"),
          category: str("category") as Signal["category"],
          title: str("title"),
          description: str("description"),
          source: str("source"),
          openSituation: body.openSituation === true,
          priority
        });
        break;
      case "open_from_signal": {
        await openSituationFromSignal(session, str("id"), priority);
        const state = await getState();
        createdId = state.situations.find((sit) => sit.signalIds.includes(str("id")))?.id;
        break;
      }
      case "open_from_interaction": {
        await openSituationFromInteraction(session, str("id"), priority, str("territoryId") || undefined);
        const state = await getState();
        const signal = state.signals.find((sg) => sg.sourceRef?.objectType === "terrain_interaction" && sg.sourceRef.objectId === str("id"));
        createdId = signal ? state.situations.find((sit) => sit.signalIds.includes(signal.id))?.id : undefined;
        break;
      }
      case "escalate":
        // La Coordination transmet à l'État une situation qui demande une
        // décision publique : elle apparaît en tête de sa file de décisions.
        await recordDecision(session, str("situationId"), "escalader", str("rationale"));
        break;
      case "step":
        await situationStep(session, str("situationId"), str("action"));
        break;
      case "wait":
        await situationWait(session, str("situationId"), str("reason"));
        break;
      case "result":
        await situationResult(session, str("situationId"), str("result"), str("confirmation"));
        break;
      case "decision":
        await recordDecision(session, str("situationId"), str("decisionType") as DecisionType, str("rationale"));
        break;
      case "infra_register": {
        const num = (key: string) => (typeof body[key] === "string" && str(key).trim() !== "" ? Number(str(key)) : undefined);
        await registerInfrastructure(session, {
          territoryId: str("territoryId"),
          name: str("name"),
          kind: str("infraKind"),
          status: str("status"),
          theoreticalCapacity: num("theoreticalCapacity"),
          availableCapacity: num("availableCapacity"),
          unit: str("unit")
        });
        break;
      }
      case "infra_update":
        await updateInfrastructure(session, {
          infrastructureId: str("id"),
          status: str("status"),
          availableCapacity: str("availableCapacity").trim() !== "" ? Number(str("availableCapacity")) : undefined,
          note: str("note")
        });
        break;
      case "inform_actor":
        await markActorInformed(session, str("situationId"), str("channel"));
        break;
      case "guichet_help":
        await guichetHelp(session, str("territoryId"), str("message"));
        break;
      case "guichet_reply":
        await guichetReply(session, str("key"), str("message"));
        break;
      case "guichet_transmit":
        createdId = await guichetTransmit(session, str("key"), str("rationale"), str("territoryId") || undefined);
        break;
      case "guichet_settle":
        createdId = await guichetSettle(session, str("key"), str("result"), str("informedBy"), str("territoryId") || undefined);
        break;
      case "public_taken":
        if (!str("id")) throw new ActionError("Demande inconnue.");
        await markPublicRequestInStudy(str("id"));
        break;
      default:
        return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
    }
    return NextResponse.json(createdId ? { ok: true, id: createdId } : { ok: true });
  } catch (error) {
    if (error instanceof SpaceAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Action impossible." }, { status: 400 });
  }
}
