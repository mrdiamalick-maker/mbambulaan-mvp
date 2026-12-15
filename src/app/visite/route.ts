import { NextRequest, NextResponse } from "next/server";
import { databaseUrl } from "@/server/database-url";
import { encodeSession } from "@/server/session";

export const dynamic = "force-dynamic";

// Visite de découverte : un clic depuis le site public ouvre la plateforme
// sur les données de démonstration, sans identifiant, avec la visite guidée.
// Uniquement quand la plateforme tourne sur des données simulées : dès que
// les données réelles sont branchées, ce lien renvoie vers la connexion.
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  if (databaseUrl()) return NextResponse.redirect(`${origin}/connexion`);

  const hours = 3;
  const token = encodeSession({ actorId: "act-admin", role: "administrateur", expiresAt: Date.now() + hours * 3600 * 1000, demo: true });
  const response = NextResponse.redirect(`${origin}/espace/terrain`);
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set("mbambulaan_session", token, { httpOnly: true, sameSite: "lax", secure, maxAge: hours * 3600, path: "/" });
  response.cookies.set("mbambulaan_visite", "1", { httpOnly: false, sameSite: "lax", secure, maxAge: hours * 3600, path: "/" });
  return response;
}
