import { NextRequest, NextResponse } from "next/server";
import { currentSession } from "@/server/session";
import { createAccount, listAccounts, setAccountStatus } from "@/server/accounts-repository";
import { dispatch } from "@/server/repository";
import type { Role } from "@/domain/types";

export const dynamic = "force-dynamic";

// Comptes de l'équipe et des institutions, créés par l'administration.
// Le mot de passe provisoire est saisi par l'administrateur dans le
// formulaire et transmis par lui à la personne ; il n'est jamais affiché
// ni renvoyé par cette API.

const TEAM_ROLES: Role[] = ["administrateur", "coordinateur", "operateur", "institution", "partenaire"];

async function requireAdmin() {
  const session = await currentSession();
  if (!session) return { error: NextResponse.json({ error: "Session absente ou expirée." }, { status: 401 }) };
  if (session.role !== "administrateur" || session.demo) return { error: NextResponse.json({ error: "Réservé à l'administration." }, { status: 403 }) };
  return { session };
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  return NextResponse.json({ accounts: await listAccounts() });
}

export async function POST(request: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const body = (await request.json()) as { email?: string; fullName?: string; role?: Role; password?: string; territoryIds?: string[] };
  const email = body.email?.trim().toLowerCase() ?? "";
  const fullName = body.fullName?.trim() ?? "";
  const role = body.role as Role;
  const password = body.password ?? "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
  if (!fullName) return NextResponse.json({ error: "Indiquez le nom de la personne." }, { status: 400 });
  if (!TEAM_ROLES.includes(role)) return NextResponse.json({ error: "Rôle non autorisé." }, { status: 400 });
  if (password.length < 10) return NextResponse.json({ error: "Le mot de passe provisoire doit faire au moins 10 caractères." }, { status: 400 });
  if ((await listAccounts()).some((a) => a.email === email)) return NextResponse.json({ error: "Un compte existe déjà avec cette adresse." }, { status: 400 });

  // Un invité de l'espace État (institution, partenaire) regarde sans agir au
  // nom d'un acteur du terrain : il prend l'acteur institutionnel existant.
  // Son nom à lui s'affiche grâce à son compte.
  if (role === "institution" || role === "partenaire") {
    await createAccount({ email, password, role, actorId: "act-institution", fullName });
    return NextResponse.json({ accounts: await listAccounts() });
  }
  const actorId = `act-${crypto.randomUUID().slice(0, 12)}`;
  await dispatch(
    { type: "register_actor", actorId: session!.actorId, newActorId: actorId, name: fullName, role, territoryIds: Array.isArray(body.territoryIds) ? body.territoryIds : [] },
    `pf-register:${actorId}`
  );
  await createAccount({ email, password, role, actorId, fullName });
  return NextResponse.json({ accounts: await listAccounts() });
}

export async function PATCH(request: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const body = (await request.json()) as { id?: string; status?: "active" | "suspendu" };
  if (!body.id || (body.status !== "active" && body.status !== "suspendu")) return NextResponse.json({ error: "Demande invalide." }, { status: 400 });
  const accounts = await listAccounts();
  const target = accounts.find((a) => a.id === body.id);
  if (!target) return NextResponse.json({ error: "Compte introuvable." }, { status: 404 });
  if (target.actorId === session!.actorId) return NextResponse.json({ error: "Vous ne pouvez pas suspendre votre propre compte." }, { status: 400 });
  await setAccountStatus(body.id, body.status);
  return NextResponse.json({ accounts: await listAccounts() });
}
