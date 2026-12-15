import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getRoleLandingScreen, ROLES } from "../src/v3-template/data/roles";
import { isScreenKey } from "../src/v3-template/types";

const nextConfig = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
const middleware = readFileSync(new URL("../src/middleware.ts", import.meta.url), "utf8");
const appEntry = readFileSync(new URL("../src/app/app/page.tsx", import.meta.url), "utf8");
const etatLayout = readFileSync(new URL("../src/app/etat/layout.tsx", import.meta.url), "utf8");
const privateV3Page = readFileSync(new URL("../src/app/private-v3/page.tsx", import.meta.url), "utf8");

// Décembre 2026 : la plateforme Terrain · Hub · État (/espace) remplace les
// anciens espaces. Toute ancienne adresse y est redirigée.
test("les anciens espaces (/etat, /private-v3, /app) redirigent vers /espace", () => {
  assert.match(nextConfig, /source: "\/private-v3", destination: "\/espace\/etat"/);
  assert.match(nextConfig, /source: "\/etat", destination: "\/espace\/etat"/);
  assert.match(nextConfig, /source: "\/app\/:path\*", destination: "\/espace"/);
  assert.match(privateV3Page, /redirect\("\/etat"\)/);
  assert.match(etatLayout, /currentSession\(\)/);
});

test("la connexion institutionnelle via /app aboutit au nouvel /etat", () => {
  assert.match(appEntry, /session\?\.role === "institution"\) redirect\("\/etat"\)/);
  assert.doesNotMatch(appEntry, /institution"\) redirect\("\/app\/etat"\)/);
});

test("les deep links V3 n'acceptent que les dix écrans connus (G2.1 : + territoires/opportunites)", () => {
  for (const screen of ["brief", "atlas", "territoires", "opportunites", "situations", "arbitrages", "programmes", "resultats", "flux", "sources"]) {
    assert.equal(isScreenKey(screen), true, `${screen} doit être reconnu`);
  }
  assert.equal(isScreenKey("inconnu"), false);
  assert.equal(isScreenKey(undefined), false);
});

test("les trois perspectives institutionnelles et leurs priorités de navigation restent présentes", () => {
  // ARCHITECTURE RECOVERY R1 — la navigation unifiée (G2.1/G2.3) n'était
  // pas une évolution validée de l'architecture V5 par rôle mais un
  // remplacement non arbitré. Restauration de la structure V5 différenciée
  // par rôle (identique à main@8721017), avec un seul ajout validé :
  // "opportunites". "territoires" ne revient pas en navigation primaire —
  // drill-down uniquement depuis Atlas (cf. App.tsx, onOpenTerritoire).
  assert.equal(getRoleLandingScreen("ministre"), "brief");
  assert.equal(getRoleLandingScreen("programme"), "programmes");
  assert.equal(getRoleLandingScreen("coordination"), "flux");
  assert.deepEqual(ROLES.ministre.main, ["brief", "atlas", "opportunites", "situations", "arbitrages", "programmes", "resultats"]);
  assert.deepEqual(ROLES.ministre.sec, ["flux", "sources"]);
  assert.deepEqual(ROLES.programme.main, ["programmes", "opportunites", "resultats", "atlas", "situations", "brief"]);
  assert.deepEqual(ROLES.programme.sec, ["arbitrages", "flux", "sources"]);
  assert.deepEqual(ROLES.coordination.main, ["flux", "situations", "atlas", "opportunites", "programmes", "brief"]);
  assert.deepEqual(ROLES.coordination.sec, ["arbitrages", "sources"]);
  for (const role of ["ministre", "programme", "coordination"] as const) {
    assert.ok(!ROLES[role].main.includes("territoires"), `"territoires" ne doit pas revenir en navigation primaire pour ${role}`);
  }
});
