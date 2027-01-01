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
