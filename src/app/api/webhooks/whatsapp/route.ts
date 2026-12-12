import { NextRequest, NextResponse } from "next/server";
import { dispatch } from "@/server/repository";
import {
  parseWhatsappInboundMessages,
  verifyWhatsappSignature,
  verifyWhatsappWebhookChallenge
} from "@/channels/whatsapp";
import { processInboundWhatsappMessage } from "@/server/whatsapp-inbound";

// Webhook WhatsApp — Sprint T01 (transport) + T02 (intelligence) + T04
// (confirmation/opt-out/résilience). Seul point d'entrée qui dispatche
// receive_channel_message/send_channel_message/apply_terrain_interpretation :
// ces trois commandes n'ont pas d'actorId (types.ts), donc /api/actions
// (session humaine) ne peut jamais les déclencher — uniquement ce pont
// serveur (ou le simulateur de démonstration, src/app/api/demo/
// whatsapp-simulate, qui appelle le même coeur partagé avec transmit=false
// — voir src/server/whatsapp-inbound.ts).

// GET — poignée de main imposée par Meta à la configuration du webhook.
export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("hub.mode");
  const token = request.nextUrl.searchParams.get("hub.verify_token");
  const challenge = request.nextUrl.searchParams.get("hub.challenge");
  if (verifyWhatsappWebhookChallenge(mode, token) && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Vérification du webhook refusée." }, { status: 403 });
}

// POST — événements entrants. Mandat §4 T01 : traitement idempotent, pas
// de payload fournisseur loggé en clair (§11 T01). Mandat T02 §11 : aucun
// échec de traitement IA ne doit perdre l'interaction d'origine.
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  if (!verifyWhatsappSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Signature invalide." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Payload JSON invalide." }, { status: 400 });
  }

  const messages = parseWhatsappInboundMessages(payload as Parameters<typeof parseWhatsappInboundMessages>[0]);

  for (const message of messages) {
    try {
      await processInboundWhatsappMessage(message, true);
    } catch (error) {
      // Jamais de payload personnel en clair dans les logs (mandat §11
      // T01) — seul le message d'erreur (configuration/réseau) est
      // journalisé. Un message qui échoue n'empêche jamais le traitement
      // du reste du lot. Mandat T04 §12 : également consigné dans
      // OperationalFailure pour une visibilité admin sans accès shell.
      console.error(`[webhook whatsapp] message non traité : ${(error as Error).message}`);
      try {
        await dispatch(
          { type: "record_operational_failure", channel: message.channel, channelAddress: message.channelAddress, reason: (error as Error).message },
          `whatsapp:${message.externalMessageId}:failure`
        );
      } catch {
        // La consignation elle-même ne doit jamais faire échouer le lot.
      }
    }
  }

  return NextResponse.json({ ok: true });
}
