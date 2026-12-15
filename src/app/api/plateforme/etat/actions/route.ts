import { NextRequest, NextResponse } from "next/server";
import { SpaceAccessError, sessionForSpace } from "@/server/plateforme-access";
import { ActionError, launchProgrammeFromProject } from "@/server/plateforme-actions";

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
    return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  } catch (error) {
    if (error instanceof SpaceAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    const message = error instanceof ActionError || error instanceof Error ? error.message : "Action impossible.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
