import { NextRequest, NextResponse } from "next/server";
import { UnauthorizedError } from "@/server/session";
import { dispatch, getState } from "@/server/repository";
import { requireAdmin, snapshotForAddress } from "@/server/whatsapp-demo-snapshot";

// Rafraîchit les candidats de mise en relation (refresh_terrain_matches,
// mandat T03 §6) pour tous les besoins issus d'un contact simulé. Geste
// humain explicite (le présentateur clique, comme un opérateur le ferait
// dans l'espace Coordination réel) — aucun matching autonome : mandat
// D012, "no marketplace and no autonomous AI matching". Dispatché
// directement sur dispatch() (état serveur global), pas via /api/actions :
// en persistance memoire_locale_demo, /api/actions ne mute que l'état
// local du navigateur appelant (voir ProductProvider.tsx), ce qui serait
// invisible pour ce simulateur auto-contenu.
export async function POST(request: NextRequest) {
  try {
    const session = await requireAdmin();
    const body = (await request.json()) as { channelAddress?: string };
    const channelAddress = body.channelAddress?.trim();
    if (!channelAddress) return NextResponse.json({ error: "Numéro manquant." }, { status: 400 });

    const before = await getState();
    const conversation = before.conversations.find((item) => item.channel === "whatsapp" && item.channelAddress === channelAddress);
    const interactionIds = conversation
      ? new Set(before.terrainInteractions.filter((item) => item.conversationId === conversation.id).map((item) => item.id))
      : new Set<string>();
    const needs = before.terrainNeeds.filter((item) => interactionIds.has(item.sourceInteractionId) && item.status === "active");

    for (const need of needs) {
      await dispatch(
        { type: "refresh_terrain_matches", actorId: session.actorId, needId: need.id },
        `demo-refresh:${need.id}:${crypto.randomUUID()}`
      );
    }

    const state = await getState();
    return NextResponse.json(snapshotForAddress(state, channelAddress));
  } catch (error) {
    if (error instanceof UnauthorizedError) return NextResponse.json({ error: error.message }, { status: 401 });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Rafraîchissement impossible." }, { status: 400 });
  }
}
