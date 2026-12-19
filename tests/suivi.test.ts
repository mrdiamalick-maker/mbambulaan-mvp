import test from "node:test";
import assert from "node:assert/strict";
import { createDemoState } from "../src/data/demo-state";
import { applyCommand } from "../src/domain/rules";
import { followItem, followItems } from "../src/domain/suivi";

test("« Mon suivi » : un signal saisi est suivi jusqu'à l'État une fois la situation ouverte", () => {
  let state = createDemoState();
  const territoryId = state.territories[0].id;
  const actorId = state.actors.find((a) => a.role === "coordinateur")?.id ?? state.actors[0].id;
  const known = new Set(state.signals.map((s) => s.id));
  state = applyCommand(state, { type: "create_signal", actorId, territoryId, title: "Machine à glace en panne", description: "Arrêt complet", channel: "poste_quai", category: "infrastructure" });
  const signal = state.signals.find((s) => !known.has(s.id));
  assert.ok(signal);

  const before = followItem(state, { type: "signal", id: signal.id });
  assert.equal(before.found, true);
  assert.equal(before.terrain.done, true);
  assert.equal(before.coordination.done, false);
  assert.equal(before.etat.href, undefined);

  state = applyCommand(state, { type: "promote_signal_to_situation", actorId, signalId: signal.id, priority: "haute" });
  const after = followItem(state, { type: "signal", id: signal.id });
  const situation = state.situations.find((s) => s.signalIds.includes(signal.id));
  assert.ok(situation);
  assert.equal(after.coordination.href, `/espace/hub/situations/${situation.id}`);
  assert.equal(after.etat.href, `/espace/etat/chaine/${situation.id}`);
});

test("« Mon suivi » : une saisie disparue est signalée sans erreur", () => {
  const [item] = followItems(createDemoState(), [{ type: "interaction", id: "inconnue" }]);
  assert.equal(item.found, false);
});
