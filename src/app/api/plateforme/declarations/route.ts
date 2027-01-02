import { NextRequest, NextResponse } from "next/server";
import { SpaceAccessError, sessionForSpace } from "@/server/plateforme-access";
import { verifyQuaiDeclaration } from "@/server/plateforme-actions";

export const dynamic = "force-dynamic";

// Le relais ou le CLPA confirme une déclaration : « Vérifié avec le CLPA ».
export async function POST(request: NextRequest) {
  try {
    const session = await sessionForSpace("hub");
    const body = (await request.json().catch(() => ({}))) as { id?: string };
    if (!body.id) return NextResponse.json({ error: "Déclaration manquante." }, { status: 400 });
    await verifyQuaiDeclaration(session, body.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof SpaceAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Action impossible." }, { status: 400 });
  }
}
