import { test } from "node:test";
import assert from "node:assert/strict";
import { createDemoState } from "../src/data/demo-state";
import { GUICHET_REPLIES, GUICHET_RESULTS, guichetBoard } from "../src/domain/guichet";
import { START, relaisItems, relaisTurn } from "../src/domain/guichet-whatsapp";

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
  assert.ok(lost.replies[0].buttons?.includes("Appeler l'équipe"));
});
