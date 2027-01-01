import "server-only";

import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@/domain/types";
import { currentSession, type Session } from "@/server/session";
import { getState } from "@/server/repository";
import { isBeta } from "@/server/platform-mode";

export type Space = "terrain" | "hub" | "etat";

// Qui entre dans quel espace. L'administration de démonstration voit les
// trois espaces pour pouvoir dérouler le parcours complet devant un
// partenaire ; chaque autre rôle n'entre que là où il travaille.
export const SPACE_ROLES: Record<Space, Role[]> = {
  terrain: ["administrateur", "operateur", "capitaine", "mareyeur", "transformateur", "prestataire", "gestionnaire_organisation", "coordinateur"],
  hub: ["administrateur", "coordinateur", "operateur", "gestionnaire_organisation"],
  etat: ["administrateur", "institution", "coordinateur", "partenaire"]
};

export function spacesFor(role: Role): Space[] {
  return (Object.keys(SPACE_ROLES) as Space[]).filter((space) => SPACE_ROLES[space].includes(role));
}

export function homeSpaceFor(role: Role): Space {
  if (role === "institution" || role === "partenaire") return "etat";
  if (role === "administrateur" || role === "coordinateur" || role === "gestionnaire_organisation") return "hub";
  return "terrain";
}

// L'espace État est privé : il ne s'ouvre qu'aux vrais comptes autorisés, ou
// sur invitation (un code choisi par l'équipe, rangé dans ETAT_INVITE_CODE,
// jamais dans le code). La visite publique de découverte n'y entre pas.
export const ETAT_INVITE_COOKIE = "mbambulaan_etat";

export function etatInviteDigest(code: string) {
  return createHash("sha256").update(`mbambulaan-etat:${code}`).digest("hex");
}

export function etatInviteCode() {
  const code = process.env.ETAT_INVITE_CODE?.trim();
  return code && code.length >= 6 ? code : undefined;
}

export async function etatInvited() {
  const code = etatInviteCode();
  if (!code) return false;
  const value = (await cookies()).get(ETAT_INVITE_COOKIE)?.value;
  return value === etatInviteDigest(code);
}

export async function spacesForSession(session: Session): Promise<Space[]> {
  const spaces = spacesFor(session.role);
  if (session.demo && spaces.includes("etat") && !(await etatInvited())) return spaces.filter((s) => s !== "etat");
  return spaces;
}

export interface SpaceContext {
  session: Session;
  actorName: string;
  spaces: Space[];
}

export async function requireSpace(space: Space, path: string): Promise<SpaceContext> {
  const session = await currentSession();
  if (!session) redirect(`/connexion?next=${encodeURIComponent(path)}`);
  if (!SPACE_ROLES[space].includes(session.role)) redirect(`/espace/${homeSpaceFor(session.role)}`);
  const spaces = await spacesForSession(session);
  if (!spaces.includes(space)) redirect(space === "etat" ? "/espace-etat" : "/espace/hub");
  const state = await getState();
  const actorName = session.demo ? "Visite de découverte" : state.actors.find((a) => a.id === session.actorId)?.name ?? "Compte de démonstration";
  return { session, actorName, spaces };
}

export class SpaceAccessError extends Error {
  constructor(public status: 401 | 403, message: string) {
    super(message);
  }
}

// Variante API de requireSpace : pas de redirection, une erreur typée.
export async function sessionForSpace(space: Space): Promise<Session> {
  const session = await currentSession();
  if (!session) throw new SpaceAccessError(401, "Session absente ou expirée.");
  if (!SPACE_ROLES[space].includes(session.role)) throw new SpaceAccessError(403, "Cet espace n'est pas ouvert à votre rôle.");
  if (!(await spacesForSession(session)).includes(space)) throw new SpaceAccessError(403, "Cet espace est réservé.");
  return session;
}

// Simulation de canaux (WhatsApp, poste de quai) : uniquement en mode
// démonstration, comme les comptes de démonstration eux-mêmes.
export function demoChannelsAllowed() {
  if (isBeta()) return false;
  return process.env.NODE_ENV !== "production" || process.env.DEMO_MODE === "true";
}
