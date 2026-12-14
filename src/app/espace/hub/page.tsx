import Link from "next/link";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, PriorityPill, pf } from "@/components/plateforme/ui";
import { HubCounters, HubFeed, HubRelations } from "@/components/plateforme/HubLive";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubLive } from "@/domain/plateforme-live";
import { alertsWithNames, situationStatusLabels, territoryName } from "@/domain/plateforme";

export const dynamic = "force-dynamic";

export default async function HubPage() {
  const ctx = await requireSpace("hub", "/espace/hub");
  const state = await getState();
  const live = hubLive(state);
  const alerts = alertsWithNames(state).slice(0, 5);
  const toQualify = state.situations
    .filter((s) => s.status === "recue" || s.status === "qualification")
    .sort((a, b) => ["critique", "haute", "moyenne", "faible"].indexOf(a.priority) - ["critique", "haute", "moyenne", "faible"].indexOf(b.priority))
    .slice(0, 6);

  return (
    <Shell space="hub" active="tour" ctx={ctx} counts={{ relations: live.counts.toProcess, situations: toQualify.length }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan Hub · Tour de contrôle"
          title="Tout ce qui arrive du terrain, en direct"
          lead="Les messages entrent, Mbàmbulaan les qualifie, le Hub relie les besoins aux offres et traite les situations. Ce qui est traité ici remonte à l'État."
        />
        <HubCounters initial={live} />
        <div className={pf.split}>
          <HubFeed initial={live} />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <HubRelations initial={live} compact />
            <Card title="Situations à qualifier" action={<Link href="/espace/hub/situations" className={pf.link}>Toutes <ArrowRight size={16} /></Link>}>
              <div className={pf.list}>
                {toQualify.map((s) => (
                  <div key={s.id} className={pf.item}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{s.title}</span>
                      <span className={pf.itemMeta}>{territoryName(state, s.territoryId)} · {situationStatusLabels[s.status]} · {s.nextStep}</span>
                    </div>
                    <PriorityPill priority={s.priority} />
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Alertes" sub="Moteur de croisement, règles fixes.">
              <div className={pf.list}>
                {alerts.map((a) => (
                  <div key={a.id} className={pf.item}>
                    <TriangleAlert size={18} color={a.attentionLevel === "critique" ? "#C0362C" : "#985A00"} style={{ flex: "none", marginTop: 2 }} />
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{a.title}</span>
                      <span className={pf.itemMeta}>{a.territory}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}
