import { NextRequest, NextResponse } from "next/server";
import { getState } from "@/server/repository";
import { SpaceAccessError, sessionForSpace } from "@/server/plateforme-access";
import { hubLive } from "@/domain/plateforme-live";
import { connectMatch, refreshAllMatches, rejectMatch } from "@/server/plateforme-coordination";

export const dynamic = "force-dynamic";

function fail(error: unknown) {
  if (error instanceof SpaceAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
  return NextResponse.json({ error: error instanceof Error ? error.message : "Action impossible." }, { status: 400 });
}

export async function GET() {
  try {
    await sessionForSpace("hub");
    return NextResponse.json(hubLive(await getState()));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await sessionForSpace("hub");
    const body = (await request.json()) as { action?: string; matchId?: string };
    if (body.action === "refresh") await refreshAllMatches(session.actorId);
    else if (body.action === "connect" && body.matchId) await connectMatch(session.actorId, body.matchId);
    else if (body.action === "reject" && body.matchId) await rejectMatch(session.actorId, body.matchId);
    else return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
    return NextResponse.json(hubLive(await getState()));
  } catch (error) {
    return fail(error);
  }
}
