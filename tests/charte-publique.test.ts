import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Charte Mbàmbulaan (décembre 2026) : le système public n'utilise plus
// l'ancienne palette terre-cuite / crème.
test("la palette publique suit la Charte Mbàmbulaan (nuit, bleu ciel, gris clair ; ni terre-cuite ni crème)", () => {
  const css = readFileSync(new URL("../src/app/public-design-system.css", import.meta.url), "utf8");
  assert.ok(css.includes("--pub-deep-900: #042442;"));
  assert.ok(css.includes("--pub-turquoise-400: #009bd1;"));
  assert.ok(css.includes("--pub-ivory-100: #f6f6f6;"));
  assert.ok(!/#b6522f|#f7f3e9/i.test(css));
});

test("les anciens espaces et pages retirées redirigent vers la plateforme actuelle", () => {
  const config = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  for (const [source, destination] of [
    ["/etat", "/espace/etat"],
    ["/app/:path*", "/espace"],
    ["/private-v3", "/espace/etat"],
    ["/solutions", "/contact?profil=signaler"],
    ["/opportunites", "/mbambulaan"]
  ]) {
    assert.ok(config.includes(`source: "${source}", destination: "${destination}"`), `${source} → ${destination}`);
  }
});
