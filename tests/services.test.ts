import assert from "node:assert/strict";
import test from "node:test";
import { SERVICES, ServiceInputError, advanceService, publicServiceView, serviceMessage, validateServiceInput, simulatedServiceOrders, type ServiceOrder } from "../src/domain/services";

const base = { service: "visite", contactName: "Awa", phone: "+221 77 000 00 00", consent: true, details: { quai: "Joal-Fadiouth", date: "2027-01-15", personnes: "12", public: "Une école ou une classe" } };

test("chaque service a une action et des champs", () => {
  assert.equal(SERVICES.length, 6);
  for (const s of SERVICES) assert.ok(s.action && s.fields.length > 0);
});

test("une demande valide est acceptée, une demande incomplète refusée", () => {
  const ok = validateServiceInput(base);
  assert.equal(ok.details.personnes, "12");
  assert.throws(() => validateServiceInput({ ...base, details: { ...base.details, quai: "" } }), ServiceInputError);
  assert.throws(() => validateServiceInput({ ...base, consent: false }), ServiceInputError);
  assert.throws(() => validateServiceInput({ ...base, phone: "", email: "" }), ServiceInputError);
  assert.throws(() => validateServiceInput({ ...base, details: { ...base.details, personnes: "-3" } }), ServiceInputError);
  assert.throws(() => validateServiceInput({ ...base, service: "inconnu" }), ServiceInputError);
});

test("le parcours de bout en bout respecte les étapes et la part du quai", () => {
  const order: ServiceOrder = { ...validateServiceInput(base), id: "x", reference: "MBA-SRV-2026-ABC123", createdAt: "2026-12-27T10:00:00Z", status: "recue", history: [{ at: "2026-12-27T10:00:00Z", status: "recue" }] };
  assert.throws(() => advanceService(order, "realisee", undefined, "Coordination"), ServiceInputError);
  const c = advanceService(order, "confirmee", "On vous attend", "Coordination");
  const p = advanceService(c, "planifiee", "15 janvier, 8h, quai de Joal", "Coordination");
  assert.throws(() => advanceService(p, "realisee", undefined, "Coordination", { amount: 1000, quaiShare: 2000 }), ServiceInputError);
  const r = advanceService(p, "realisee", undefined, "Coordination", { amount: 60000, quaiShare: 30000 });
  assert.equal(r.history.length, 4);
  const view = publicServiceView(r);
  assert.equal(view.quaiShare, 30000);
  assert.ok(!JSON.stringify(view).includes("+221"), "le suivi public ne montre jamais les coordonnées");
  assert.match(serviceMessage(r, "realisee"), /mbambulaan\.sn\/suivi\?ref=MBA-SRV-2026-ABC123/);
});

test("les données simulées sont marquées et réalistes, et le total par quai est juste", async () => {
  const { simulatedServiceOrders, impactSummary } = await import("../src/domain/services");
  const orders = simulatedServiceOrders(new Date("2026-12-27T12:00:00Z"));
  assert.ok(orders.length >= 6 && orders.every((o) => o.simulated && o.reference.startsWith("MBA-SRV-SIMU-")));
  for (const o of orders) if (o.status === "realisee") assert.ok((o.quaiShare ?? 0) <= (o.amount ?? 0) && o.quaiShareTo);
  const sum = impactSummary(orders);
  assert.equal(sum.simulated, true);
  assert.equal(sum.toQuai, sum.quais.reduce((t, q) => t + q.toQuai, 0));
  assert.equal(impactSummary([]).done, 0);
});

test("parrainage : ouvert aux entreprises (RSE), avec preuve", () => {
  const def = SERVICES.find((s) => s.key === "parrainage")!;
  const parrain = def.fields.find((f) => f.key === "parrain")!;
  assert.ok(parrain.required && parrain.options!.includes("Une entreprise (RSE)"));
  assert.match(def.text, /entreprises \(RSE\)/);
  assert.match(def.text, /compte rendu/);
  const ok = validateServiceInput({ service: "parrainage", contactName: "Awa", phone: "+221 77 000 00 00", consent: true, details: { parrain: "Une entreprise (RSE)", structure: "Société X", besoin: "Caisses isothermes", quai: "Kayar" } });
  assert.equal(ok.details.structure, "Société X");
  assert.throws(() => validateServiceInput({ service: "parrainage", contactName: "Awa", phone: "+221 77 000 00 00", consent: true, details: { besoin: "Caisses isothermes", quai: "Kayar" } }));
  assert.ok(simulatedServiceOrders().some((o) => o.service === "parrainage" && o.details.parrain === "Une entreprise (RSE)" && o.simulated));
});
