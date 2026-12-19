import { NextRequest, NextResponse } from "next/server";
import { getState } from "@/server/repository";
import { currentSession } from "@/server/session";
import { followItems, type FollowRef } from "@/domain/suivi";

export const dynamic = "force-dynamic";

// « Mon suivi » : où en sont les saisies faites pendant la visite.
// Lecture seule ; toute session ouverte peut l'interroger.
const ID = /^[A-Za-z0-9:_-]{1,80}$/;

export async function GET(request: NextRequest) {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Session absente ou expirée." }, { status: 401 });
  const refs: FollowRef[] = (request.nextUrl.searchParams.get("r") ?? "")
    .split(",")
    .map((part) => {
      const [type, id] = part.split("~");
      return (type === "interaction" || type === "signal") && id && ID.test(id) ? { type, id } : null;
    })
    .filter((x): x is FollowRef => x !== null);
  return NextResponse.json({ items: followItems(await getState(), refs) });
}
