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
