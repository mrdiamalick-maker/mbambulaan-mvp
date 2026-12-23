import assert from "node:assert/strict";
import test from "node:test";
import { createDemoState } from "../src/data/demo-state";
import { applyCommand } from "../src/domain/rules";
import {
  businessInteractions,
  decisionQueue,
  infrastructureRows,
  infrastructureTotals,
  needGroups,
  opportunityTracks,
  programmeViews,
  signalChain,
  situationTrace,
  territorySummaries
} from "../src/domain/plateforme";
import { hubCounts, liveFeed } from "../src/domain/plateforme-live";
import type { ProductState } from "../src/domain/types";

const PHONE = "221770001001";
const NOW = "2026-12-14T09:00:00.000Z";

function receive(state: ProductState, rawContent: string, key: string) {
  return applyCommand(state, {
    type: "receive_channel_message",
    channel: "whatsapp",
    channelAddress: PHONE,
    messageType: "texte",
    rawContent,
    receivedAt: NOW,
    externalMessageId: key
  });
}

test("la chaîne du signal au résultat ne compte que des objets réels", () => {
  const state = createDemoState();
  const chain = signalChain(state);
  assert.deepEqual(chain.map((c) => c.key), ["signaux", "situations", "decisions", "resultats"]);
  // Un signal tiré d'un message n'est pas compté deux fois.
  assert.equal(chain[0].value, state.signals.filter((s) => s.sourceRef?.objectType !== "terrain_interaction").length + businessInteractions(state).filter((i) => i.intent !== "non_classifie").length);
  assert.equal(chain[1].value, state.situations.length);
  assert.equal(chain[2].value, state.decisions.length);
  assert.ok(chain[3].value <= chain[1].value, "jamais plus de situations réglées que de situations");
});

test("les messages d'inscription ne gonflent pas les signaux", () => {
  let state = createDemoState();
  state = receive(state, "Bonjour", "m1");
  assert.equal(state.terrainInteractions.length, 1);
  assert.equal(businessInteractions(state).length, 0);
  assert.equal(signalChain(state)[0].value, state.signals.length);
  assert.equal(liveFeed(state).some((item) => item.live), false);
});

test("chaque territoire est résumé avec des comptes cohérents", () => {
  const state = createDemoState();
  const summaries = territorySummaries(state);
  assert.equal(summaries.length, state.territories.length);
  const totalInfra = summaries.reduce((sum, t) => sum + t.infrastructures.total, 0);
  assert.equal(totalInfra, state.infrastructures.length);
  for (const t of summaries) {
    assert.equal(t.infrastructures.total, t.infrastructures.operationnelle + t.infrastructures.fragile + t.infrastructures.indisponible);
  }
  // Les territoires critiques passent en premier.
  assert.equal(summaries[0].health, "critique");
});

test("les infrastructures en difficulté sont listées en tête et totalisées", () => {
  const state = createDemoState();
  const rows = infrastructureRows(state);
  assert.notEqual(rows[0].status, "operationnelle");
  const totals = infrastructureTotals(rows);
  assert.equal(totals.total, state.infrastructures.length);
  assert.equal(totals.operationnelle + totals.fragile + totals.indisponible, totals.total);
  assert.ok(rows.every((r) => r.ageDays >= 0));
});

test("les besoins regroupés couvrent toutes les demandes", () => {
  const state = createDemoState();
  const groups = needGroups(state);
  const total = groups.reduce((sum, g) => sum + g.open + g.covered, 0);
  assert.equal(total, state.serviceRequests.length);
});

test("les pistes économiques ne revendiquent ni partenaire ni engagement", () => {
  const tracks = opportunityTracks(createDemoState());
  assert.equal(tracks.length, 5);
  assert.deepEqual(tracks.map((t) => t.id), ["froid", "coproduits", "quais", "mer", "formation"]);
  for (const track of tracks) assert.ok(track.evidence.every((e) => Number.isFinite(e.value) && e.value >= 0));
});

test("un programme sans budget chiffré reste « à estimer », jamais zéro", () => {
  const views = programmeViews(createDemoState());
  const unpriced = views.filter((v) => v.budgetStatus === "a_estimer");
  assert.ok(unpriced.length > 0);
  for (const v of unpriced) assert.equal(v.budgetFcfa, null);
});

test("la file des décisions : d'abord ce que la Coordination a transmis, puis par priorité", () => {
  const queue = decisionQueue(createDemoState());
  const rank = { critique: 0, haute: 1, moyenne: 2, faible: 3 } as const;
  for (let i = 1; i < queue.length; i += 1) {
    assert.ok(Number(queue[i - 1].escalated) >= Number(queue[i].escalated));
    if (queue[i - 1].escalated === queue[i].escalated) assert.ok(rank[queue[i - 1].priority] <= rank[queue[i].priority]);
  }
});

test("le flux de la Coordination : chaque élément a une fiche, et une action tant qu'aucune situation n'est ouverte", () => {
  const state = createDemoState();
  const feed = liveFeed(state, 200);
  assert.ok(feed.length > 0);
  for (const item of feed) {
    assert.ok(item.href.startsWith("/espace/hub/recu/"));
    if (!item.situationId) assert.ok(item.openable, `aucune action pour ${item.id}`);
  }
  assert.equal(new Set(feed.map((f) => f.id)).size, feed.length);
});

test("la trace d'une situation part du signal et inclut ses décisions", () => {
  const state = createDemoState();
  const trace = situationTrace(state, "sit-glace");
  assert.ok(trace);
  const kinds = trace!.steps.map((s) => s.kind);
  assert.equal(kinds[0], "signal");
  assert.ok(kinds.includes("situation"));
  assert.ok(kinds.includes("decision"));
});

test("une réponse de coordination s'ajoute à la conversation sans créer de signal", () => {
  let state = createDemoState();
  state = receive(state, "Bonjour", "o1");
  state = receive(state, "Awa", "o2");
  state = receive(state, "2", "o3");
  state = receive(state, "Mbour", "o4");
  const interactionsBefore = state.terrainInteractions.length;
  const conversation = state.conversations.find((c) => c.channelAddress === PHONE)!;
  const messagesBefore = conversation.messages.length;
  state = applyCommand(state, { type: "receive_coordination_reply", channel: "whatsapp", channelAddress: PHONE, rawContent: "Oui", receivedAt: NOW });
  const after = state.conversations.find((c) => c.channelAddress === PHONE)!;
  assert.equal(after.messages.length, messagesBefore + 1);
  assert.equal(after.messages.at(-1)?.direction, "inbound");
  assert.equal(state.terrainInteractions.length, interactionsBefore);
  assert.equal(hubCounts(state).contacts, 1);
});

test("une réponse de coordination exige un contact inscrit", () => {
  assert.throws(() =>
    applyCommand(createDemoState(), { type: "receive_coordination_reply", channel: "whatsapp", channelAddress: "221700000000", rawContent: "Oui", receivedAt: NOW })
  );
});

test("les scénarios terrain passent par le vrai pipeline et couvrent chaque quai", async () => {
  const { applyDemoTerrainScenarios } = await import("../src/data/demo-terrain-scenarios");
  const { promiseProof } = await import("../src/domain/plateforme");
  const state = applyDemoTerrainScenarios(createDemoState(), Date.parse("2026-12-14T12:00:00Z"));
  const voices = businessInteractions(state);
  assert.ok(voices.length >= 40);
  // Aucun « Oui » égaré : chaque message d'un acteur inscrit porte une intention.
  assert.equal(voices.filter((i) => i.intent === "non_classifie").length, 0);
  const statuses = new Set(state.terrainCoordinations.map((c) => c.status));
  for (const status of ["terminee", "connectee", "echouee", "proposee"]) assert.ok(statuses.has(status as never), status);
  assert.ok(state.terrainMatches.some((m) => !state.terrainCoordinations.some((c) => c.matchId === m.id)), "au moins une correspondance reste à traiter par le Hub");
  assert.equal(promiseProof(state).voir[0].value, `${state.territories.length} / ${state.territories.length}`);
  // Rejouer les scénarios ne les duplique pas.
  assert.equal(applyDemoTerrainScenarios(state).terrainInteractions.length, state.terrainInteractions.length);
});

test("la bêta démarre vide : référentiel seul, aucun contenu de démonstration", async () => {
  const { createBetaState } = await import("../src/data/beta-state");
  const state = createBetaState();
  assert.equal(state.territories.length, 18);
  assert.ok(state.sites.length > 0);
  for (const key of ["signals", "situations", "decisions", "initiatives", "infrastructures", "terrainInteractions", "organizations", "landings"] as const) {
    assert.equal((state[key] as unknown[]).length, 0, key);
  }
  assert.deepEqual(state.actors.map((a) => a.role), ["administrateur"]);
  assert.ok(state.territories.every((t) => t.activity === "stable"));
  const { territorySummaries: summaries, promiseProof: proof } = await import("../src/domain/plateforme");
  assert.ok(summaries(state).every((t) => t.health === "stable"));
  assert.equal(proof(state).developper[0].value, "0 / 5");
});

test("register_actor inscrit une personne réelle, jamais deux fois", () => {
  let state = createDemoState();
  state = applyCommand(state, { type: "register_actor", actorId: "act-admin", newActorId: "act-test-1", name: "Fatou Ndiaye", role: "institution", territoryIds: ["joal", "inconnu"] });
  const actor = state.actors.find((a) => a.id === "act-test-1");
  assert.equal(actor?.name, "Fatou Ndiaye");
  assert.deepEqual(actor?.territoryIds, ["joal"]);
  assert.throws(() => applyCommand(state, { type: "register_actor", actorId: "act-admin", newActorId: "act-test-1", name: "X", role: "institution", territoryIds: [] }));
  assert.throws(() => applyCommand(state, { type: "register_actor", actorId: "act-admin", newActorId: "act-test-2", name: "  ", role: "institution", territoryIds: [] }));
});
