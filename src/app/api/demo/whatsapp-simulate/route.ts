import { NextRequest, NextResponse } from "next/server";
import { UnauthorizedError } from "@/server/session";
import { getState } from "@/server/repository";
import { processInboundWhatsappMessage } from "@/server/whatsapp-inbound";
import { requireAdmin, snapshotForAddress } from "@/server/whatsapp-demo-snapshot";
import type { InboundChannelMessage } from "@/channels/types";

// Simulateur WhatsApp de démonstration — permet de présenter le parcours
// terrain complet sans ligne WhatsApp Meta réelle (aucun identifiant
// disponible dans cet environnement). Réservé à l'administration, comme
// /api/admin/whatsapp-health (mandat T04 §3) : ce n'est pas un espace
// public, et les numéros simulés y restent visibles uniquement dans une
// vue déjà autorisée (mandat §11, "never expose actor phone numbers
// outside authorised internal views").
//
// transmit=false (src/server/whatsapp-inbound.ts) : le coeur de
// traitement est IDENTIQUE au webhook réel (receive_channel_message →
// pipeline IA → apply_terrain_interpretation → promotion auto → choix de
// réponse) — seule la dernière étape change, puisqu'il n'y a ici aucune
// ligne Meta à appeler.

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const channelAddress = request.nextUrl.searchParams.get("channelAddress");
    if (!channelAddress) return NextResponse.json({ error: "Numéro manquant." }, { status: 400 });
    const state = await getState();
    return NextResponse.json(snapshotForAddress(state, channelAddress));
  } catch (error) {
    if (error instanceof UnauthorizedError) return NextResponse.json({ error: error.message }, { status: 401 });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Lecture impossible." }, { status: 403 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = (await request.json()) as { channelAddress?: string; message?: string };
    const channelAddress = body.channelAddress?.trim();
    const message = body.message?.trim();
    if (!channelAddress || !message) {
      return NextResponse.json({ error: "Numéro et message simulés requis." }, { status: 400 });
    }

    const inbound: InboundChannelMessage = {
      channel: "whatsapp",
      channelAddress,
      messageType: "texte",
      rawContent: message,
      externalMessageId: `demo-sim:${crypto.randomUUID()}`,
      occurredAt: new Date().toISOString()
    };

    const { replyText } = await processInboundWhatsappMessage(inbound, false);
    const state = await getState();
    return NextResponse.json({ replyText: replyText ?? null, snapshot: snapshotForAddress(state, channelAddress) });
  } catch (error) {
    if (error instanceof UnauthorizedError) return NextResponse.json({ error: error.message }, { status: 401 });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Simulation impossible." }, { status: 400 });
  }
}
