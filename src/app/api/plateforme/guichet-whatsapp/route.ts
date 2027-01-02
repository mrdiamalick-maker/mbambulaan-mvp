import { NextRequest, NextResponse } from "next/server";
import { SpaceAccessError, sessionForSpace } from "@/server/plateforme-access";
import { ActionError, captureSignal, guichetHelp, guichetReply, guichetSettle, guichetTransmit, markActorInformed, recordQuaiDeclaration } from "@/server/plateforme-actions";
import { getState } from "@/server/repository";
import { guichetBoard } from "@/domain/guichet";
import { HELP_OUT, RELAIS_STEPS, START, relaisCard, relaisItems, relaisMenu, relaisTurn, type RelaisContext, type RelaisStep, type WaOut } from "@/domain/guichet-whatsapp";
import { declarationSpecies } from "@/domain/quai-declarations";

// Le Guichet par WhatsApp, côté relais d'un quai. Dans la démonstration, les
// messages du relais arrivent ici au lieu de la ligne WhatsApp ; les actions
// sont les mêmes que sur l'écran du Guichet (mêmes contrôles, même historique).

export const dynamic = "force-dynamic";

const STEPS = new Set<RelaisStep>(RELAIS_STEPS);

function readContext(raw: unknown): RelaisContext {
  if (!raw || typeof raw !== "object") return { ...START };
  const value = raw as Record<string, unknown>;
  const step = STEPS.has(value.step as RelaisStep) ? (value.step as RelaisStep) : "menu";
  const seen = Array.isArray(value.seen) ? value.seen.filter((k): k is string => typeof k === "string").slice(-200) : [];
  return {
    step,
    seen,
    key: typeof value.key === "string" ? value.key : undefined,
    result: typeof value.result === "string" ? value.result.slice(0, 300) : undefined,
    decl: readDecl(value.decl)
  };
}

function readDecl(raw: unknown): RelaisContext["decl"] {
  if (!raw || typeof raw !== "object") return undefined;
  const v = raw as Record<string, unknown>;
  return {
    pirogues: typeof v.pirogues === "number" && Number.isInteger(v.pirogues) ? v.pirogues : undefined,
    speciesIds: Array.isArray(v.speciesIds) ? v.speciesIds.filter((x): x is string => typeof x === "string").slice(0, 10) : undefined,
    topic: typeof v.topic === "string" ? v.topic.slice(0, 120) : undefined
  };
}

// Le même message garde la même signature quand il devient une situation
// (envoyé à l'État, réglé) : le relais n'est pas prévenu deux fois.
// Signature = le message d'origine (l'interaction WhatsApp), retrouvé aussi
// derrière une situation.
function sigOf(state: Awaited<ReturnType<typeof getState>>, i: { kind: string; id: string }) {
  if (i.kind !== "situation") return `sig:${i.kind}:${i.id}`;
  const situation = state.situations.find((x) => x.id === i.id);
  for (const signalId of situation?.signalIds ?? []) {
    const ref = state.signals.find((sg) => sg.id === signalId)?.sourceRef;
    if (ref?.objectType === "terrain_interaction") return `sig:message:${ref.objectId}`;
  }
  return `sig:situation:${i.id}`;
}

// Démo en direct : le relais ne voit que ce qui est arrivé depuis qu'il a
// ouvert son téléphone (pas les anciens messages du jeu de démonstration).
function readSince(raw: unknown) {
  if (typeof raw !== "string") return undefined;
  const t = Date.parse(raw);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString();
}

async function quaiItems(quai: string, since?: string) {
  const state = await getState();
  const territory = state.territories.find((t) => t.id === quai);
  if (!territory) throw new ActionError("Quai inconnu.");
  const all = relaisItems(guichetBoard(state).lists.afaire, quai);
  return { territory, all, items: since ? all.filter((i) => i.at >= since) : all, species: declarationSpecies(state) };
}

export async function GET(request: NextRequest) {
  try {
    await sessionForSpace("hub");
    const { territory, items, all } = await quaiItems(request.nextUrl.searchParams.get("quai") ?? "", readSince(request.nextUrl.searchParams.get("since")));
    const sorted = [...items].sort((a, b) => b.at.localeCompare(a.at));
    const newest = sorted[0];
    const state = await getState();
    return NextResponse.json({
      replies: [relaisMenu(items, territory.name), HELP_OUT],
      ctx: START,
      count: items.length,
      newest: newest ? { key: newest.key, sig: sigOf(state, newest), at: newest.at, said: newest.said ?? "", card: relaisCard(newest) } : null,
      // Les derniers arrivés : si plusieurs messages arrivent d'un coup, aucun ne se perd.
      recent: sorted.slice(0, 6).map((i) => ({ key: i.key, sig: sigOf(state, i), at: i.at, said: i.said ?? "", card: relaisCard(i) })),
      // Les décisions de l'État sur ce quai : le relais en est prévenu sur WhatsApp.
      decided: all.filter((i) => i.decided).map((i) => ({ key: i.key, title: i.title, decided: i.decided }))
    });
  } catch (error) {
    if (error instanceof SpaceAccessError) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
    if (error instanceof ActionError) return NextResponse.json({ error: error.message }, { status: 400 });
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await sessionForSpace("hub");
    const body = (await request.json()) as { quai?: string; text?: string; ctx?: unknown; voice?: boolean; since?: string };
    const text = typeof body.text === "string" ? body.text.slice(0, 1000) : "";
    const since = readSince(body.since);
    const { territory, items: recentItems, all, species } = await quaiItems(typeof body.quai === "string" ? body.quai : "", since);
    // La carte ouverte reste utilisable même si elle est plus ancienne.
    const openKey = typeof (body.ctx as { key?: unknown } | undefined)?.key === "string" ? (body.ctx as { key: string }).key : undefined;
    const items = since && openKey && !recentItems.some((i) => i.key === openKey) ? [...recentItems, ...all.filter((i) => i.key === openKey)] : recentItems;
    // Un vocal du relais : « 🎤 [v:jeton] transcription ». Le moteur lit la
    // transcription ; la réponse garde le vocal.
    const vocal = text.match(/^🎤 (\[v:[a-z0-9]+\] ?)?/u);
    const token = vocal?.[1]?.trim();
    const spoken = vocal ? text.slice(vocal[0].length).trim() : text;
    const turnCtx = readContext(body.ctx);
    const turnText = vocal && (!spoken || spoken === "Message vocal") && turnCtx.step === "repondre" ? "Message vocal" : spoken;
    const turn = relaisTurn(items, territory.name, turnText, turnCtx, species);
    let replies: WaOut[] = turn.replies;
    const action = turn.action;
    let ctx = turn.ctx;
    try {
      // Le relais a répondu de vive voix : la personne reçoit un message vocal.
      if (action?.kind === "reply") await guichetReply(session, action.key, (body.voice === true || vocal) && !/^(🎤|📷|📎) /u.test(action.text) ? `🎤 ${token ? `${token} ` : ""}${action.text}` : action.text);
      if (action?.kind === "transmit") {
        // Le message devient une situation suivie : le relais continue sur la même carte.
        const situationId = await guichetTransmit(session, action.key, action.text, action.territoryId);
        if (ctx.key === action.key) ctx = { ...ctx, key: `situation:${situationId}` };
      }
      if (action?.kind === "settle") await guichetSettle(session, action.key, action.text, action.informedBy, action.territoryId);
      if (action?.kind === "inform") await markActorInformed(session, action.situationId, action.informedBy);
      if (action?.kind === "help") await guichetHelp(session, territory.id, "Demande envoyée par WhatsApp.");
      if (action?.kind === "declare") await recordQuaiDeclaration(session, territory.id, action.declaration, "whatsapp");
      if (action?.kind === "signal") {
        await captureSignal(session, {
          channel: "terrain",
          territoryId: territory.id,
          category: "autre",
          title: action.text.length > 90 ? `${action.text.slice(0, 87).trimEnd()}…` : action.text,
          description: `Signalé par le relais du quai, sur WhatsApp : « ${action.text} »`,
          source: "Relais du quai (WhatsApp)",
          openSituation: false,
          priority: "moyenne"
        });
      }
    } catch (error) {
      if (!(error instanceof ActionError)) throw error;
      replies = [{ text: `⚠️ ${error.message}`, buttons: ["Voir la suivante", "Appeler l'équipe", "Menu"] }];
      return NextResponse.json({ replies, ctx: { ...turn.ctx, step: "menu" }, action: null });
    }
    const after = await quaiItems(territory.id, since);
    return NextResponse.json({ replies, ctx, action: action?.kind ?? null, count: after.items.length });
  } catch (error) {
    if (error instanceof SpaceAccessError) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
    if (error instanceof ActionError) return NextResponse.json({ error: error.message }, { status: 400 });
    throw error;
  }
}
