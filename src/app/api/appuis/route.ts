import { NextRequest, NextResponse } from "next/server";
import { dispatch, getState } from "@/server/repository";
import { currentSession } from "@/server/session";
import { mergeAppuis } from "@/domain/appuis";

export const dynamic = "force-dynamic";

// Appuis (démonstration). Contribuer ou réserver : ouvert à tous, sans
// paiement. Proposer une cagnotte : depuis le Guichet seulement.
const HUB_ROLES = new Set(["administrateur", "coordinateur", "operateur", "gestionnaire_organisation"]);
const hits = new Map<string, number[]>();

function tooMany(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}

export async function GET() {
  return NextResponse.json(mergeAppuis((await getState()).appuis));
}

export async function POST(request: NextRequest) {
  if (tooMany(request)) return NextResponse.json({ error: "Trop de demandes. Réessayez dans une minute." }, { status: 429 });
  const body = (await request.json().catch(() => ({}))) as { action?: string; cagnotteId?: string; amount?: number; eventId?: string; quai?: string; title?: string; goal?: number };
  let actorId = "visiteur";
  if (body.action === "propose") {
    const session = await currentSession();
    if (!session || !HUB_ROLES.has(session.role)) return NextResponse.json({ error: "Réservé au Guichet." }, { status: 403 });
    actorId = session.actorId;
  } else if (body.action !== "give" && body.action !== "book") {
    return NextResponse.json({ error: "Demande inconnue." }, { status: 400 });
  }
  try {
    const next = await dispatch(
      { type: "record_appui", actorId, action: body.action as "give" | "book" | "propose", cagnotteId: body.cagnotteId, amount: Number(body.amount) || undefined, eventId: body.eventId, quai: body.quai, title: body.title, goal: Number(body.goal) || undefined },
      `appui:${crypto.randomUUID()}`
    );
    return NextResponse.json(mergeAppuis(next.appuis));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Impossible pour le moment." }, { status: 400 });
  }
}
