import { NextRequest, NextResponse } from "next/server";
import { ServiceInputError, publicServiceView } from "@/domain/services";
import { createServiceOrder, getServiceOrderByReference } from "@/server/services-repository";
import { notifyServicePhone } from "@/server/services-notify";

export const dynamic = "force-dynamic";

// Une demande de service à impact (visite, commande, parrainage…).
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Demande illisible." }, { status: 400 });
  }
  if (typeof body.website_url === "string" && body.website_url.trim()) return NextResponse.json({ ok: true });
  try {
    const order = await createServiceOrder({
      service: String(body.service ?? ""),
      contactName: String(body.contactName ?? ""),
      phone: String(body.phone ?? ""),
      email: typeof body.email === "string" ? body.email : undefined,
      message: typeof body.message === "string" ? body.message : undefined,
      details: typeof body.details === "object" && body.details !== null ? (body.details as Record<string, unknown>) : {},
      consent: body.consent === true
    });
    try {
      await notifyServicePhone(order, "recue");
    } catch {
      // la demande reste enregistrée
    }
    return NextResponse.json({ reference: order.reference });
  } catch (error) {
    if (error instanceof ServiceInputError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("service_order_create_failed", error);
    return NextResponse.json({ error: "La demande n'a pas pu être enregistrée. Réessayez dans un instant." }, { status: 500 });
  }
}

// Suivi public par référence : l'étape et les notes, jamais les coordonnées.
export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref") ?? "";
  const order = await getServiceOrderByReference(ref);
  if (!order) return NextResponse.json({ error: "Aucune demande ne correspond à cette référence." }, { status: 404 });
  return NextResponse.json(publicServiceView(order));
}
