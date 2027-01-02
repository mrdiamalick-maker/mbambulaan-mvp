import { test } from "node:test";
import assert from "node:assert/strict";
import { createDemoState } from "../src/data/demo-state";
import { guichetBoard } from "../src/domain/guichet";
import { guichetDashboard, hoursLabel, weeklySummary } from "../src/domain/guichet-dashboard";

test("tableau de bord du Guichet : les chiffres viennent du Guichet, rien n'est saisi à la main", () => {
  const state = createDemoState();
  const all = guichetDashboard(state, undefined, 3650);
  assert.equal(all.pending, guichetBoard(state).lists.afaire.length, "« À faire » est la liste du Guichet");
  assert.ok(all.received > 0 && all.topics.length > 0);
  assert.ok(all.quais.length > 0, "tout le littoral : un tableau quai par quai");
  const sum = all.quais.reduce((n, q) => n + q.pending, 0);
  assert.ok(sum <= all.pending);
  const joal = guichetDashboard(state, "joal", 3650);
  assert.ok(joal.received <= all.received);
  assert.equal(joal.quais.length, 0, "un quai choisi : pas de tableau quai par quai");
  assert.ok(joal.declared.length > 0, "les chiffres déclarés par le relais de Joal apparaissent");
  assert.equal(guichetDashboard(state, undefined, 7).series.length, 7);
  assert.equal(guichetDashboard(state, undefined, 30).series.length, 14, "au plus deux semaines de barres, lisibles sur un téléphone");
});

test("bilan de la semaine sur WhatsApp : court, en mots simples, sans chiffre inventé", () => {
  const state = createDemoState();
  const d = guichetDashboard(state, "joal", 7);
  const text = weeklySummary(d, "Joal-Fadiouth");
  assert.ok(text.startsWith("📊 *Bilan de la semaine · Guichet de Joal-Fadiouth*"));
  assert.ok(text.includes(`${d.received} remontée`) && text.includes(`${d.pending}`));
  assert.ok(!text.includes("\n\n\n"));
  assert.ok(text.split("\n").length <= 12);
  assert.equal(hoursLabel(undefined), "—");
  assert.equal(hoursLabel(0), "moins d'1 h");
  assert.equal(hoursLabel(72), "3 jours");
});

test("vérifié avec le CLPA : une déclaration passe de « déclaré » à « vérifié », une seule fois", async () => {
  const { applyCommand } = await import("../src/domain/rules");
  const state = createDemoState();
  const pending = state.quaiDeclarations!.find((d) => d.trust === "declaree")!;
  assert.ok(state.quaiDeclarations!.some((d) => d.trust === "verifiee_clpa"), "la démo montre déjà des chiffres vérifiés");
  const next = applyCommand(state, { type: "verify_quai_declaration", actorId: "act-clpa-mbour", declarationId: pending.id });
  const done = next.quaiDeclarations!.find((d) => d.id === pending.id)!;
  assert.equal(done.trust, "verifiee_clpa");
  assert.equal(done.verifiedBy, "act-clpa-mbour");
  assert.equal(applyCommand(next, { type: "verify_quai_declaration", actorId: "x", declarationId: pending.id }).quaiDeclarations!.find((d) => d.id === pending.id)!.verifiedBy, "act-clpa-mbour");
  assert.throws(() => applyCommand(state, { type: "verify_quai_declaration", actorId: "x", declarationId: "inconnue" }));
  const dash = guichetDashboard(next, pending.territoryId, 3650);
  assert.ok(dash.declared.some((x) => x.id === pending.id && x.verified));
});
