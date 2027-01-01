import { test } from "node:test";
import assert from "node:assert/strict";
import { createDemoState } from "../src/data/demo-state";
import { GUICHET_REPLIES, GUICHET_RESULTS, guichetBoard } from "../src/domain/guichet";
import { START, relaisItems, relaisTurn } from "../src/domain/guichet-whatsapp";
import { declarationSpecies, declarationText, quaiDeclarationBoard, readChoices, readNumber } from "../src/domain/quai-declarations";
import { applyCommand } from "../src/domain/rules";

const state = createDemoState();
const items = relaisItems(guichetBoard(state).lists.afaire, "joal");

test("Guichet WhatsApp : le menu dit combien il y a à faire, avec trois boutons", () => {
  assert.ok(items.length > 0, "il y a des choses à faire à Joal");
  assert.ok(items.every((i) => i.kind !== "relation" && i.territoryId === "joal"));
  const turn = relaisTurn(items, "Joal-Fadiouth", "Bonjour");
  assert.match(turn.replies[0].text, /Guichet de Joal-Fadiouth/);
  assert.equal(turn.replies[0].buttons?.length, 3);
  for (const r of [turn, ...items.map(() => turn)]) assert.ok((r.replies[0].buttons?.length ?? 0) <= 3, "3 boutons au plus, comme WhatsApp");
});

test("Guichet WhatsApp : voir, répondre avec un chiffre, puis régler", () => {
  const first = relaisTurn(items, "Joal-Fadiouth", "Voir la suivante", START);
  assert.equal(first.ctx.step, "item");
  assert.deepEqual(first.replies[0].buttons, ["Répondre", "Envoyer à l'État", "C'est réglé"]);
  const item = items.find((i) => i.key === first.ctx.key)!;

  const reply = relaisTurn(items, "Joal-Fadiouth", "Répondre", first.ctx);
  if (item.replyTo) {
    assert.equal(reply.ctx.step, "repondre");
    const sent = relaisTurn(items, "Joal-Fadiouth", "1", reply.ctx);
    assert.deepEqual(sent.action, { kind: "reply", key: item.key, text: GUICHET_REPLIES[0], actor: item.actor });
  } else {
    assert.match(reply.replies[0].text, /n'a pas WhatsApp/);
    assert.equal(reply.action, undefined);
  }

  const settle = relaisTurn(items, "Joal-Fadiouth", "C'est réglé", first.ctx);
  assert.equal(settle.ctx.step, "regle");
  const result = relaisTurn(items, "Joal-Fadiouth", "2", settle.ctx);
  if (item.replyTo) assert.equal(result.action?.kind, "settle");
  else {
    assert.equal(result.ctx.step, "regle_comment");
    const how = relaisTurn(items, "Joal-Fadiouth", "Je l'ai appelée", result.ctx);
    assert.deepEqual(how.action, { kind: "settle", key: item.key, text: GUICHET_RESULTS[1], informedBy: "appel", territoryId: item.territoryId, actor: item.actor });
  }
});

test("Guichet WhatsApp : la suivante ne repasse pas par la même carte", () => {
  let ctx = START;
  const shown: string[] = [];
  for (let i = 0; i < Math.min(items.length, 5); i += 1) {
    const turn = relaisTurn(items, "Joal-Fadiouth", "Voir la suivante", ctx);
    shown.push(turn.ctx.key!);
    ctx = turn.ctx;
  }
  assert.equal(new Set(shown).size, shown.length);
});

test("Guichet WhatsApp : signaler, demander de l'aide, et jamais laissé sans réponse", () => {
  const ask = relaisTurn(items, "Joal-Fadiouth", "Signaler un problème");
  assert.equal(ask.ctx.step, "signaler");
  const said = relaisTurn(items, "Joal-Fadiouth", "La pompe à eau est en panne", ask.ctx);
  assert.deepEqual(said.action, { kind: "signal", text: "La pompe à eau est en panne" });
  assert.deepEqual(relaisTurn(items, "Joal-Fadiouth", "aide").action, { kind: "help" });
  const lost = relaisTurn(items, "Joal-Fadiouth", "zzz");
  assert.match(lost.replies[0].text, /pas compris/);
  assert.ok(lost.replies.some((r) => r.buttons?.includes("Appeler l'équipe")), "le bouton d'aide est toujours là");
});

const species = declarationSpecies(state);

test("Déclarations WhatsApp : pirogues sorties, en un chiffre", () => {
  const menu = relaisTurn(items, "Joal-Fadiouth", "Déclarer la journée", START, species);
  assert.equal(menu.ctx.step, "decl_menu");
  const ask = relaisTurn(items, "Joal-Fadiouth", "1", menu.ctx, species);
  assert.equal(ask.ctx.step, "decl_sorties");
  const done = relaisTurn(items, "Joal-Fadiouth", "40 pirogues", ask.ctx, species);
  assert.deepEqual(done.action, { kind: "declare", declaration: { kind: "sorties", pirogues: 40 } });
  assert.equal(done.ctx.step, "menu");
  const zero = relaisTurn(items, "Joal-Fadiouth", "0", ask.ctx, species);
  assert.deepEqual(zero.action, { kind: "declare", declaration: { kind: "sorties", pirogues: 0 } }, "0 pirogue est un vrai chiffre (mauvais temps)");
});

test("Déclarations WhatsApp : débarquement avec espèces et quantité", () => {
  let turn = relaisTurn(items, "Joal-Fadiouth", "2", { ...START }, species);
  turn = relaisTurn(items, "Joal-Fadiouth", "2", turn.ctx, species);
  assert.equal(turn.ctx.step, "decl_deb_pirogues");
  turn = relaisTurn(items, "Joal-Fadiouth", "35", turn.ctx, species);
  turn = relaisTurn(items, "Joal-Fadiouth", "1 et 6", turn.ctx, species);
  turn = relaisTurn(items, "Joal-Fadiouth", "4", turn.ctx, species);
  assert.deepEqual(turn.action, { kind: "declare", declaration: { kind: "debarquement", pirogues: 35, speciesIds: [species[0].id, species[5].id], quantityBand: "plus_5000" } });
});

test("Déclarations WhatsApp : un mauvais chiffre redemande, sans rien enregistrer", () => {
  const ask = relaisTurn(items, "Joal-Fadiouth", "1", { ...START, step: "decl_menu", decl: {} }, species);
  const bad = relaisTurn(items, "Joal-Fadiouth", "beaucoup", ask.ctx, species);
  assert.equal(bad.action, undefined);
  assert.equal(bad.ctx.step, "decl_sorties");
  assert.equal(readNumber("environ 1 500 francs"), 1500);
  assert.deepEqual(readChoices("1, 3 et 9", 8), [1, 3]);
});

test("Déclarations : enregistrées par quai, visibles côté État, bornées", () => {
  const next = applyCommand(state, { type: "record_quai_declaration", actorId: "act-relais-joal", territoryId: "joal", kind: "prix", channel: "whatsapp", speciesIds: ["sp-thiof"], priceFcfaKg: 3400 });
  const board = quaiDeclarationBoard(next);
  const joal = board.find((r) => r.territoryId === "joal")!;
  assert.equal(declarationText(next, joal.row.prix!).replace(/\s/g, " "), "Thiof : 3 400 FCFA le kilo");
  assert.throws(() => applyCommand(state, { type: "record_quai_declaration", actorId: "act-relais-joal", territoryId: "joal", kind: "sorties", channel: "whatsapp", pirogues: 99999 }));
  assert.throws(() => applyCommand(state, { type: "record_quai_declaration", actorId: "act-relais-joal", territoryId: "nulle-part", kind: "sorties", channel: "whatsapp", pirogues: 3 }));
});

test("Pirogues : reconnues par leur nom ou leur numéro (simulation), sinon celles encore en mer", async () => {
  const { matchPirogue } = await import("../src/domain/pirogues");
  const byName = matchPirogue(state, "saint-louis", "La pirogue Naatangué n'est pas rentrée");
  assert.equal(byName?.recognized, true);
  assert.equal(byName?.list[0].registration, "DEMO-SN-SAINTL-043");
  const byNumber = matchPirogue(state, "saint-louis", "la pirogue numéro 043 est en retard");
  assert.equal(byNumber?.list[0].name, "Naatangué Saint-Louis");
  const unknown = matchPirogue(state, "saint-louis", "une pirogue n'est pas rentrée");
  assert.equal(unknown?.recognized, false);
  assert.ok(unknown!.list.every((p) => p.atSea), "sans nom, on ne propose que les pirogues encore en mer");
  assert.equal(matchPirogue(state, "saint-louis", "40 pirogues sorties")?.recognized, false, "un simple nombre n'est pas un numéro de pirogue");
});
