import { NextRequest, NextResponse } from "next/server";
import { dispatch, persistenceMode } from "@/server/repository";
import { currentSession } from "@/server/session";

export const dynamic = "force-dynamic";

// « Reprendre à zéro » dans la démo en direct : remet le jeu de démonstration
// comme au premier jour (Guichet, inscriptions, appuis). Seulement quand les
// données du programme sont simulées : jamais sur des données réelles. Les
// comptes et les vraies demandes du site sont ailleurs et ne sont pas touchés.
const hits = new Map<string, number>();

export async function POST(request: NextRequest) {
  if (persistenceMode() !== "memoire_locale_demo") {
    return NextResponse.json({ error: "Indisponible : les données ne sont pas une démonstration." }, { status: 403 });
  }
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Ouvrez d'abord la démonstration." }, { status: 401 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  if (now - (hits.get(ip) ?? 0) < 20_000) return NextResponse.json({ error: "Un instant : la démo vient d'être remise à zéro." }, { status: 429 });
  hits.set(ip, now);
  if (hits.size > 5000) hits.clear();
  await dispatch({ type: "reset_demo", actorId: session.actorId }, crypto.randomUUID());
  return NextResponse.json({ ok: true });
}
