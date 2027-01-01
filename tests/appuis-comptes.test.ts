import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CAGNOTTES, EVENTS, appuisTotals, cagnotteMessage, eventReminder, percent } from "../src/domain/appuis";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

test("appuis : cagnottes et ateliers de démonstration, cohérents et sans intérêt", () => {
  const t = appuisTotals();
  assert.equal(t.cagnottes, CAGNOTTES.length);
  for (const c of CAGNOTTES) {
    assert.ok(c.goal > 0 && c.collected >= 0 && percent(c) <= 100, c.id);
    if (c.from.length) assert.equal(c.from.reduce((n, f) => n + f.share, 0), 100, c.id);
  }
  for (const e of EVENTS) assert.ok(e.booked <= e.seats, e.id);
  const all = JSON.stringify([CAGNOTTES, EVENTS]).toLowerCase();
  for (const word of ["intérêt", "prêt", "crédit", "dette", "cabinet"]) assert.ok(!all.includes(word), word);
  const msg = cagnotteMessage(CAGNOTTES[0]);
  assert.ok(!/https?:\/\//.test(msg), "pas de lien dans le premier message");
  assert.ok(eventReminder(EVENTS[0]).includes("« 1 »"));
  const ui = read("../src/components/appuis/Appuis.tsx");
  assert.ok(ui.includes("aucun paiement"), "la démonstration est dite");
});

test("comptes nominatifs de l'espace État : base de comptes à part, comptes de démonstration sans accès", () => {
  const repo = read("../src/server/accounts-repository.ts");
  assert.ok(repo.includes("MBAMBULAAN_COMPTES_URL") && repo.includes("isDemoAccount"));
  const login = read("../src/app/api/auth/login/route.ts");
  assert.ok(login.includes("demo: isDemoAccount(result.account)"), "un compte de démonstration ne donne jamais une vraie session");
  const team = read("../src/app/api/plateforme/equipe/route.ts");
  assert.ok(team.includes('role === "institution" || role === "partenaire"'));
  assert.ok(read("../src/app/espace-etat/page.tsx").includes("/connexion?next=/espace/etat"));
});

test("appuis conservés : contributions, réservations et cagnottes proposées passent par l'état, avec des bornes", async () => {
  const { createDemoState } = await import("../src/data/demo-state");
  const { applyCommand } = await import("../src/domain/rules");
  const { mergeAppuis } = await import("../src/domain/appuis");
  let state = createDemoState();
  state = applyCommand(state, { type: "record_appui", actorId: "visiteur", action: "give", cagnotteId: CAGNOTTES[0].id, amount: 10_000 });
  state = applyCommand(state, { type: "record_appui", actorId: "visiteur", action: "book", eventId: EVENTS[0].id });
  state = applyCommand(state, { type: "record_appui", actorId: "act-admin", action: "propose", title: "Une balance de quai", quai: "Yoff", goal: 1_000_000 });
  const merged = mergeAppuis(state.appuis);
  const first = merged.cagnottes.find((c) => c.id === CAGNOTTES[0].id)!;
  assert.equal(first.collected, CAGNOTTES[0].collected + 10_000);
  assert.equal(first.contributions, CAGNOTTES[0].contributions + 1);
  assert.equal(merged.events[0].booked, EVENTS[0].booked + 1);
  assert.equal(merged.cagnottes[0].title, "Une balance de quai", "la cagnotte proposée apparaît en premier");
  const proposed = merged.cagnottes[0].id;
  state = applyCommand(state, { type: "record_appui", actorId: "visiteur", action: "give", cagnotteId: proposed, amount: 5_000 });
  assert.equal(mergeAppuis(state.appuis).cagnottes[0].collected, 5_000);
  assert.throws(() => applyCommand(state, { type: "record_appui", actorId: "visiteur", action: "give", cagnotteId: CAGNOTTES[0].id, amount: 999 }));
  assert.throws(() => applyCommand(state, { type: "record_appui", actorId: "visiteur", action: "give", cagnotteId: "inconnue", amount: 5_000 }));
  assert.throws(() => applyCommand(state, { type: "record_appui", actorId: "x", action: "propose", title: "ab", quai: "Yoff", goal: 1_000_000 }));
  const full = EVENTS.find((e) => e.seats - e.booked >= 1)!;
  let s2 = createDemoState();
  for (let i = 0; i < full.seats - full.booked; i += 1) s2 = applyCommand(s2, { type: "record_appui", actorId: "v", action: "book", eventId: full.id });
  assert.throws(() => applyCommand(s2, { type: "record_appui", actorId: "v", action: "book", eventId: full.id }), /Complet/);
});
