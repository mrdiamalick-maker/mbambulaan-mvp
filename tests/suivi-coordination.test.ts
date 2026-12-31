import { test } from "node:test";
import assert from "node:assert/strict";
import { createDemoState } from "../src/data/demo-state";
import { SUIVI_STAGES, suiviBoard } from "../src/domain/suivi-coordination";

test("Suivi : chaque élément est à une seule étape, avec une seule action", () => {
  const state = createDemoState();
  const { stages, counts } = suiviBoard(state);
  assert.deepEqual(SUIVI_STAGES.map((s) => s.key), ["traiter", "cours", "prevenir", "termine"]);
  const all = [...Object.values(stages).flat(), ...suiviBoard(state).older];
  assert.equal(new Set(all.map((i) => i.id)).size, all.length, "aucun doublon");
  for (const s of state.situations) assert.equal(all.filter((i) => i.id === `sit-${s.id}`).length, 1, s.id);
  for (const key of Object.keys(counts) as Array<keyof typeof counts>) assert.equal(counts[key], stages[key].length);
  assert.ok(stages.prevenir.every((i) => i.action?.kind === "inform"), "à prévenir : le bouton Prévenu");
  assert.ok(stages.traiter.every((i) => i.action), "à traiter : toujours une action");
  assert.ok(stages.traiter.every((i) => !i.old), "les messages anciens sont rangés à part");
});
