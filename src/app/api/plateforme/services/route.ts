import { NextRequest, NextResponse } from "next/server";
import { SpaceAccessError, sessionForSpace } from "@/server/plateforme-access";
import { SERVICE_STATUS_LABELS, ServiceInputError, type ServiceStatus, serviceMessage } from "@/domain/services";
import { updateServiceOrder } from "@/server/services-repository";
import { notifyServicePhone } from "@/server/services-notify";
import { getState } from "@/server/repository";

export const dynamic = "force-dynamic";

// La Coordination fait avancer une demande de service, étape par étape.
export async function POST(request: NextRequest) {
  try {
    const session = await sessionForSpace("hub");
    const body = (await request.json()) as Record<string, unknown>;
    const to = String(body.to ?? "") as ServiceStatus;
    if (!(to in SERVICE_STATUS_LABELS)) throw new ServiceInputError("Étape inconnue.");
    const num = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : Number(v));
    const state = await getState();
    const by = session.demo ? "Visite de découverte" : state.actors.find((a) => a.id === session.actorId)?.name ?? "Coordination";
    const order = await updateServiceOrder(String(body.id ?? ""), to, typeof body.note === "string" ? body.note : undefined, by, { amount: num(body.amount), quaiShare: num(body.quaiShare), quaiShareTo: typeof body.quaiShareTo === "string" ? body.quaiShareTo : undefined });
    const sentOnWhatsapp = await notifyServicePhone(order, to, typeof body.note === "string" ? body.note : undefined).catch(() => false);
    return NextResponse.json({ ok: true, sentOnWhatsapp, status: order.status, message: serviceMessage(order, to, typeof body.note === "string" ? body.note : undefined) });
  } catch (error) {
    if (error instanceof SpaceAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Action impossible." }, { status: 400 });
  }
}
