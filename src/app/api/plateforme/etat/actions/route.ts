import { NextRequest, NextResponse } from "next/server";
import { SpaceAccessError, sessionForSpace } from "@/server/plateforme-access";
import { ActionError, launchProgrammeFromProject, notifyMessageAuthors, recordDecision } from "@/server/plateforme-actions";
import { getState } from "@/server/repository";
import { decisionLabel } from "@/domain/plateforme";
import { STATE_DECISION_PREFIX } from "@/domain/suivi";
import type { DecisionType } from "@/domain/types";

const STATE_DECISIONS = new Set(["lancer_intervention", "mobiliser_capacite", "constituer_programme", "demander_verification", "informer", "cloturer_sans_action"]);

export const dynamic = "force-dynamic";

// Actions de l'espace État : décisions de niveau programme.
export async function POST(request: NextRequest) {
  try {
    const session = await sessionForSpace("etat");
    const body = (await request.json()) as Record<string, unknown>;
    if (body.kind === "launch_programme" && typeof body.projectId === "string") {
      await launchProgrammeFromProject(session, body.projectId);
      return NextResponse.json({ ok: true });
    }
    // L'État décide sur une situation que la Coordination lui a transmise
    // (ou qu'il choisit de suivre) : la décision redescend aussitôt dans la
    // Coordination et dans le suivi de la personne qui a signalé.
    if (body.kind === "decision" && typeof body.situationId === "string" && typeof body.decisionType === "string" && STATE_DECISIONS.has(body.decisionType)) {
      const rationale = typeof body.rationale === "string" ? body.rationale.trim() : "";
      if (!rationale) throw new ActionError("Expliquez la décision en une phrase.");
      await recordDecision(session, body.situationId, body.decisionType as DecisionType, `${STATE_DECISION_PREFIX}${rationale}`);
      const situation = (await getState()).situations.find((x) => x.id === body.situationId);
      if (situation && body.decisionType !== "cloturer_sans_action") {
        await notifyMessageAuthors(
          situation.id,
          `Mbàmbulaan : l'État a pris une décision sur ce que vous avez signalé (${situation.title}) : ${decisionLabel(body.decisionType as DecisionType).toLowerCase()}. La Coordination vous tiendra informé.`,
          `etat:${situation.id}:${Date.now()}`
        );
      }
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  } catch (error) {
    if (error instanceof SpaceAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    const message = error instanceof ActionError || error instanceof Error ? error.message : "Action impossible.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
