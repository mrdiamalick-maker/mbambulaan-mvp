import { test } from "node:test";
import assert from "node:assert/strict";
import { renderReplyText } from "@/channels/message-templates";
import { relaisTurn, repliesFor } from "@/domain/guichet-whatsapp";
import type { GuichetItem } from "@/domain/guichet";

test("le pêcheur reçoit un accueil clair, puis un accusé de réception qui dit où est son message", () => {
  const welcome = renderReplyText({ kind: "welcome", firstName: "Ibrahima", territoryLabel: "Saint-Louis" }, []);
  assert.match(welcome, /Merci Ibrahima, votre numéro est enregistré au Guichet du quai de Saint-Louis/);
  assert.match(welcome, /Rien ne se perd/);
  const receipt = renderReplyText({ kind: "confirm_interpretation", intentLabel: "Signal", subject: "sécurité en mer", territoryLabel: "Saint-Louis" }, []);
  assert.match(receipt, /arrivé au Guichet de Saint-Louis/);
  assert.match(receipt, /secours en mer/);
  assert.doesNotMatch(receipt, /J'ai compris/);
  assert.doesNotMatch(renderReplyText({ kind: "ack" }, []), /^Message bien reçu\. Merci\.$/);
});

const sea: GuichetItem = {
  key: "message:m1", kind: "message", id: "m1", stage: "nouveau", type: "Signal", title: "Sécurité en mer à Saint-Louis", territory: "Saint-Louis", territoryId: "saint-louis",
  channel: "WhatsApp", actor: "Ibrahima", at: "2027-01-02T10:00:00Z", urgent: true, said: "La pirogue n'est pas rentrée", history: [], replyTo: "+221", canTransmit: true, canSettle: true,
  transmitted: false, informed: false
};

test("le relais choisit dans une liste de réponses qui ont du sens pour ce message", () => {
  assert.ok(repliesFor(sea).some((r) => /services de l'État/.test(r)));
  const turn = relaisTurn([sea], "Saint-Louis", "Répondre", { step: "item", key: sea.key, seen: [sea.key] });
  assert.deepEqual(turn.replies[0].choices, repliesFor(sea));
  const sent = relaisTurn([sea], "Saint-Louis", repliesFor(sea)[0], turn.ctx);
  assert.equal(sent.action?.kind, "reply");
  assert.ok(sent.replies[0].buttons?.includes("Envoyer à l'État"), "après avoir répondu, on propose d'envoyer à l'État");
  const settle = relaisTurn([sea], "Saint-Louis", "C'est réglé", { step: "item", key: sea.key, seen: [] });
  assert.ok(settle.replies[0].choices?.some((c) => /pirogue est rentrée/.test(c)), "pas de « c'est réparé » pour une pirogue");
});
