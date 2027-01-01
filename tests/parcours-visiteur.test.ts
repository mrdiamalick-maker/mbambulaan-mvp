import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createDemoState } from "../src/data/demo-state";
import { impactViews } from "../src/domain/plateforme-analytics";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("l'accueil propose une seule action principale : la visite guidée, sans identifiant", () => {
  const page = read("../src/components/launch/LaunchPage.tsx") + read("../src/components/launch/home-content.ts");
  assert.ok(page.includes('href="/visite"'));
  assert.ok(page.includes("Découvrir la plateforme"));
  assert.ok(!page.includes("LiveDemo") && !page.includes("Demander une démo"), "plus de démo en direct ni de faux bouton démo");
  for (const theme of ["Emploi des jeunes", "Sécurité en mer", "Climat et littoral", "Économie bleue", "Femmes transformatrices", "Transparence"]) {
    assert.ok(page.includes(theme), theme);
  }
});

test("la visite n'ouvre la plateforme que sur des données simulées, et jamais l'administration des comptes", () => {
  const route = read("../src/app/visite/route.ts");
  assert.ok(route.includes("if (databaseUrl()) return NextResponse.redirect(`${origin}/connexion`)"));
  assert.ok(route.includes("demo: true"));
  assert.ok(read("../src/app/api/plateforme/equipe/route.ts").includes('session.role !== "administrateur" || session.demo'));
  assert.ok(read("../src/app/espace/hub/equipe/page.tsx").includes("ctx.session.demo"));
});

test("les impacts couvrent six domaines finançables, chacun avec une source et des indicateurs calculés", () => {
  const views = impactViews(createDemoState());
  assert.deepEqual(views.map((v) => v.key), ["emploi", "securite", "climat", "economie_bleue", "femmes", "gouvernance"]);
  for (const v of views) {
    assert.ok(v.source.length > 0, `${v.key} sourcé`);
    assert.equal(v.indicators.length, 3);
    assert.ok(v.levers.length > 0);
  }
});

test("chaque accueil d'espace rappelle la frontière Terrain → Coordination → État, et la Coordination montre les emplois créés", () => {
  // Le Suivi de la Coordination porte la chaîne dans ses quatre étapes.
  for (const [path, space] of [["../src/app/espace/etat/page.tsx", "etat"], ["../src/app/espace/terrain/page.tsx", "terrain"]]) {
    assert.ok(read(path).includes(`<SpaceChain current="${space}"`), path);
  }
  // Le Guichet : un seul écran de travail, rangé par étape.
  const hub = read("../src/app/espace/hub/page.tsx");
  assert.ok(hub.includes("GUICHET_LISTS") && hub.includes("guichetBoard") && hub.includes("HelpButton") && hub.includes("Listen"), "la Coordination est devenue le Guichet");
});

test("Mbàmbulaan se présente par ses quatre missions, dont l'accélérateur qui transforme les signaux en opportunités", () => {
  const page = read("../src/components/launch/home-content.ts");
  for (const m of ["Écouter chaque quai", "Prévenir les risques en mer", "Des problèmes aux opportunités", "Développer la filière"]) assert.ok(page.includes(m), m);
  assert.ok(page.includes("chaque signal devient une solution") && page.includes("accélérateur Mbàmbulaan"));
  const acc = read("../src/app/espace/etat/accelerateur/page.tsx");
  assert.ok(acc.includes("la priorisation se fait avec l'État"));
  assert.ok(acc.includes("Proposition : un Forum national"), "le forum reste une proposition");
  assert.ok(read("../src/components/plateforme/Shell.tsx").includes('href: "/espace/etat/accelerateur"'), "l'accélérateur reste visible, en onglet des projets");
});

test("les pages publiques retirées redirigent, et la connexion n'offre que deux entrées", () => {
  const config = read("../next.config.ts");
  for (const route of ['"/partager"', '"/atlas"', '"/atlas/:path*"', '"/decouvrir"', '"/decouvrir/:path*"', '"/espace/guide"']) {
    assert.ok(config.includes(`source: ${route}`), route);
  }
  const login = read("../src/app/connexion/page.tsx");
  assert.ok(login.includes('href="/visite"') && login.includes("Se connecter"));
  assert.ok(!login.includes("DEMO_ACCESS"), "plus d'accès directs de démonstration en plus de la visite");
  assert.ok(read("../src/app/contact/page.tsx").includes("SITUATION_KINDS"), "signaler une situation se fait depuis /contact");
});

test("la visite suit l'ordre du réel : le quai, le Guichet, le tableau de bord, les services — jamais l'espace État, qui est privé", () => {
  const tour = read("../src/components/plateforme/VisiteGuidee.tsx");
  const pos = (href: string) => tour.indexOf(`href: "${href}`);
  for (const href of ["/espace/terrain", "/espace/hub", "/espace/hub/tableau", "/espace/hub/services"]) assert.ok(pos(href) >= 0, href);
  assert.ok(pos("/espace/terrain") < pos("/espace/hub"));
  assert.ok(pos("/espace/hub") < pos("/espace/hub/tableau"));
  assert.ok(pos("/espace/hub/tableau") < pos("/espace/hub/services"));
  assert.ok(!tour.includes('href: "/espace/etat'), "l'espace État n'est pas dans la visite publique");
  const access = read("../src/server/plateforme-access.ts");
  assert.ok(access.includes("spacesForSession") && access.includes("ETAT_INVITE_CODE"), "l'espace État est fermé aux visiteurs sans invitation");
  assert.ok(!tour.includes("PARCOURS"), "une seule histoire, pas plusieurs parcours");
  assert.ok(tour.includes("Joal-Fadiouth"), "un fil rouge concret");
  assert.ok(read("../src/app/visite/route.ts").includes("/espace/terrain"), "la visite commence sur le terrain");
});

test("espaces simplifiés : menus courts, sans « Autres vues », chaque page fusionnée redirige", () => {
  const shell = read("../src/components/plateforme/Shell.tsx");
  assert.ok(!shell.includes("moreNav") && !shell.includes("more: true"), "plus de menu caché");
  const config = read("../next.config.ts");
  for (const route of ["/espace/etat/atlas", "/espace/etat/territoires", "/espace/etat/priorites", "/espace/etat/tableaux", "/espace/hub/situations", "/espace/terrain/dispositifs"]) {
    assert.ok(config.includes(`source: "${route}"`), route);
  }
  assert.ok(read("../src/app/espace/etat/page.tsx").includes("<AtlasPro"), "la vue nationale, c'est l'Atlas");
});
