import { NextRequest, NextResponse } from "next/server";

// Garde d'accès minimale de la plateforme (/espace) : toute navigation
// directe sans cookie de session part vers la connexion. La vérification
// complète de la session (signature HMAC) et du rôle reste faite côté
// serveur (requireSpace / currentSession).
export const config = {
  matcher: ["/espace/:path*"]
};

export function middleware(request: NextRequest) {
  const hasSessionCookie = Boolean(request.cookies.get("mbambulaan_session")?.value);
  if (hasSessionCookie) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/connexion";
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}
