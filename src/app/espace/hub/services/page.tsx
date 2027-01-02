import { Shell } from "@/components/plateforme/Shell";
import { Card, Empty, PageHead, Stat, pf } from "@/components/plateforme/ui";
import { ServiceActions } from "@/components/plateforme/ServiceActions";
import { requireSpace } from "@/server/plateforme-access";
import { getState } from "@/server/repository";
import { hubCounts } from "@/domain/plateforme-live";
import { SERVICES, SERVICE_STATUS_LABELS, impactSummary, serviceDef } from "@/domain/services";
import { listServiceOrders } from "@/server/services-repository";

export const dynamic = "force-dynamic";

const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;

export default async function HubServicesPage() {
  const ctx = await requireSpace("hub", "/espace/hub/services");
  const state = await getState();
  const orders = await listServiceOrders({ includeReal: !ctx.session.demo });
  const open = orders.filter((o) => o.status !== "realisee" && o.status !== "annulee");
  const done = orders.filter((o) => o.status === "realisee");
  const sum = impactSummary(orders);
  const collected = done.reduce((sum, o) => sum + (o.amount ?? 0), 0);
  const toQuai = done.reduce((sum, o) => sum + (o.quaiShare ?? 0), 0);
  const fieldLabel = (service: string, key: string) => serviceDef(service)?.fields.find((f) => f.key === key)?.label ?? key;

  return (
    <Shell space="hub" active="services" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan · Le Guichet · Services à impact"
          title="Les demandes de services, de la réception au résultat"
          lead="Visites de quai, commandes des transformatrices, parrainages, jumelages, ateliers, récits : chaque demande du site arrive ici. Le Guichet la confirme, la planifie, la réalise et note la part revenue au quai. Le demandeur suit chaque étape avec sa référence."
          takeaway="La mission passe d'abord : les revenus des services font vivre le quai et le programme."
        />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 14 }}>
          <Stat value={open.length} label="Demandes en cours" />
          <Stat value={done.length} label="Services réalisés" />
          <Stat value={fcfa(collected)} label="Montants réglés" />
          <Stat value={fcfa(toQuai)} label="Revenu au quai" tone="blue" />
        </div>
        <Card title="Enregistrer une demande reçue au quai ou par téléphone" sub="Pour ceux qui ne sont pas à l'aise avec le numérique : le Guichet ou le relais saisit la demande à leur place. Si leur numéro est connu, ils sont prévenus sur WhatsApp à chaque étape.">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {SERVICES.map((d) => <a key={d.key} href={`/filiere/demande?service=${d.key}`} target="_blank" rel="noreferrer" className={`${pf.btn} ${pf.btnLine}`} style={{ minHeight: 38 }}>{d.title}</a>)}
          </div>
        </Card>
        {sum.simulated && <p className={pf.itemMeta} style={{ fontWeight: 600, margin: 0 }}>Données simulées : une projection réaliste de ce que les services peuvent rapporter, pas des résultats réels.</p>}
        {sum.quais.length > 0 && (
          <Card title="Ce qui revient à chaque quai" sub="Services réalisés et part reversée, quai par quai.">
            <div className={pf.list}>
              {sum.quais.map((q) => (
                <div key={q.quai} className={pf.item}>
                  <div className={pf.itemBody}>
                    <span className={pf.itemTitle}>{q.quai} · {fcfa(q.toQuai)}</span>
                    <span className={pf.itemMeta}>{q.done} service{q.done > 1 ? "s" : ""} réalisé{q.done > 1 ? "s" : ""}{Object.keys(q.to).length ? ` · ${Object.entries(q.to).map(([k, v]) => `${k} : ${fcfa(v)}`).join(" · ")}` : ""}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
        {orders.length === 0 && <Empty>Aucune demande pour l&apos;instant. Elles arrivent depuis la page Services à impact du site.</Empty>}
        {SERVICES.map((def) => {
          const list = orders.filter((o) => o.service === def.key);
          if (list.length === 0) return null;
          return (
            <Card key={def.key} title={def.title} sub={`${list.length} demande${list.length > 1 ? "s" : ""}`}>
              <div className={pf.list}>
                {list.map((o) => (
                  <div key={o.id} className={pf.item} style={{ alignItems: "flex-start" }}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{o.contactName} · {SERVICE_STATUS_LABELS[o.status]}{o.simulated ? " · simulation" : ""}</span>
                      <span className={pf.itemMeta}>
                        {o.reference} · {fmt.format(new Date(o.createdAt))}{o.phone ? ` · ${o.phone}` : ""}{o.email ? ` · ${o.email}` : ""}
                      </span>
                      <span className={pf.itemMeta}>{Object.entries(o.details).map(([k, v]) => `${fieldLabel(o.service, k)} : ${v}`).join(" · ")}</span>
                      {o.message && <span className={pf.itemMeta}>« {o.message} »</span>}
                      {o.history.length > 1 && <span className={pf.itemMeta}>Historique : {o.history.map((h) => `${SERVICE_STATUS_LABELS[h.status]}${h.note ? ` (${h.note})` : ""}`).join(" → ")}</span>}
                      {o.status === "realisee" && <span className={pf.itemMeta}>Réglé : {fcfa(o.amount ?? 0)} · part du quai : {fcfa(o.quaiShare ?? 0)}{o.quaiShareTo ? ` (${o.quaiShareTo})` : ""}</span>}
                      <ServiceActions id={o.id} status={o.status} phone={o.phone} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </Shell>
  );
}
