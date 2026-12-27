import assert from "node:assert/strict";
import test from "node:test";
import { matchMenuKeyword, menuReply } from "../src/domain/whatsapp-menu";

test("les mots du menu sont reconnus simplement, le reste n'est pas un mot du menu", () => {
  assert.equal(matchMenuKeyword("Menu"), "menu");
  assert.equal(matchMenuKeyword(" aide ! "), "menu");
  assert.equal(matchMenuKeyword("SUIVI"), "suivi");
  assert.equal(matchMenuKeyword("Services"), "services");
  assert.equal(matchMenuKeyword("État"), "etat");
  assert.equal(matchMenuKeyword("La machine à glace est en panne"), undefined);
  assert.equal(matchMenuKeyword("stop"), undefined);
});

test("les réponses du menu sont courtes et honnêtes", () => {
  const ctx = { name: "Awa", report: { title: "Machine à glace", step: "Situation suivie" }, services: [{ title: "Visites de quai", statusLabel: "Confirmée", reference: "MBA-SRV-2026-ABC123" }], dispositifs: ["Gilets de sauvetage"] };
  assert.match(menuReply("menu", ctx), /SUIVI/);
  assert.match(menuReply("suivi", ctx), /MBA-SRV-2026-ABC123 \) : Confirmée|MBA-SRV-2026-ABC123\) : Confirmée/);
  assert.match(menuReply("suivi", { services: [], dispositifs: [] }), /pas de demande en cours/);
  assert.match(menuReply("services", ctx), /part revient toujours au quai/);
  assert.match(menuReply("etat", ctx), /Gilets de sauvetage/);
});
