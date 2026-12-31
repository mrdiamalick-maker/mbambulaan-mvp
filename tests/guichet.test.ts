import { test } from "node:test";
import assert from "node:assert/strict";
import { createDemoState } from "../src/data/demo-state";
import { GUICHET_STAGES, guichetBoard } from "../src/domain/guichet";

test("Guichet : trois étapes, chaque élément une seule fois, des gestes cohérents", () => {
  const state = createDemoState();
  const { stages, old, all } = guichetBoard(state);
  assert.deepEqual(GUICHET_STAGES.map((s) => s.key), ["nouveau", "cours", "regle"]);
  const listed = [...Object.values(stages).flat(), ...old];
  assert.equal(new Set(listed.map((i) => i.key)).size, listed.length, "aucun doublon");
  assert.equal(listed.length, all.length);
  for (const s of state.situations) assert.equal(listed.filter((i) => i.key === `situation:${s.id}`).length, 1, s.id);
  for (const i of stages.regle) {
    assert.equal(i.canSettle, false, "ce qui est réglé ne se règle pas deux fois");
    assert.equal(i.canTransmit, false);
  }
  for (const i of listed.filter((x) => x.kind === "relation")) assert.equal(i.canSettle, false, "une mise en relation se valide, elle ne se règle pas");
  for (const i of listed.filter((x) => x.transmitted)) assert.equal(i.canTransmit, false, "on ne transmet pas deux fois à l'État");
});
