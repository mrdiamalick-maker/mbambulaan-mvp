import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { QUAIS_MUSEE } from "../src/domain/musee";
import { CAGNOTTES, EVENTS } from "../src/domain/appuis";
import { QUAIS as FORM_QUAIS } from "../src/domain/services";

test("musée des quais : 4 quais sourcés, chacun avec un rendez-vous et une cagnotte, sans sujet sensible", () => {
  assert.deepEqual(QUAIS_MUSEE.map((q) => q.slug), ["saint-louis", "kayar", "yoff", "joal-fadiouth"], "du nord au sud");
  for (const q of QUAIS_MUSEE) {
    assert.ok(q.sources.length >= 3 && q.sources.every((s) => s.url.startsWith("https://")), `${q.slug} : sources publiques`);
    assert.ok(q.identity.length >= 4 && q.toSee.length === 4, q.slug);
    assert.ok(EVENTS.some((e) => e.quai === q.quai), `${q.slug} : au moins un rendez-vous`);
    assert.ok(CAGNOTTES.some((c) => c.quai === q.quai), `${q.slug} : une cagnotte`);
    assert.ok(FORM_QUAIS.includes(q.quai), `${q.slug} : réservable dans le formulaire`);
    const text = JSON.stringify(q).toLowerCase();
    for (const word of ["émigr", "migration clandestine", "mosquée", "mausolée", "église", "cimetière", "chrétien", "musulman"]) assert.ok(!text.includes(word), `${q.slug} : pas de « ${word} »`);
  }
  const nav = readFileSync(new URL("../src/components/site/SiteChrome.tsx", import.meta.url), "utf8");
  assert.ok(nav.includes('{ href: "/quais", label: "Les quais" }'));
  assert.ok(readFileSync(new URL("../src/app/quais/[slug]/page.tsx", import.meta.url), "utf8").includes("Photo d&apos;illustration"), "les photos sont dites d'illustration");
});
