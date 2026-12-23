import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, Pill, PriorityPill, pf } from "@/components/plateforme/ui";
import { StateDecision } from "@/components/plateforme/StateDecision";
import { STATE_DECISION_PREFIX } from "@/domain/suivi";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionLabel, historyLabel, decisionQueue, formatDate, situationStatusLabels, situationTrace, territoryName } from "@/domain/plateforme";

export const dynamic = "force-dynamic";

const TRUST: Record<string, string> = {
  declaree: "Déclarée",
  observee: "Observée",
  verifiee: "Vérifiée",
  consolidee: "Consolidée",
  rapprochee: "Rapprochée",
  documentee: "Documentée",
  officielle: "Officielle",
  estimee: "Estimée",
  contestee: "Contestée",
  expiree: "Expirée"
};

export default async function TracePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireSpace("etat", `/espace/etat/chaine/${id}`);
  const state = await getState();
  const trace = situationTrace(state, id);
  if (!trace) redirect("/espace/etat/chaine?introuvable=1");
  const { situation, steps } = trace;
  const decisions = state.decisions.filter((d) => d.situationId === situation.id);
  const escalation = decisions.find((d) => d.type === "escalader");
  const stateDecisions = decisions.filter((d) => d.rationale.startsWith(STATE_DECISION_PREFIX));
  const solved = situation.status === "resultat" || situation.status === "reglee";

  return (
    <Shell space="etat" active="tableaux" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <Link href="/espace/etat/chaine" className={pf.link}><ArrowLeft size={16} /> Toutes les situations</Link>
        <PageHead
          over={`${situation.reference} · ${territoryName(state, situation.territoryId)}`}
          title={situation.title}
          lead={situation.description}
          aside={<PriorityPill priority={situation.priority} />}
        />
        <div className={pf.split}>
          <Card title="La chaîne complète" sub={`${steps.length} étapes documentées`}>
            <div className={pf.trace}>
              {steps.map((step, index) => (
                <div key={`${step.kind}-${index}`} className={pf.traceRow}>
                  <div className={pf.traceRail}>
                    <span className={pf.traceDot} style={step.kind === "resultat" || step.kind === "retour" ? { borderColor: "#1A7346" } : step.kind === "decision" ? { borderColor: "#004C93" } : undefined} />
                    {index < steps.length - 1 && <span className={pf.traceLine} />}
                  </div>
                  <div className={pf.traceCard}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                      <span className={pf.over}>{step.label}</span>
                      <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        {step.trust && <Pill tone={["verifiee", "documentee", "officielle", "consolidee"].includes(step.trust) ? "stable" : "grey"}>{TRUST[step.trust] ?? step.trust}</Pill>}
                        {step.at && <span className={pf.small}>{formatDate(step.at)}</span>}
                      </span>
                    </div>
                    <span className={pf.itemTitle}>{step.title}</span>
                    <span className={pf.small}>{step.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {stateDecisions.length > 0 && (
              <Card title="Décision de l'État" sub="Transmise à la Coordination, qui poursuit la prise en charge.">
                <div className={pf.list}>
                  {stateDecisions.map((d) => (
                    <div key={d.id} className={pf.item}>
                      <div className={pf.itemBody}>
                        <span className={pf.itemTitle}>{decisionLabel(d.type)}</span>
                        <span className={pf.itemMeta}>{d.rationale.replace(STATE_DECISION_PREFIX, "")} · {formatDate(d.decidedAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
            {!solved && stateDecisions.length === 0 && <StateDecision situationId={situation.id} escalation={escalation?.rationale} />}
            <Card title="Où en est-on ?">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Pill tone="grey">{situationStatusLabels[situation.status] ?? situation.status}</Pill>
                <Pill tone="neutral">Confiance : {TRUST[situation.trust] ?? situation.trust}</Pill>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className={pf.statLabel}>Prochaine étape</span>
                <span className={pf.small} style={{ color: "#042442", fontSize: 14 }}>{situation.nextStep}</span>
              </div>
              {situation.waitingReason && (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span className={pf.statLabel}>En attente de</span>
                  <span className={pf.small} style={{ color: "#042442", fontSize: 14 }}>{situation.waitingReason}</span>
                </div>
              )}
            </Card>
            <Card title="Historique" sub={`${situation.history.length} événements`}>
              <div className={pf.list}>
                {situation.history.map((h) => (
                  <div key={h.id} className={pf.item} style={{ padding: "10px 0" }}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle} style={{ fontSize: 13.5 }}>{historyLabel(h.label)}</span>
                      <span className={pf.itemMeta}>{formatDate(h.at)}</span>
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
