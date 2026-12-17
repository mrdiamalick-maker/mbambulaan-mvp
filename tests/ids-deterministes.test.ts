import test from "node:test";
import assert from "node:assert/strict";
import { createDemoState } from "../src/data/demo-state";
import { applyDemoProgramOpportunities } from "../src/data/demo-program-opportunities";
import { applyDemoTerrainScenarios } from "../src/data/demo-terrain-scenarios";
import { applyDemoHistory, shiftDemoDates } from "../src/data/demo-history";
import { withDeterministicIds, uid } from "../src/domain/uid";

const build = () => withDeterministicIds(() => applyDemoHistory(applyDemoTerrainScenarios(shiftDemoDates(applyDemoProgramOpportunities(createDemoState(), "act-coordinateur")))));

test("le monde de démonstration a les mêmes identifiants sur toutes les instances", () => {
  const a = build();
  const b = build();
  assert.deepEqual(a.situations.map((s) => s.id), b.situations.map((s) => s.id));
  assert.ok(a.situations.length > 10);
});

test("hors démonstration, les identifiants restent aléatoires", () => {
  assert.notEqual(uid(), uid());
});
