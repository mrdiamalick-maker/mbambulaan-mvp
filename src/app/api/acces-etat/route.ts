import { NextRequest, NextResponse } from "next/server";
import { ETAT_INVITE_COOKIE, etatInviteCode, etatInviteDigest } from "@/server/plateforme-access";
import { databaseUrl } from "@/server/database-url";
import { encodeSession } from "@/server/session";

export const dynamic = "force-dynamic";

// Entrée sur invitation dans l'espace État : le code est comparé à celui que
// l'équipe a rangé dans la variable ETAT_INVITE_CODE, côté serveur. Rien n'est affiché.
export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const form = await request.formData();
  const code = String(form.get("code") ?? "").trim();
  const expected = etatInviteCode();
  if (!expected || code !== expected) return NextResponse.redirect(`${origin}/espace-etat?erreur=1`, 303);

  const days = 30;
  const secure = process.env.NODE_ENV === "production";
  const response = NextResponse.redirect(`${origin}/espace/etat`, 303);
  response.cookies.set(ETAT_INVITE_COOKIE, etatInviteDigest(expected), { httpOnly: true, sameSite: "lax", secure, maxAge: days * 86400, path: "/" });
  // Sur les données de démonstration, l'invitation ouvre aussi une visite.
  if (!databaseUrl() && !request.cookies.get("mbambulaan_session")) {
    const hours = 3;
    const token = encodeSession({ actorId: "act-admin", role: "administrateur", expiresAt: Date.now() + hours * 3600 * 1000, demo: true });
    response.cookies.set("mbambulaan_session", token, { httpOnly: true, sameSite: "lax", secure, maxAge: hours * 3600, path: "/" });
  }
  return response;
}
