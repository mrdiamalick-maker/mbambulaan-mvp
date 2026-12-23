import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Card, Empty, PageHead, Pill, PriorityPill, Stat, pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { alertsWithNames, decisionQueue, formatAlertFact, situationStatusLabels } from "@/domain/plateforme";
import { SIGNAL_CROSSING_DECISION_BOUNDARY } from "@/domain/signal-crossing";

export const dynamic = "force-dynamic";

export default async function DecisionsPage() {
  const ctx = await requireSpace("etat", "/espace/etat/decisions");
  const state = await getState();
  const queue = decisionQueue(state);
  const alerts = alertsWithNames(state);
  // Trois alertes au plus par règle, pour que la liste montre la variété
  // des risques plutôt que la répétition d'une seule règle.
  const perRule = new Map<string, number>();
  const shown = alerts.filter((a) => {
    const n = perRule.get(a.ruleId) ?? 0;
    perRule.set(a.ruleId, n + 1);
    return n < 3;
  });
  const critical = alerts.filter((a) => a.attentionLevel === "critique").length;

  const oldest = queue.reduce((m, q) => Math.max(m, q.ageDays), 0);
  return (
    <Shell space="etat" active="decisions" ctx={ctx} counts={{ decisions: queue.length }}>
      <div className={pf.page}>
        <PageHead
          over="Aide à la décision"
          title="Ce qui attend une décision, et ce qu'il faut anticiper"
          lead="Les situations à arbitrer, classées par priorité puis par ancienneté. À côté, les alertes du moteur de croisement : des règles fixes, sans boîte noire. L'outil propose, l'humain vérifie et décide."
          takeaway={`${queue.length} situations attendent une décision, dont ${queue.filter((q) => q.priority === "critique").length} critiques. La plus ancienne attend depuis ${oldest} jours.`}
        />
        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat tone="blue" label="Décisions attendues" value={queue.length} detail={`${queue.filter((q) => q.priority === "critique").length} critiques`} />
          <Stat label="Sans aucune décision" value={queue.filter((q) => !q.hasDecision).length} detail="Aucune décision enregistrée à ce jour" />
          <Stat label="Alertes critiques" value={critical} detail={`${alerts.length - critical} en vigilance`} />
          <Stat label="Règles actives" value={new Set(alerts.map((a) => a.ruleId)).size} detail="Retards en mer, équipements, corroboration, récurrence" />
        </div>

        <div className={pf.split}>
          <Card title="File des décisions" sub="En tête : ce que la Coordination vous a transmis. Ouvrez une situation pour décider.">
            {queue.length === 0 ? (
              <Empty>Aucune décision en attente.</Empty>
            ) : (
              <div className={pf.tableBox}>
                <table className={pf.table}>
                  <thead>
                    <tr><th>Priorité</th><th>Situation</th><th>Territoire</th><th>Étape</th><th className={pf.num}>Âge</th></tr>
                  </thead>
                  <tbody>
                    {queue.slice(0, 15).map((item) => (
                      <tr key={item.id}>
                        <td style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-start" }}><PriorityPill priority={item.priority} />{item.escalated && <Pill tone="neutral">Transmise</Pill>}</td>
                        <td style={{ minWidth: 240 }}>
                          <Link href={`/espace/etat/chaine/${item.id}`} className={pf.rowLink}>{item.title}</Link>
                          <div className={pf.small}>{item.escalated ? "Transmise par la Coordination · votre décision est attendue" : `Prochaine étape : ${item.nextStep}`}</div>
                        </td>
                        <td><Link href={`/espace/etat/territoires/${item.territoryId}`} className={pf.rowLink} style={{ fontWeight: 500 }}>{item.territory}</Link></td>
                        <td><Pill tone="grey">{situationStatusLabels[item.status] ?? item.status}</Pill></td>
                        <td className={pf.num} style={{ whiteSpace: "nowrap" }}>{item.ageDays} j</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {queue.length > 15 && <p className={pf.note}>Les 15 plus urgentes sont affichées sur {queue.length}. Les autres restent accessibles depuis les fiches des territoires et le suivi des situations.</p>}
              </div>
            )}
          </Card>

          <Card title="Alertes à anticiper" sub={SIGNAL_CROSSING_DECISION_BOUNDARY}>
            <div className={pf.list}>
              {shown.slice(0, 8).map((alert) => (
                <div key={alert.id} className={pf.item}>
                  <TriangleAlert size={18} color={alert.attentionLevel === "critique" ? "#C0362C" : "#985A00"} style={{ flex: "none", marginTop: 2 }} />
                  <div className={pf.itemBody}>
                    <span className={pf.itemTitle}>{alert.title}</span>
                    <span className={pf.itemMeta}>
                      <Link href={`/espace/etat/territoires/${alert.territoryId}`} className={pf.rowLink} style={{ fontWeight: 500 }}>{alert.territory}</Link> · {alert.sourceRefs.length} source{alert.sourceRefs.length > 1 ? "s" : ""}
                    </span>
                    <span className={pf.itemMeta}>{alert.facts.slice(0, 2).map(formatAlertFact).join(" · ")}</span>
                  </div>
                </div>
              ))}
            </div>
            {alerts.length > Math.min(8, shown.length) && <p className={pf.note}>Et {alerts.length - Math.min(8, shown.length)} autres alertes, visibles sur les fiches des territoires.</p>}
          </Card>
        </div>
      </div>
    </Shell>
  );
}
