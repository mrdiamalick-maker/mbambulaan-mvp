import { NextRequest, NextResponse } from "next/server";
import { getState } from "@/server/repository";
import { fixtureIntelligenceAdapter } from "@/intelligence/fixture-adapter";
import { isValidInterpretation } from "@/intelligence/schemas";

// Essai public de la page d'accueil — « Écrivez un message, voyez ce que
// Mbàmbulaan en comprend ».
//
// Garde-fous volontaires (différences avec le simulateur admin
// /api/demo/whatsapp-simulate) :
// - LECTURE SEULE : aucun dispatch, aucune conversation créée, rien n'est
//   écrit dans l'état produit. Un visiteur ne peut donc ni polluer la
//   démo, ni voir le moindre numéro ou nom d'acteur.
// - Toujours le moteur DÉTERMINISTE (fixture-adapter), jamais un
//   fournisseur IA payant, même s'il est configuré : un endpoint public
//   ne doit pas pouvoir générer de coût.
// - Message plafonné à 280 caractères, limite simple de débit par IP.
// - Seule donnée lue dans l'état : la liste des territoires (noms publics)
//   et un COMPTE d'offres/besoins déjà qualifiés sur le même sujet.

const MAX_LENGTH = 280;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;

declare global {
  var mbambulaanEssaiHits: Map<string, number[]> | undefined;
}

function rateLimited(ip: string) {
  globalThis.mbambulaanEssaiHits ??= new Map();
  const now = Date.now();
  const hits = (globalThis.mbambulaanEssaiHits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  globalThis.mbambulaanEssaiHits.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Trop d'essais en une minute. Réessayez dans un instant." }, { status: 429 });
  }

  let message = "";
  try {
    const body = (await request.json()) as { message?: unknown };
    message = typeof body.message === "string" ? body.message.trim() : "";
  } catch {
    message = "";
  }
  if (!message) return NextResponse.json({ error: "Écrivez un message." }, { status: 400 });
  if (message.length > MAX_LENGTH) return NextResponse.json({ error: `${MAX_LENGTH} caractères au maximum.` }, { status: 400 });

  const state = await getState();
  const knownTerritories = state.territories.map((t) => ({ id: t.id, name: t.name }));
  const interpretation = await fixtureIntelligenceAdapter.interpretTerrainMessage({ text: message, knownTerritories });
  if (!isValidInterpretation(interpretation)) {
    return NextResponse.json({ error: "Lecture impossible." }, { status: 500 });
  }

  const territoryName = interpretation.territoryId
    ? state.territories.find((t) => t.id === interpretation.territoryId)?.name
    : undefined;

  // Contrepartie : un besoin cherche une capacité, une capacité cherche un
  // besoin. Compte uniquement des interactions réellement qualifiées.
  const opposite = interpretation.intent === "besoin" ? "capacite" : interpretation.intent === "capacite" ? "besoin" : undefined;
  const counterpartCount =
    opposite && interpretation.subject
      ? state.terrainInteractions.filter((item) => item.interpretation?.intent === opposite && item.interpretation?.subject === interpretation.subject).length
      : 0;

  return NextResponse.json({
    interpretation: {
      intent: interpretation.intent,
      summary: interpretation.summary,
      subject: interpretation.subject ?? null,
      territory: territoryName ?? null,
      quantity: interpretation.quantity ?? null,
      unit: interpretation.unit ?? null,
      timeWindow: interpretation.timeWindow ?? null,
      confidence: interpretation.confidence,
      needsHumanReview: interpretation.needsHumanReview
    },
    counterpartCount
  });
}
