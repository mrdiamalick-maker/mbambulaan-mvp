import { NextRequest, NextResponse } from "next/server";
import { getState } from "@/server/repository";
import { SpaceAccessError, demoChannelsAllowed, sessionForSpace } from "@/server/plateforme-access";
import { processInboundWhatsappMessage } from "@/server/whatsapp-inbound";
import { snapshotForAddress } from "@/server/whatsapp-demo-snapshot";
import { answerCoordination, isCoordinationAnswer } from "@/server/plateforme-coordination";
import type { InboundChannelMessage } from "@/channels/types";

export const dynamic = "force-dynamic";

// Téléphone de démonstration de Mbàmbulaan Terrain. Le message entre dans
// le VRAI pipeline WhatsApp (processInboundWhatsappMessage, identique au
// webhook Meta) ; seul l'envoi final vers Meta est désactivé, faute de
// ligne WhatsApp Business. Réservé au mode démonstration.

const ADDRESS = /^\d{9,15}$/;

function fail(error: unknown) {
  if (error instanceof SpaceAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
  return NextResponse.json({ error: error instanceof Error ? error.message : "Envoi impossible." }, { status: 400 });
}

export async function GET(request: NextRequest) {
  try {
    await sessionForSpace("terrain");
    const address = request.nextUrl.searchParams.get("address") ?? "";
    if (!ADDRESS.test(address)) return NextResponse.json({ error: "Numéro invalide." }, { status: 400 });
    return NextResponse.json(snapshotForAddress(await getState(), address));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await sessionForSpace("terrain");
    if (!demoChannelsAllowed()) return NextResponse.json({ error: "Simulation désactivée hors mode démonstration." }, { status: 403 });
    const body = (await request.json()) as { address?: string; message?: string };
    const address = body.address?.trim() ?? "";
    const message = body.message?.trim() ?? "";
    if (!ADDRESS.test(address)) return NextResponse.json({ error: "Numéro invalide." }, { status: 400 });
    if (!message || message.length > 1000) return NextResponse.json({ error: "Message vide ou trop long." }, { status: 400 });

    if (await isCoordinationAnswer(address, message)) {
      await answerCoordination(address, message);
    } else {
      const inbound: InboundChannelMessage = {
        channel: "whatsapp",
        channelAddress: address,
        messageType: "texte",
        rawContent: message,
        externalMessageId: `pf-terrain:${crypto.randomUUID()}`,
        occurredAt: new Date().toISOString()
      };
      await processInboundWhatsappMessage(inbound, false);
    }
    return NextResponse.json(snapshotForAddress(await getState(), address));
  } catch (error) {
    return fail(error);
  }
}
